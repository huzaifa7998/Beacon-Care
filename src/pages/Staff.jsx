import { useEffect, useState } from 'react'; import { LayoutDashboard, Inbox, CalendarCheck, Building2, Stethoscope, Users, Clock, ScrollText, Database, ShieldCheck, Languages, HeartPulse, Tags } from 'lucide-react';
import { api, norm, fmtDate } from '../services/api'; import { useAuth } from '../auth'; import { Container, Card, Badge, Skeleton, ErrorBox, Empty, Mono, cx, inp } from '../components/ui'; import DataManager from '../components/DataManager';
const Tbl = ({ head, rows, empty }) => rows.length ? <div className="table-ui overflow-x-auto rounded-2xl border border-brand/10 bg-white"><table className="w-full text-left"><thead className="bg-pale text-xs uppercase tracking-wider text-muted"><tr>{head.map(h => <th key={h} className="whitespace-nowrap px-4 py-3 font-medium">{h}</th>)}</tr></thead><tbody className="divide-y divide-brand/10">{rows.map((r, i) => <tr key={i}>{r.map((c, j) => <td key={j} className="whitespace-nowrap px-4 py-3">{c}</td>)}</tr>)}</tbody></table></div> : <Empty title={empty} />;
const Stat = ({ label, n }) => <Card className="p-5"><p className="text-sm text-muted">{label}</p><p className="mt-1 font-display text-4xl font-bold text-navy">{n ?? '—'}</p></Card>;
function Bars({ title, data }) { const mx = Math.max(1, ...data.map(d => d.n)); return <Card className="p-5"><h3 className="text-lg font-bold">{title}</h3>{data.length ? <ul className="mt-4 space-y-3">{data.map(d => <li key={d.k}><div className="flex justify-between text-sm"><span className="capitalize">{d.k}</span><Mono>{d.n}</Mono></div><div className="mt-1 h-2 rounded-full bg-soft"><div className="h-2 rounded-full bg-brand transition-all duration-500" style={{ width: `${(d.n / mx) * 100}%` }} /></div></li>)}</ul> : <p className="mt-3 text-sm text-muted">No data yet.</p>}</Card>; }
function Layout({ title, sub, tabs, tab, setTab, children }) {
  return <Container className="py-8"><p className="text-sm font-medium text-brand">{sub}</p><h1 className="mt-1 text-4xl font-bold">{title}</h1>
    <div className="mt-8 grid gap-8 lg:grid-cols-[220px_1fr]"><nav aria-label="Dashboard" className="flex gap-1 overflow-x-auto lg:flex-col lg:overflow-visible">{tabs.map(([k, l, I]) => <button key={k} onClick={() => setTab(k)} aria-current={tab === k ? 'page' : undefined} className={cx('flex shrink-0 items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-left text-sm font-medium transition duration-200', tab === k ? 'bg-soft text-navy ring-1 ring-gold/70' : 'text-brand hover:bg-pale')}><I className="size-4" aria-hidden />{l}</button>)}</nav><div className="min-w-0 space-y-6">{children}</div></div></Container>;
}
function useData(admin) {
  const [d, setD] = useState({}), [err, setErr] = useState('');
  useEffect(() => { Promise.all([api.overview(), api.tables(), api.meta(), api.clinics(), admin ? api.stats() : null]).then(([o, schema, meta, clinics, stats]) => setD({ o, schema, meta, clinics, stats })).catch(e => setErr(e.message)); }, []);
  return [d, err];
}
const cases = (o) => <Tbl empty="No incoming requests yet" head={['Case', 'Urgency', 'Concern', 'Match', 'Clinic', 'City · language', 'Budget']} rows={o.cases.map(b => [<Mono>REQ-{b.requestid}</Mono>, <Badge tone={b.urgencylevel}>{b.urgencylevel}</Badge>, <span className="capitalize">{b.specname}</span>, <Mono>{b.matchscore}</Mono>, <span className="capitalize">{b.cname}</span>, <span className="capitalize">{b.reqcity} · {b.reqlang}</span>, 'Rs ' + b.budget])} />;
const bookings = (o) => <Tbl empty="No appointments booked yet" head={['Case', 'Urgency', 'Concern', 'When', 'Counselor', 'Clinic']} rows={o.bookings.map(b => [<Mono>REQ-{b.requestid}</Mono>, <Badge tone={b.urgencylevel}>{b.urgencylevel}</Badge>, <span className="capitalize">{b.specname}</span>, fmtDate(b.slotdate, b.starttime), <span className="capitalize">{b.kname}</span>, <span className="capitalize">{b.cname}</span>])} />;
export function StaffDashboard() {
  const { user } = useAuth(), [tab, setTab] = useState('overview'), [d, err] = useData(false);
  const tabs = [['overview', 'Overview', LayoutDashboard], ['requests', 'Incoming requests', Inbox], ['appts', 'Appointments', CalendarCheck], ['clinic', 'Clinic profile', Building2], ['services', 'Services & fees', Stethoscope], ['counselors', 'Counselors', Users], ['specs', 'Specialties', Tags], ['langs', 'Languages', Languages], ['slots', 'Appointment slots', Clock]];
  if (err) return <Container className="py-10"><ErrorBox error={err} /></Container>; if (!d.o) return <Container className="py-10"><Skeleton className="h-64" /></Container>;
  const mine = d.clinics.find(c => c.clinicid == user.clinicid), counselors = (mine?.counselors || []).map(k => [k.counselorid, k.name]);
  const L = { serviceid: d.meta.services.map(s => [s.serviceid, s.servicename]), specid: d.meta.specs.map(s => [s.specid, s.specname]), languageid: d.meta.languages.map(l => [l.languageid, l.languagename]), counselorid: counselors };
  const S = d.schema, P = (t, extra) => <DataManager schema={S} lookups={L} {...extra} table={t} />;
  return <Layout title={mine ? <span className="capitalize">{mine.name}</span> : 'Clinic dashboard'} sub="Clinic staff" tabs={tabs} tab={tab} setTab={setTab}>
    {tab === 'overview' && <><div className="grid gap-4 sm:grid-cols-3"><Stat label="Matched requests" n={d.o.cases.length} /><Stat label="Booked appointments" n={d.o.bookings.length} /><Stat label="Open slots" n={mine?.counselors.reduce((n, k) => n + k.slots.length, 0)} /></div>
      <h2 className="text-2xl font-bold">Upcoming appointments</h2>{bookings(d.o)}</>}
    {tab === 'requests' && <><h2 className="text-2xl font-bold">Incoming requests</h2><p className="-mt-3 text-sm text-muted">Cases are anonymous: patient names and phone numbers are never shown. Most urgent first.</p>{cases(d.o)}</>}
    {tab === 'appts' && <><h2 className="text-2xl font-bold">Appointments</h2>{bookings(d.o)}</>}
    {tab === 'clinic' && P('clinic', { title: 'Clinic profile', hint: 'Edit your clinic details.', canAdd: false, canDelete: false })}
    {tab === 'services' && P('offers', { title: 'Services & fees', hint: 'Which services your clinic offers, and the fee for each.' })}
    {tab === 'counselors' && P('counselor', { title: 'Counselors' })}
    {tab === 'specs' && P('specializesin', { title: 'Counselor specialties' })}
    {tab === 'langs' && P('speaks', { title: 'Counselor languages' })}
    {tab === 'slots' && P('slot', { title: 'Appointment slots', hint: 'Booked slots are set automatically when a patient books. You can add slots or cancel unused ones.', enums: { status: ['available', 'cancelled'] } })}
  </Layout>;
}
export function AdminDashboard() {
  const [tab, setTab] = useState('overview'), [d, err] = useData(true), [rec, setRec] = useState('');
  const tabs = [['overview', 'Platform overview', LayoutDashboard], ['users', 'Users & roles', ShieldCheck], ['clinics', 'Clinics', Building2], ['cases', 'Requests & bookings', Inbox], ['records', 'System records', Database], ['audit', 'Audit log', ScrollText]];
  if (err) return <Container className="py-10"><ErrorBox error={err} /></Container>; if (!d.o) return <Container className="py-10"><Skeleton className="h-64" /></Container>;
  const S = d.schema, names = Object.keys(S), cur = rec || names[0], t = d.stats?.totals || {};
  const L = { clinicid: d.clinics.map(c => [c.clinicid, c.name]), serviceid: d.meta.services.map(s => [s.serviceid, s.servicename]), specid: d.meta.specs.map(s => [s.specid, s.specname]), languageid: d.meta.languages.map(l => [l.languageid, l.languagename]) };
  return <Layout title="Administration" sub="Admin" tabs={tabs} tab={tab} setTab={setTab}>
    {tab === 'overview' && <><div className="grid gap-4 sm:grid-cols-3">{[['Clinics', t.clinics], ['Counselors', t.counselors], ['Patients', t.patients], ['Care requests', t.requests], ['Bookings', t.bookings], ['User accounts', t.users]].map(([l, n]) => <Stat key={l} label={l} n={n} />)}</div>
      <div className="grid gap-4 md:grid-cols-3"><Bars title="Requests by urgency" data={d.stats.urgency} /><Bars title="Slots by status" data={d.stats.slots} /><Bars title="Requests by city" data={d.stats.cities} /></div></>}
    {tab === 'users' && <DataManager schema={S} table="useraccount" title="Users & roles" hint="Roles control access: admin or clinic staff (linked to a clinic). Passwords are stored hashed." lookups={{ clinicid: L.clinicid }} enums={{ role: ['admin', 'clinic staff'] }} />}
    {tab === 'clinics' && <DataManager schema={S} table="clinic" title="Clinics" />}
    {tab === 'cases' && <><h2 className="text-2xl font-bold">Matched cases (anonymous)</h2>{cases(d.o)}<h2 className="text-2xl font-bold">Bookings</h2>{bookings(d.o)}</>}
    {tab === 'records' && <><label className="block max-w-xs text-sm font-medium text-navy">Table<select value={cur} onChange={e => setRec(e.target.value)} className={inp() + ' mt-1.5'}>{names.map(n => <option key={n}>{n}</option>)}</select></label><DataManager key={cur} schema={S} table={cur} title={cur} lookups={norm(cur) === 'useraccount' ? { clinicid: L.clinicid } : {}} hint="Read from the live database schema." /></>}
    {tab === 'audit' && <DataManager schema={S} table="auditlog" title="Audit log" hint="Every login, request, booking and edit is recorded." canAdd={false} canEdit={false} canDelete={false} limit={200} />}
  </Layout>;
}
