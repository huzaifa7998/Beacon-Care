import { Link } from 'react-router-dom'; import { MapPin, Star, Clock, Check, Minus, Languages, Wallet } from 'lucide-react'; import { Card, Btn, Badge, Mono } from './ui'; import { fmtDate } from '../services/api';
const Crit = ({ ok, label }) => <li className={'flex items-center gap-1.5 text-xs ' + (ok ? 'text-navy' : 'text-muted')}>{ok ? <Check className="size-3.5 text-emerald-700" aria-hidden /> : <Minus className="size-3.5" aria-hidden />}{label}</li>;
export default function ClinicCard({ c, requestId, rank }) {
  const minFee = c.services?.length ? Math.min(...c.services.map(s => s.fee)) : null, fs = c.firstslot ? c.firstslot.split(' ') : null;
  return (<Card className="p-5 transition duration-200 hover:-translate-y-0.5 hover:shadow-lg sm:p-6"><div className="flex flex-col gap-5 md:flex-row md:justify-between">
    <div className="min-w-0 flex-1"><div className="flex items-start gap-3">{rank && <span className="mt-1 font-mono text-xs text-muted">#{rank}</span>}
      <div><h3 className="text-2xl font-bold capitalize">{c.name}</h3><p className="mt-1 flex items-center gap-1.5 text-sm capitalize text-muted"><MapPin className="size-4" aria-hidden />{c.address}</p></div></div>
      <div className="mt-4 flex flex-wrap gap-1.5">{(c.specs || []).map(s => <Badge key={s}>{s}</Badge>)}</div>
      <dl className="mt-4 grid gap-2 text-sm sm:grid-cols-2"><div className="flex items-center gap-2"><Languages className="size-4 text-brand" aria-hidden /><dt className="sr-only">Languages</dt><dd className="capitalize">{(c.langs || []).join(', ') || 'Not listed'}</dd></div>
        <div className="flex items-center gap-2"><Wallet className="size-4 text-brand" aria-hidden /><dt className="sr-only">Fee</dt><dd>{minFee != null ? <>From <b>Rs {minFee.toLocaleString()}</b></> : 'Fee not listed'}</dd></div>
        <div className="flex items-center gap-2"><Clock className="size-4 text-brand" aria-hidden /><dt className="sr-only">Earliest appointment</dt><dd>{fs ? <>Earliest: <b>{fmtDate(fs[0], fs[1])}</b></> : 'No open slots right now'}</dd></div>
        <div className="flex items-center gap-2"><Star className="size-4 text-[#b88a00]" aria-hidden /><dt className="sr-only">Rating</dt><dd>{c.avgrating != null ? <><b>{c.avgrating}</b> average rating</> : 'Not yet rated'}</dd></div></dl></div>
    <div className="flex shrink-0 flex-col justify-between gap-4 border-t border-brand/10 pt-4 md:w-52 md:border-l md:border-t-0 md:pl-6 md:pt-0">
      {c.criteria ? <div><p className="text-xs font-medium uppercase tracking-wider text-muted">Matches your request</p><ul className="mt-2 space-y-1"><Crit ok={c.criteria.specialization} label="Specialization" /><Crit ok={c.criteria.city} label="Same city" /><Crit ok={c.criteria.language} label="Your language" /><Crit ok={c.criteria.budget} label="Within budget" /></ul><p className="mt-3 text-sm">Match score <Mono className="font-medium text-navy">{c.matchscore}/100</Mono></p></div> : <span />}
      <Btn as={Link} v="blue" size="sm" to={`/clinics/${c.clinicid}${requestId ? `?request=${requestId}` : ''}`}>View Details</Btn></div></div></Card>);
}
