import { useState } from 'react'; import { Link, useLocation, useNavigate } from 'react-router-dom'; import { Eye, EyeOff, HeartHandshake } from 'lucide-react';
import { api } from '../services/api'; import { useAuth, homeFor } from '../auth'; import { Btn, Field, ErrorBox, Logo, cx } from '../components/ui'; import logo from '../logo.png';
function Split({ title, sub, children, foot }) {
  return (<div className="grid min-h-[calc(100vh-68px)] lg:grid-cols-2">
    <div className="flex items-center justify-center px-5 py-12"><div className="w-full max-w-[420px]"><Logo /><h1 className="mt-10 text-4xl font-bold">{title}</h1><p className="mt-2 text-muted">{sub}</p><div className="mt-8">{children}</div><div className="mt-6 text-sm text-muted">{foot}</div></div></div>
    <aside className="relative hidden overflow-hidden bg-soft lg:block"><div aria-hidden className="absolute -bottom-24 -left-24 size-96 rounded-full bg-cream" />
      <div className="relative flex h-full flex-col justify-center px-16"><img src={logo} alt="" className="w-44" /><h2 className="mt-8 max-w-sm text-4xl font-bold">Care that fits your needs, location and budget.</h2>
        <p className="mt-4 flex max-w-sm gap-2 text-ink/80"><HeartHandshake className="mt-1 size-5 shrink-0 text-brand" aria-hidden />Your personal details are stored separately from your case.</p></div></aside></div>);
}
export function Login() {
  const [tab, setTab] = useState('patient'), [f, setF] = useState({}), [err, setErr] = useState({}), [busy, setBusy] = useState(false), [msg, setMsg] = useState(''), [show, setShow] = useState(false);
  const { login } = useAuth(), nav = useNavigate(), from = useLocation().state?.from;
  const set = k => e => setF({ ...f, [k]: e.target.value });
  async function submit(e) {
    e.preventDefault(); const pt = tab === 'patient', k = pt ? ['phone', 'dob'] : ['username', 'password'], er = {};
    k.forEach(x => { if (!f[x]?.trim()) er[x] = 'This field is required.'; }); setErr(er); setMsg(''); if (Object.keys(er).length) return;
    setBusy(true); try { const u = await (pt ? api.patientLogin({ phone: f.phone, dob: f.dob }) : api.staffLogin({ username: f.username, password: f.password })); login(u); nav(from && pt === (u.role === 'patient') ? from : homeFor(u), { replace: true }); }
    catch (x) { setMsg(x.message); } finally { setBusy(false); }
  }
  return (<Split title="Welcome back" sub="Log in to continue." foot={<>New to Beacon Care? <Link className="font-medium text-brand underline" to="/register">Create a patient account</Link></>}>
    <div role="tablist" className="mb-6 grid grid-cols-2 rounded-xl bg-soft p-1">{[['patient', 'Patient'], ['team', 'Clinic team']].map(([k, l]) => <button key={k} role="tab" aria-selected={tab === k} onClick={() => { setTab(k); setErr({}); setMsg(''); }} className={cx('rounded-lg py-2 text-sm font-medium transition', tab === k ? 'bg-white text-navy shadow-sm ring-1 ring-gold/70' : 'text-brand')}>{l}</button>)}</div>
    <form onSubmit={submit} noValidate className="space-y-5">
      {tab === 'patient' ? <><Field id="phone" label="Phone number" value={f.phone || ''} onChange={set('phone')} error={err.phone} autoComplete="tel" hint="The number you registered with." /><Field id="dob" type="date" label="Date of birth" value={f.dob || ''} onChange={set('dob')} error={err.dob} /></>
        : <><Field id="username" label="Username" value={f.username || ''} onChange={set('username')} error={err.username} autoComplete="username" />
          <Field id="password" label="Password" error={err.password}><div className="relative"><input id="password" type={show ? 'text' : 'password'} value={f.password || ''} onChange={set('password')} autoComplete="current-password" className="w-full rounded-xl border border-brand/20 bg-white px-4 py-3 pr-12 text-[15px] focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/25" />
            <button type="button" onClick={() => setShow(!show)} aria-label={show ? 'Hide password' : 'Show password'} className="absolute right-2 top-1/2 -translate-y-1/2 rounded-lg p-2 text-muted hover:text-navy">{show ? <EyeOff className="size-4" /> : <Eye className="size-4" />}</button></div></Field>
          <p className="text-xs text-muted">Forgot your password? Ask your platform administrator to reset it.</p></>}
      <ErrorBox error={msg} /><Btn type="submit" busy={busy} className="w-full">Log in</Btn></form></Split>);
}
export function Register() {
  const [f, setF] = useState({ name: '', phone: '', email: '', dob: '' }), [err, setErr] = useState({}), [busy, setBusy] = useState(false), [msg, setMsg] = useState('');
  const { login } = useAuth(), nav = useNavigate(), set = k => e => setF({ ...f, [k]: e.target.value });
  async function submit(e) {
    e.preventDefault(); const er = {};
    if (f.name.trim().length < 2) er.name = 'Please enter your full name.'; if (!/^[0-9+\-\s]{7,20}$/.test(f.phone.trim())) er.phone = 'Enter a valid phone number.';
    if (f.email && !/^\S+@\S+\.\S+$/.test(f.email)) er.email = 'Enter a valid email address.'; if (!f.dob) er.dob = 'Date of birth is required.'; else if (new Date(f.dob) > new Date()) er.dob = 'Date of birth cannot be in the future.';
    setErr(er); setMsg(''); if (Object.keys(er).length) return;
    setBusy(true); try { login(await api.patientRegister(f)); nav('/dashboard', { replace: true }); } catch (x) { setMsg(x.message); } finally { setBusy(false); }
  }
  return (<Split title="Create your account" sub="Patient accounts only. Clinic staff accounts are created by an administrator." foot={<>Already registered? <Link className="font-medium text-brand underline" to="/login">Log in</Link></>}>
    <form onSubmit={submit} noValidate className="space-y-5"><Field id="name" label="Full name" value={f.name} onChange={set('name')} error={err.name} autoComplete="name" />
      <Field id="phone" label="Phone number" value={f.phone} onChange={set('phone')} error={err.phone} autoComplete="tel" hint="You will use this to log in." />
      <Field id="email" type="email" label="Email (optional)" value={f.email} onChange={set('email')} error={err.email} autoComplete="email" />
      <Field id="dob" type="date" label="Date of birth" value={f.dob} onChange={set('dob')} error={err.dob} hint="You will also use this to log in." />
      <ErrorBox error={msg} /><Btn type="submit" busy={busy} className="w-full">Create account</Btn></form></Split>);
}
