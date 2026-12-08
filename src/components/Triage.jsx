import { Badge } from './ui';
// Mirrors the backend rule: score -> urgency; high/critical are ordered by earliest appointment; critical also shows helplines.
const LEVELS = [['low', 'Matched on best fit. Take your time choosing.'], ['medium', 'Matched on best fit, with extra attention to availability.'],
  ['high', 'Clinics with the earliest appointment are ranked first.'], ['critical', 'Earliest appointment first, and helpline numbers appear straight away.']];
export const TriageLevels = () => (<ul className="divide-y divide-brand/10 overflow-hidden rounded-2xl border border-brand/10 bg-white/80">{LEVELS.map(([l, t], i) => (
  <li key={l} className="flex items-center gap-4 px-4 py-3"><span className="font-display w-6 text-2xl font-bold text-gold" aria-hidden>{i + 1}</span><span className="w-[4.6rem] shrink-0"><Badge tone={l}>{l}</Badge></span><span className="text-sm text-ink/85">{t}</span></li>))}</ul>);
