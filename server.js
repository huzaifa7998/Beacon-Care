// Beacon Care API: Node.js + MySQL. Reads the live schema so it adapts to the database it is pointed at.
require('dotenv').config();
const express = require('express'), mysql = require('mysql2/promise'), crypto = require('crypto');
const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost', port: process.env.DB_PORT || 3306,
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '', database: process.env.DB_NAME || 'beaconcare',
  dateStrings: true, connectionLimit: 10,
  ssl: process.env.DB_SSL ? { minVersion: 'TLSv1.2' } : undefined
});
const norm = s => String(s).toLowerCase().replace(/[^a-z0-9]/g, '');
const sha = s => crypto.createHash('sha256').update(s).digest('hex');
const fail = (status, message) => Object.assign(new Error(message), { status });
let S = { tables: {}, map: {} };

// ---- Schema introspection: "help_request" / "helprequest" / "HelpRequest" all resolve to the real name ----
async function introspect() {
  const [cols] = await pool.query(`SELECT c.TABLE_NAME t, c.COLUMN_NAME c, c.COLUMN_KEY k, c.EXTRA e, c.DATA_TYPE d
    FROM information_schema.COLUMNS c JOIN information_schema.TABLES x
      ON x.TABLE_SCHEMA=c.TABLE_SCHEMA AND x.TABLE_NAME=c.TABLE_NAME AND x.TABLE_TYPE='BASE TABLE'
    WHERE c.TABLE_SCHEMA=DATABASE() ORDER BY c.TABLE_NAME, c.ORDINAL_POSITION`);
  const tables = {}, map = {};
  for (const r of cols) {
    const t = (tables[r.t] = tables[r.t] || { cols: [], pk: [] });
    t.cols.push({ name: r.c, type: r.d, auto: /auto_increment/i.test(r.e) });
    if (r.k === 'PRI') t.pk.push(r.c);
    map[norm(r.c)] = r.c;
  }
  for (const t in tables) map[norm(t)] = t;
  S = { tables, map };
}
// Queries below are written with logical names; this rewrites them to the real table/column names.
const sql = q => q.replace(/\b[a-z][a-z0-9]*\b/g, w => (S.map[w] ? '`' + S.map[w] + '`' : w));
const row = r => Object.fromEntries(Object.entries(r).map(([k, v]) => [norm(k), v]));
async function Q(q, p = [], conn = pool) {
  const [r] = await conn.query(sql(q), p);
  return Array.isArray(r) ? r.map(row) : r;
}
const nextId = async (t, c, conn = pool) => (await Q(`select coalesce(max(${c}),0)+1 as nid from ${t}`, [], conn))[0].nid;
const sysUser = async conn => (await Q('select userid from useraccount order by userid limit 1', [], conn))[0]?.userid;
async function audit(conn, userId, action, table) {
  const id = await nextId('auditlog', 'logid', conn);
  await Q('insert into auditlog (logid,userid,action,tablename,loggedat) values (?,?,?,?,now())', [id, userId, action, table], conn);
}

// ---- Triage (C-SSRS screener): highest "yes" question decides the score ----
function triageScore(a = []) {
  let hi = 0; a.forEach((y, i) => { if (y) hi = i + 1; });
  return hi === 0 ? 1 : hi <= 2 ? 2 : hi === 3 ? 3 : hi <= 5 ? 4 : 5;
}
const urgencyOf = s => (s >= 4 ? 'critical' : s === 3 ? 'high' : s === 2 ? 'medium' : 'low');

// ---- Matching rule (max 100): specialization 40 + same city 20 + language 15 + fee within budget 15 + rating 10 ----
const MATCH_SQL = `select c.clinicid, c.name as cname, c.city, c.address, c.avgrating,
 (select count(*) from counselor k join specializesin i on i.counselorid=k.counselorid where k.clinicid=c.clinicid and i.specid=?) as specmatch,
 (select count(*) from counselor k join speaks e on e.counselorid=k.counselorid join language g on g.languageid=e.languageid where k.clinicid=c.clinicid and lower(g.languagename)=lower(?)) as langmatch,
 (select min(o.fee) from offers o where o.clinicid=c.clinicid) as minfee,
 (select min(concat(s.slotdate,' ',s.starttime)) from slot s join counselor k on k.counselorid=s.counselorid where k.clinicid=c.clinicid and s.status='available') as firstslot
 from clinic c`;
function rank(rows, r, urgent) {
  let pool_ = rows.filter(x => x.specmatch > 0); if (!pool_.length) pool_ = rows;
  return pool_.map(x => ({ ...x,
    criteria: { specialization: x.specmatch > 0, city: String(x.city).toLowerCase() === String(r.city).toLowerCase(), language: x.langmatch > 0, budget: x.minfee != null && x.minfee <= r.budget },
    matchscore:
      (x.specmatch > 0 ? 40 : 0) + (String(x.city).toLowerCase() === String(r.city).toLowerCase() ? 20 : 0) +
      (x.langmatch > 0 ? 15 : 0) + (x.minfee != null && x.minfee <= r.budget ? 15 : 0) + Math.round((x.avgrating || 0) / 5 * 10) }))
    .sort((a, b) => urgent
      ? ((a.firstslot ? 0 : 1) - (b.firstslot ? 0 : 1)) || String(a.firstslot).localeCompare(String(b.firstslot)) || b.matchscore - a.matchscore
      : b.matchscore - a.matchscore || b.avgrating - a.avgrating);
}

const fs = require('fs'), path = require('path');
const app = express(); app.use(express.json()); app.use(express.static(path.join(__dirname, 'public')));
const wrap = fn => (req, res) => fn(req, res).catch(e => res.status(e.status || 500).json({ error: e.sqlMessage || e.message }));
const sessions = new Map();
const getU = req => sessions.get((req.headers.authorization || '').replace('Bearer ', ''));
const need = test => (req, res, next) => { const u = getU(req); if (!u) return res.status(401).json({ error: 'Please log in.' }); if (!test(u)) return res.status(403).json({ error: 'Not allowed for your role.' }); req.u = u; next(); };
const auth = need(u => u.userid), pAuth = need(u => u.patientid), adminOnly = need(u => u.admin);
const newSession = u => { const t = crypto.randomBytes(24).toString('hex'); sessions.set(t, u); return { token: t, ...u }; };

// Assessment content lives on the server, not in the UI. These are the public C-SSRS Screener items (past month);
// the team should confirm the wording against the official Columbia protocol before the final demo.
const ASSESSMENT = {
  title: 'Columbia (C-SSRS) risk screener', source: 'https://cssrs.columbia.edu/the-columbia-scale-c-ssrs/risk-identification/',
  questions: ['Have you wished you were dead or wished you could go to sleep and not wake up?', 'Have you actually had any thoughts of killing yourself?',
    'Have you been thinking about how you might do this?', 'Have you had these thoughts and had some intention of acting on them?',
    'Have you started to work out or worked out the details of how to kill yourself? Do you intend to carry out this plan?',
    'Have you ever done anything, started to do anything, or prepared to do anything to end your life?'] };
app.get('/api/assessment', (req, res) => res.json(ASSESSMENT));

async function loadClinics() {
  const [clinics, offers, counselors, slots] = await Promise.all([
    Q('select * from clinic order by avgrating desc'),
    Q('select o.clinicid, o.serviceid, o.fee, s.servicename, s.category from offers o join service s on s.serviceid=o.serviceid'),
    Q(`select k.*, (select group_concat(p.specname) from specializesin i join specialization p on p.specid=i.specid where i.counselorid=k.counselorid) as specs,
       (select group_concat(g.languagename) from speaks e join language g on g.languageid=e.languageid where e.counselorid=k.counselorid) as langs from counselor k`),
    Q(`select * from slot where status='available' order by slotdate, starttime`)]);
  counselors.forEach(k => k.slots = slots.filter(s => s.counselorid == k.counselorid));
  clinics.forEach(c => { c.services = offers.filter(o => o.clinicid == c.clinicid); c.counselors = counselors.filter(k => k.clinicid == c.clinicid);
    c.specs = [...new Set(c.counselors.flatMap(k => (k.specs || '').split(',').filter(Boolean)))];
    c.langs = [...new Set(c.counselors.flatMap(k => (k.langs || '').split(',').filter(Boolean)))];
    c.firstslot = c.counselors.flatMap(k => k.slots).map(s => s.slotdate + ' ' + s.starttime).sort()[0] || null; });
  return clinics;
}
app.get('/api/meta', wrap(async (req, res) => {
  const [services, specs, languages, cities, helplines] = await Promise.all([
    Q('select * from service order by serviceid'), Q('select * from specialization order by specname'),
    Q('select * from language order by languagename'), Q('select distinct city from clinic order by city'), Q('select * from emergencyhelpline')]);
  res.json({ services, specs, languages, cities: cities.map(c => c.city), helplines });
}));
app.get('/api/clinics', wrap(async (req, res) => res.json(await loadClinics())));

// The ranking comes from SQL (MATCH_SQL) + rank(); the UI only displays it.
async function matchesFor(specId, language, city, budget, urgent, conn) {
  const top = rank(await Q(MATCH_SQL, [specId, language], conn), { city, budget }, urgent).slice(0, 8);
  const all = await loadClinics();
  return top.map(m => ({ ...all.find(c => c.clinicid == m.clinicid), ...m }));
}

// ---------- Patients (no schema change: a patient signs in with phone + date of birth) ----------
app.post('/api/patient/register', wrap(async (req, res) => {
  const { name, phone, email, dob } = req.body;
  if (!name || !phone || !dob) throw fail(400, 'Name, phone and date of birth are required.');
  if ((await Q('select patientid from patient where phone=? and dateofbirth=?', [phone.trim(), dob])).length) throw fail(409, 'An account with these details already exists. Please log in.');
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction(); const id = await nextId('patient', 'patientid', conn);
    await Q('insert into patient (patientid,name,phone,email,dateofbirth) values (?,?,?,?,?)', [id, name.trim(), phone.trim(), email || null, dob], conn);
    await audit(conn, await sysUser(conn), `patient ${id} registered`, 'patient'); await conn.commit();
    res.json(newSession({ role: 'patient', patientid: id, name: name.trim() }));
  } catch (e) { await conn.rollback(); throw e; } finally { conn.release(); }
}));
app.post('/api/patient/login', wrap(async (req, res) => {
  const [p] = await Q('select patientid,name from patient where phone=? and dateofbirth=?', [(req.body.phone || '').trim(), req.body.dob || '']);
  if (!p) throw fail(401, 'We could not find an account with those details.');
  res.json(newSession({ role: 'patient', patientid: p.patientid, name: p.name }));
}));
app.get('/api/patient/me', pAuth, wrap(async (req, res) => {
  const id = req.u.patientid;
  const [[profile], requests, appointments, recommended] = await Promise.all([
    Q('select patientid,name,phone,email,dateofbirth from patient where patientid=?', [id]),
    Q(`select h.requestid, h.city, h.language, h.budget, p.specname,
       (select count(*) from matchedwith m where m.requestid=h.requestid) as matched, (select count(*) from books b where b.requestid=h.requestid) as booked
       from helprequest h join specialization p on p.specid=h.specid where h.patientid=? order by h.requestid desc`, [id]),
    Q(`select b.requestid, b.bookedat, s.slotdate, s.starttime, s.endtime, k.name as kname, c.name as cname, c.address, c.clinicid
       from books b join slot s on s.counselorid=b.counselorid and s.slotno=b.slotno join counselor k on k.counselorid=b.counselorid join clinic c on c.clinicid=k.clinicid
       join helprequest h on h.requestid=b.requestid where h.patientid=? order by s.slotdate, s.starttime`, [id]),
    Q(`select m.requestid, m.matchscore, c.clinicid, c.name as cname, c.city, c.avgrating from matchedwith m join clinic c on c.clinicid=m.clinicid
       join helprequest h on h.requestid=m.requestid where h.patientid=? order by m.requestid desc, m.matchscore desc`, [id])]);
  res.json({ profile, requests, appointments, recommended });
}));
app.put('/api/patient/me', pAuth, wrap(async (req, res) => {
  await Q('update patient set name=?, email=? where patientid=?', [req.body.name, req.body.email || null, req.u.patientid]); req.u.name = req.body.name; res.json({ ok: true });
}));
app.post('/api/patient/requests', pAuth, wrap(async (req, res) => {
  const b = req.body; if (!b.specId || !b.city || !b.language) throw fail(400, 'Please complete all required fields.');
  const budget = parseInt(b.budget) || 0, triage = triageScore(b.answers), urgency = urgencyOf(triage), conn = await pool.getConnection();
  try {
    await conn.beginTransaction(); const rid = await nextId('helprequest', 'requestid', conn);
    await Q('insert into helprequest (requestid,patientid,specid,triagescore,urgencylevel,city,language,budget) values (?,?,?,?,?,?,?,?)', [rid, req.u.patientid, b.specId, triage, urgency, b.city, b.language, budget], conn);
    const matches = await matchesFor(b.specId, b.language, b.city, budget, triage >= 3, conn);
    for (const m of matches.slice(0, 3)) await Q('insert into matchedwith (clinicid,requestid,matchscore) values (?,?,?)', [m.clinicid, rid, m.matchscore], conn);
    await audit(conn, await sysUser(conn), `new request ${rid}`, 'helprequest'); await conn.commit();
    res.json({ requestId: rid, urgency, matches, helplines: triage >= 4 ? await Q('select * from emergencyhelpline') : [] });
  } catch (e) { await conn.rollback(); throw e; } finally { conn.release(); }
}));
app.get('/api/patient/requests/:id/matches', pAuth, wrap(async (req, res) => {
  const [h] = await Q('select * from helprequest where requestid=? and patientid=?', [req.params.id, req.u.patientid]);
  if (!h) throw fail(404, 'Request not found.');
  res.json({ requestId: h.requestid, urgency: h.urgencylevel, matches: await matchesFor(h.specid, h.language, h.city, h.budget, h.triagescore >= 3),
    helplines: h.triagescore >= 4 ? await Q('select * from emergencyhelpline') : [] });
}));

// Booking inside a transaction: row lock + (counselorid, slotno) primary key on books prevent double booking.
app.post('/api/book', pAuth, wrap(async (req, res) => {
  const { requestId, counselorId, slotNo } = req.body, conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    if (!(await Q('select requestid from helprequest where requestid=? and patientid=?', [requestId, req.u.patientid], conn)).length) throw fail(404, 'Request not found.');
    const [s] = await Q('select status from slot where counselorid=? and slotno=? for update', [counselorId, slotNo], conn);
    if (!s || String(s.status).toLowerCase() !== 'available') throw fail(409, 'Sorry, that slot was just taken. Please pick another.');
    await Q('insert into books (counselorid,slotno,requestid,bookedat) values (?,?,?,now())', [counselorId, slotNo, requestId], conn);
    await Q(`update slot set status='booked' where counselorid=? and slotno=?`, [counselorId, slotNo], conn);
    await audit(conn, await sysUser(conn), `booked slot ${counselorId}-${slotNo} for request ${requestId}`, 'books');
    await conn.commit(); res.json({ ok: true });
  } catch (e) { await conn.rollback(); throw e.code === 'ER_DUP_ENTRY' ? fail(409, 'Sorry, that slot was just taken.') : e; } finally { conn.release(); }
}));

// ---------- Staff / admin ----------
app.post('/api/login', wrap(async (req, res) => {
  const { username = '', password = '' } = req.body;
  const [u] = await Q('select * from useraccount where username=?', [username]);
  if (!u || !(u.passwordhash === password || u.passwordhash === sha(password))) throw fail(401, 'Wrong username or password.');
  const me = { userid: u.userid, username: u.username, role: u.role, clinicid: u.clinicid, admin: /admin/i.test(u.role) };
  await audit(pool, u.userid, 'login', 'useraccount');
  res.json(newSession(me));
}));
const STAFF = ['clinic', 'counselor', 'offers', 'slot', 'specializesin', 'speaks'];
function access(u, t) {
  if (!S.tables[t]) throw fail(404, 'Unknown table.');
  if (u.admin) return { where: '1=1', p: [] };
  if (!STAFF.includes(norm(t))) throw fail(403, 'Your role cannot access this table.');
  if (S.tables[t].cols.some(c => norm(c.name) === 'clinicid')) return { where: '`' + S.map.clinicid + '`=?', p: [u.clinicid], forced: S.map.clinicid };
  return { where: sql('counselorid in (select counselorid from counselor where clinicid=?)'), p: [u.clinicid] };
}

app.get('/api/portal/overview', auth, wrap(async (req, res) => {
  const u = req.u, w = u.admin ? '' : ' where k.clinicid=?', p = u.admin ? [] : [u.clinicid];
  // Case data is anonymised: no patient name/phone is ever selected here (identity lives in a separate table).
  const bookings = await Q(`select b.requestid, b.counselorid, b.slotno, b.bookedat, s.slotdate, s.starttime, s.endtime, k.name as kname, c.name as cname,
    h.urgencylevel, h.triagescore, h.city as reqcity, h.language as reqlang, p.specname
    from books b join slot s on s.counselorid=b.counselorid and s.slotno=b.slotno join counselor k on k.counselorid=b.counselorid
    join clinic c on c.clinicid=k.clinicid join helprequest h on h.requestid=b.requestid join specialization p on p.specid=h.specid${w}
    order by h.triagescore desc, s.slotdate`, p);
  const cases = await Q(`select m.requestid, m.matchscore, c.name as cname, h.urgencylevel, h.triagescore, h.city as reqcity, h.language as reqlang, h.budget, p.specname
    from matchedwith m join clinic c on c.clinicid=m.clinicid join helprequest h on h.requestid=m.requestid join specialization p on p.specid=h.specid
    ${u.admin ? '' : 'where m.clinicid=?'} order by h.triagescore desc, m.matchscore desc`, u.admin ? [] : [u.clinicid]);
  const log = u.admin ? await Q('select * from auditlog order by loggedat desc limit 15') : [];
  res.json({ me: u, bookings, cases, log });
}));
app.get('/api/portal/tables', auth, wrap(async (req, res) => {
  const out = {};
  for (const t in S.tables) { try { access(req.u, t); out[t] = S.tables[t]; } catch (e) {} }
  res.json(out);
}));
app.get('/api/portal/t/:t', auth, wrap(async (req, res) => {
  const a = access(req.u, req.params.t);
  const [rows] = await pool.query(`select * from ?? where ${a.where} limit 500`, [req.params.t, ...a.p]);
  if (norm(req.params.t) === 'useraccount') rows.forEach(r => { r[S.map.passwordhash] = ''; });
  res.json(rows);
}));
app.post('/api/portal/t/:t', auth, wrap(async (req, res) => {
  const t = req.params.t, a = access(req.u, t), def = S.tables[t], r = {};
  def.cols.forEach(c => { const v = req.body[c.name]; if (v !== undefined && v !== '') r[c.name] = v; });
  if (a.forced) r[a.forced] = req.u.clinicid;
  if (norm(t) === 'useraccount' && r[S.map.passwordhash]) r[S.map.passwordhash] = sha(r[S.map.passwordhash]);
  const cc = def.cols.find(c => norm(c.name) === 'counselorid');
  if (!req.u.admin && cc && !a.forced && !(await Q('select 1 as ok from counselor where counselorid=? and clinicid=?', [r[cc.name], req.u.clinicid])).length)
    throw fail(403, 'That counselor is not in your clinic.');
  const missing = def.pk.filter(k => r[k] === undefined && !def.cols.find(c => c.name === k).auto);
  if (missing.length === 1) {
    const others = def.pk.filter(k => k !== missing[0]);
    const [m] = await pool.query(`select coalesce(max(??),0)+1 n from ?? where ${others.map(() => '?? = ?').join(' and ') || '1=1'}`,
      [missing[0], t, ...others.flatMap(k => [k, r[k]])]);
    r[missing[0]] = m[0].n;
  }
  await pool.query('insert into ?? set ?', [t, r]); await audit(pool, req.u.userid, `insert into ${t}`, t); res.json({ ok: true });
}));
app.put('/api/portal/t/:t', auth, wrap(async (req, res) => {
  const t = req.params.t, a = access(req.u, t), pk = S.tables[t].pk, r = { ...req.body.row };
  pk.forEach(k => delete r[k]); if (a.forced) delete r[a.forced];
  if (norm(t) === 'useraccount') { const pc = S.map.passwordhash; if (!r[pc]) delete r[pc]; else r[pc] = sha(r[pc]); }
  Object.keys(r).forEach(k => { if (r[k] === '') r[k] = null; });
  const [x] = await pool.query(`update ?? set ? where ${pk.map(() => '?? = ?').join(' and ')} and ${a.where}`,
    [t, r, ...pk.flatMap(k => [k, req.body.pk[k]]), ...a.p]);
  await audit(pool, req.u.userid, `update ${t}`, t); res.json({ changed: x.affectedRows });
}));
app.delete('/api/portal/t/:t', auth, wrap(async (req, res) => {
  const t = req.params.t, a = access(req.u, t), pk = S.tables[t].pk;
  await pool.query(`delete from ?? where ${pk.map(() => '?? = ?').join(' and ')} and ${a.where}`, [t, ...pk.flatMap(k => [k, req.body.pk[k]]), ...a.p]);
  await audit(pool, req.u.userid, `delete from ${t}`, t); res.json({ ok: true });
}));

app.get('/api/admin/stats', adminOnly, wrap(async (req, res) => {
  const [urgency, slots, cities, c] = await Promise.all([Q('select urgencylevel as k, count(*) as n from helprequest group by urgencylevel'),
    Q('select status as k, count(*) as n from slot group by status'), Q('select city as k, count(*) as n from helprequest group by city'),
    Q(`select (select count(*) from patient) as patients,(select count(*) from helprequest) as requests,(select count(*) from books) as bookings,
       (select count(*) from clinic) as clinics,(select count(*) from counselor) as counselors,(select count(*) from useraccount) as users`)]);
  res.json({ urgency, slots, cities, totals: c[0] });
}));
app.get('*', (req, res) => req.path.startsWith('/api') ? res.status(404).json({ error: 'Not found' }) : res.sendFile(path.join(__dirname, 'public', 'index.html')));
introspect().then(() => {
  setInterval(() => introspect().catch(() => {}), 30000); // picks up ALTER TABLE changes live
  app.listen(process.env.PORT || 3000, () => console.log('Beacon Care running on http://localhost:' + (process.env.PORT || 3000)));
}).catch(e => { console.error('Could not connect to MySQL / read schema:', e.message); process.exit(1); });
