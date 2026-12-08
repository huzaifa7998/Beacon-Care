import { Link } from 'react-router-dom'; import { Loader2, Phone, Inbox, ShieldAlert } from 'lucide-react'; import logo from '../logo.png';
export const cx = (...a) => a.filter(Boolean).join(' ');
export const Logo = ({ size = 'h-10' }) => (
  <Link to="/" className="flex items-center gap-2.5" aria-label="Beacon Care home">
    <img src={logo} alt="" className={size} /><span className="font-display text-[1.65rem] font-bold tracking-tight text-navy">Beacon Care</span>
  </Link>);
const V = { primary: 'bg-gold text-navy hover:bg-[#ecbb2e] shadow-[0_1px_2px_rgba(23,63,112,.18)]', blue: 'bg-brand text-white hover:bg-navy',
  ghost: 'text-brand hover:bg-soft', outline: 'border border-brand/25 bg-white text-brand hover:bg-soft', danger: 'bg-red-700 text-white hover:bg-red-800' };
export function Btn({ as: C = 'button', v = 'primary', size = 'md', busy, className, children, ...p }) {
  const extra = C === 'button' ? { disabled: p.disabled || busy, type: p.type || 'button' } : {}; delete p.disabled;
  return <C {...p} {...extra} className={cx('inline-flex items-center justify-center gap-2 rounded-xl font-medium transition duration-200 disabled:cursor-not-allowed disabled:opacity-60',
    size === 'sm' ? 'px-3.5 py-2 text-sm' : 'px-5 py-3 text-[15px]', V[v], className)}>{busy && <Loader2 className="size-4 animate-spin" aria-hidden />}{children}</C>;
}
export const inp = e => cx('w-full rounded-xl border bg-white px-4 py-3 text-[15px] transition duration-200 placeholder:text-muted/70 focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/25', e ? 'border-red-500' : 'border-brand/20');
export function Field({ label, hint, error, id, children, ...p }) {
  return <div><label htmlFor={id} className="mb-1.5 block text-sm font-medium text-navy">{label}</label>
    {children || <input id={id} {...p} aria-invalid={!!error} className={inp(error)} />}
    {error ? <p role="alert" className="mt-1.5 text-xs text-red-700">{error}</p> : hint && <p className="mt-1.5 text-xs text-muted">{hint}</p>}</div>;
}
export const Card = ({ className, children, ...p }) => <div {...p} className={cx('rounded-2xl border border-brand/10 bg-white shadow-[0_1px_2px_rgba(23,63,112,.05),0_8px_24px_-12px_rgba(23,63,112,.12)]', className)}>{children}</div>;
const T = { critical: 'bg-red-50 text-red-800 ring-red-200', high: 'bg-cream text-[#7a5b00] ring-gold/60', medium: 'bg-soft text-brand ring-brand/20', low: 'bg-pale text-muted ring-brand/10',
  ok: 'bg-emerald-50 text-emerald-800 ring-emerald-200', off: 'bg-pale text-muted ring-brand/10', info: 'bg-soft text-brand ring-brand/20' };
export const Badge = ({ tone = 'info', children }) => <span className={cx('inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium capitalize ring-1 ring-inset', T[String(tone).toLowerCase()] || T.info)}>{children}</span>;
export const Skeleton = ({ className = 'h-28' }) => <div aria-hidden className={cx('animate-pulse rounded-2xl bg-soft', className)} />;
export const Empty = ({ icon: I = Inbox, title, text, action }) => (
  <div className="rounded-2xl border border-dashed border-brand/25 bg-pale/60 px-6 py-10 text-center"><I className="mx-auto size-8 text-brand/60" aria-hidden />
    <h3 className="mt-3 text-xl font-bold">{title}</h3>{text && <p className="mx-auto mt-1 max-w-sm text-sm text-muted">{text}</p>}{action && <div className="mt-4">{action}</div>}</div>);
export const ErrorBox = ({ error, retry }) => error ? <div role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">{error}{retry && <button onClick={retry} className="ml-3 font-medium underline">Try again</button>}</div> : null;
export const Mono = ({ children, className }) => <span className={cx('font-mono text-[12.5px] tracking-tight text-muted', className)}>{children}</span>;
export const Container = ({ className, children }) => <div className={cx('mx-auto w-full max-w-[1180px] px-5 sm:px-8', className)}>{children}</div>;
export const Helplines = ({ list = [] }) => list.length ? (
  <ul className="mt-3 grid gap-2 sm:grid-cols-2">{list.map((h, i) => <li key={i} className="flex items-center justify-between gap-3 rounded-xl bg-white px-4 py-3 ring-1 ring-brand/15">
    <span className="font-medium capitalize text-navy">{h.orgname}</span><a href={`tel:${String(h.phone).replace(/\s/g, '')}`} className="inline-flex items-center gap-1.5 font-mono text-sm font-medium text-brand hover:underline"><Phone className="size-3.5" aria-hidden />{h.phone}</a></li>)}</ul>) : null;
export const EmergencyNote = ({ helplines, urgent }) => (
  <div role={urgent ? 'alert' : 'note'} className={cx('rounded-2xl p-5 ring-1', urgent ? 'bg-red-50 ring-red-200' : 'bg-cream ring-gold/50')}>
    <div className="flex gap-3"><ShieldAlert className={cx('mt-0.5 size-5 shrink-0', urgent ? 'text-red-700' : 'text-[#8a6a00]')} aria-hidden />
      <div><p className="font-medium text-navy">{urgent ? 'You may need support right now.' : 'In an emergency, do not wait for an appointment.'}</p>
        <p className="mt-1 text-sm text-ink/80">Beacon Care does not replace emergency services or a professional diagnosis. If you are in immediate danger, call your local emergency number or go to the nearest emergency room.</p>
        <Helplines list={helplines} /></div></div></div>);
