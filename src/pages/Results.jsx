import { useEffect, useMemo, useState } from 'react'; import { Link, useParams } from 'react-router-dom'; import { ArrowLeft, SlidersHorizontal } from 'lucide-react';
import { api } from '../services/api'; import { Container, Skeleton, ErrorBox, EmergencyNote, Empty, Badge, inp, Btn } from '../components/ui'; import ClinicCard from '../components/ClinicCard';
export default function Results() {
  const { id } = useParams(), [d, setD] = useState(null), [err, setErr] = useState(''), [fl, setFl] = useState({ city: '', spec: '', lang: '', budget: '' });
  const load = () => { setErr(''); api.matches(id).then(setD).catch(e => setErr(e.message)); }; useEffect(load, [id]);
  const m = d?.matches || [], opt = k => [...new Set(m.flatMap(c => k === 'city' ? [c.city] : k === 'spec' ? c.specs : c.langs))].filter(Boolean).sort();
  const shown = useMemo(() => m.filter(c => (!fl.city || c.city === fl.city) && (!fl.spec || c.specs.includes(fl.spec)) && (!fl.lang || c.langs.includes(fl.lang)) &&
    (!fl.budget || c.services.some(s => s.fee <= +fl.budget))), [m, fl]);
  const S = ({ k, label, list }) => <label className="block text-sm font-medium text-navy">{label}<select value={fl[k]} onChange={e => setFl({ ...fl, [k]: e.target.value })} className={inp() + ' mt-1.5 capitalize'}><option value="">Any</option>{list.map(x => <option key={x}>{x}</option>)}</select></label>;
  const urgent = d && ['high', 'critical'].includes(String(d.urgency).toLowerCase());
  return (<Container className="py-10"><Link to="/dashboard" className="inline-flex items-center gap-1.5 text-sm font-medium text-brand"><ArrowLeft className="size-4" aria-hidden />Dashboard</Link>
    <h1 className="mt-4 text-4xl font-bold sm:text-5xl">Clinics matched to your request</h1>
    <ErrorBox error={err} retry={load} />
    {!d && !err && <div className="mt-8 space-y-4"><Skeleton className="h-44" /><Skeleton className="h-44" /></div>}
    {d && <>
      <p className="mt-3 max-w-2xl text-ink/80">Ranked by how closely each clinic fits your request: specialization, city, language and budget. Ratings are shown separately and contribute only a small part of the score.</p>
      {urgent && <p className="mt-3"><Badge tone={d.urgency}>{d.urgency} priority</Badge> <span className="text-sm text-muted">Clinics with the earliest appointment are shown first.</span></p>}
      {d.helplines.length > 0 && <div className="mt-6"><EmergencyNote urgent helplines={d.helplines} /></div>}
      <div className="mt-8 grid gap-8 lg:grid-cols-[240px_1fr]">
        <aside className="h-fit space-y-4 rounded-2xl border border-brand/10 bg-white p-5 lg:sticky lg:top-24" aria-label="Filters"><h2 className="flex items-center gap-2 text-lg font-bold"><SlidersHorizontal className="size-4" aria-hidden />Filter results</h2>
          <S k="city" label="City" list={opt('city')} /><S k="spec" label="Specialty" list={opt('spec')} /><S k="lang" label="Language" list={opt('lang')} />
          <label className="block text-sm font-medium text-navy">Max fee (Rs)<input type="number" min="0" value={fl.budget} onChange={e => setFl({ ...fl, budget: e.target.value })} className={inp() + ' mt-1.5'} placeholder="Any" /></label>
          <p className="text-xs text-muted">Filters only narrow the list. They never change the ranking.</p></aside>
        <div className="space-y-4" aria-live="polite">{shown.map(c => <ClinicCard key={c.clinicid} c={c} requestId={d.requestId} rank={m.indexOf(c) + 1} />)}
          {!shown.length && <Empty title="No clinics to show" text={m.length ? 'No results match these filters.' : 'No clinics matched this request yet.'} action={m.length ? <Btn v="outline" onClick={() => setFl({ city: '', spec: '', lang: '', budget: '' })}>Clear filters</Btn> : null} />}</div></div></>}
  </Container>);
}
