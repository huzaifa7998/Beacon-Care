import { useEffect, useState } from 'react'; import { Plus, Pencil, Trash2, X } from 'lucide-react';
import { api, norm } from '../services/api'; import { Btn, Skeleton, ErrorBox, Empty, Field, inp, Badge, cx } from './ui';
// Generic manager: columns, keys and tables come from the live database schema, so it adapts to any version of the SQL script.
const isMono = n => /id$|(^|_)(at|date|time)|^(starttime|endtime|slotdate|loggedat|bookedat|dateofbirth)$/i.test(n);
export default function DataManager({ schema, table, title, hint, canAdd = true, canDelete = true, canEdit = true, lookups = {}, enums = {}, hide = [], limit }) {
  const name = Object.keys(schema).find(k => norm(k) === norm(table)), def = schema[name];
  const [rows, setRows] = useState(null), [err, setErr] = useState(''), [ed, setEd] = useState(null), [busy, setBusy] = useState(false), [fe, setFe] = useState(''), [q, setQ] = useState('');
  const load = () => { setErr(''); api.rows(name).then(setRows).catch(e => setErr(e.message)); }; useEffect(() => { if (name) { setRows(null); load(); } }, [name]);
  if (!def) return <ErrorBox error={`The table "${table}" does not exist in this database.`} />;
  const cols = def.cols.filter(c => !hide.includes(norm(c.name))), lk = c => lookups[norm(c.name)], en = c => enums[norm(c.name)], isPw = c => norm(c.name) === 'passwordhash';
  const show = (c, v) => lk(c) ? (lk(c).find(o => String(o[0]) === String(v))?.[1] ?? v) : v;
  const open = r => { setFe(''); setEd({ row: r, vals: Object.fromEntries(def.cols.map(c => [c.name, r ? (r[c.name] ?? '') : ''])) }); };
  async function save(e) {
    e.preventDefault(); setBusy(true); setFe('');
    try { ed.row ? await api.updateRow(name, Object.fromEntries(def.pk.map(k => [k, ed.row[k]])), ed.vals) : await api.addRow(name, ed.vals); setEd(null); load(); } catch (x) { setFe(x.message); } finally { setBusy(false); }
  }
  async function del(r) { if (!confirm('Delete this record? This cannot be undone.')) return; try { await api.deleteRow(name, Object.fromEntries(def.pk.map(k => [k, r[k]]))); load(); } catch (x) { setErr(x.message); } }
  const vis = (rows || []).filter(r => !q || JSON.stringify(r).toLowerCase().includes(q.toLowerCase())).slice(0, limit || 500);
  return (<section><div className="flex flex-wrap items-end justify-between gap-3"><div><h2 className="text-2xl font-bold">{title}</h2>{hint && <p className="mt-1 text-sm text-muted">{hint}</p>}</div>
    <div className="flex items-center gap-2"><input aria-label="Filter rows" placeholder="Filter…" value={q} onChange={e => setQ(e.target.value)} className={inp() + ' !w-40 !py-2 text-sm'} />{canAdd && <Btn size="sm" onClick={() => open(null)}><Plus className="size-4" aria-hidden />Add</Btn>}</div></div>
    <div className="mt-4"><ErrorBox error={err} retry={load} /></div>
    {!rows && !err ? <Skeleton className="mt-4 h-48" /> : rows && (vis.length ? <div className="table-ui mt-4 overflow-x-auto rounded-2xl border border-brand/10 bg-white"><table className="w-full text-left"><thead className="bg-pale text-xs uppercase tracking-wider text-muted"><tr>{cols.filter(c => !isPw(c)).map(c => <th key={c.name} className="whitespace-nowrap px-4 py-3 font-medium">{c.name}</th>)}{(canEdit || canDelete) && <th className="px-4 py-3"><span className="sr-only">Actions</span></th>}</tr></thead>
      <tbody className="divide-y divide-brand/10">{vis.map((r, i) => <tr key={i} className="hover:bg-pale/60">{cols.filter(c => !isPw(c)).map(c => <td key={c.name} className={cx('whitespace-nowrap px-4 py-3', isMono(c.name) && 'font-mono text-xs text-muted', /status|urgency|role/i.test(c.name) && 'capitalize')}>
        {/status|urgency/i.test(c.name) ? <Badge tone={String(r[c.name]).toLowerCase() === 'available' ? 'ok' : String(r[c.name]).toLowerCase() === 'booked' ? 'info' : r[c.name]}>{r[c.name]}</Badge> : String(show(c, r[c.name]) ?? '—')}</td>)}
        {(canEdit || canDelete) && <td className="whitespace-nowrap px-4 py-3 text-right">{canEdit && <button aria-label="Edit" onClick={() => open(r)} className="rounded-lg p-2 text-brand hover:bg-soft"><Pencil className="size-4" /></button>}{canDelete && <button aria-label="Delete" onClick={() => del(r)} className="rounded-lg p-2 text-red-700 hover:bg-red-50"><Trash2 className="size-4" /></button>}</td>}</tr>)}</tbody></table></div>
      : <div className="mt-4"><Empty title="No records" text="Nothing to show yet." /></div>)}
    {ed && <div className="fixed inset-0 z-50 grid place-items-center bg-navy/40 p-4" role="dialog" aria-modal="true" aria-label={title}><form onSubmit={save} className="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl">
      <div className="flex items-center justify-between"><h3 className="text-xl font-bold">{ed.row ? 'Edit' : 'Add'} {title.toLowerCase()}</h3><button type="button" onClick={() => setEd(null)} aria-label="Close" className="rounded-lg p-1.5 hover:bg-soft"><X className="size-5" /></button></div>
      <div className="mt-5 space-y-4">{cols.map(c => { const lo = lk(c), eo = en(c), pk = def.pk.includes(c.name), locked = ed.row && pk, v = ed.vals[c.name] ?? '', set = e => setEd({ ...ed, vals: { ...ed.vals, [c.name]: e.target.value } });
        const label = c.name + (pk ? ' (key)' : ''), id = 'f_' + c.name;
        if (lo || eo) { const o = lo || eo.map(x => [x, x]); return <Field key={c.name} id={id} label={label}><select id={id} value={v} onChange={set} disabled={locked} className={inp() + ' capitalize'}><option value="">Select…</option>{o.map(([a, b]) => <option key={a} value={a}>{b}</option>)}{eo && v && !eo.includes(v) && <option>{v}</option>}</select></Field>; }
        return <Field key={c.name} id={id} label={label} value={isPw(c) && ed.row ? ed.vals[c.name] : v} onChange={set} disabled={locked} type={isPw(c) ? 'password' : /date$/.test(c.type) ? 'date' : /int|decimal|float|double/.test(c.type) ? 'number' : 'text'} step="any"
          placeholder={isPw(c) ? (ed.row ? 'Leave blank to keep current' : 'Set a password') : pk && !ed.row ? 'Auto' : /time/.test(c.name) ? 'HH:MM' : ''} />; })}</div>
      <ErrorBox error={fe} /><div className="mt-6 flex justify-end gap-2"><Btn v="ghost" onClick={() => setEd(null)}>Cancel</Btn><Btn type="submit" busy={busy}>Save</Btn></div></form></div>}</section>);
}
