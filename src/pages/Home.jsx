import { useEffect, useState } from 'react'; import { Link } from 'react-router-dom';
import { ArrowRight, UserPlus, ClipboardCheck, SearchCheck, CalendarCheck, Scale, Zap, Lock, CalendarX, ShieldCheck, TriangleAlert } from 'lucide-react';
import { api } from '../services/api'; import { Btn, Container, Helplines } from '../components/ui'; import { TriageLevels } from '../components/Triage'; import Couch from '../components/Couch';
function HeroArt() {
  return (<svg viewBox="0 0 460 500" className="h-full w-full" role="img" aria-label="A calm window opening onto soft hills and a rising sun">
    <defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#EAF2FB" /><stop offset="1" stopColor="#FFF7D9" /></linearGradient></defs>
    <path d="M70 470V210a160 160 0 0 1 320 0v260z" fill="url(#sky)" stroke="#2463A6" strokeOpacity=".25" strokeWidth="2" />
    <circle cx="230" cy="250" r="54" fill="#F5C842" /><g stroke="#F5C842" strokeWidth="6" strokeLinecap="round"><path d="M230 160v-26M168 186l-18-18M292 186l18-18" /></g>
    <path d="M70 380c60-50 120-40 170-10s110 30 150-20v120H70z" fill="#2463A6" fillOpacity=".35" /><path d="M70 420c70-40 130-20 190 0s90 10 130-10v60H70z" fill="#2463A6" fillOpacity=".6" />
    <path d="M70 450c80-20 150 0 320-10v30H70z" fill="#173F70" /><rect x="326" y="372" width="46" height="62" rx="12" fill="#fff" stroke="#2463A6" strokeOpacity=".3" />
    <g fill="#2463A6"><path d="M349 372c-26-14-30-48-22-70 22 12 32 42 22 70z" opacity=".85" /><path d="M349 372c24-12 36-40 30-64-22 10-34 36-30 64z" fill="#F5C842" /></g>
    <circle cx="400" cy="90" r="46" fill="#FFF7D9" /><circle cx="60" cy="470" r="30" fill="#EAF2FB" /></svg>);
}
const STEPS = [[UserPlus, 'Share Your Needs', 'Create an account and tell us what you are looking for, in your city and language.'],
  [ClipboardCheck, 'Take a Short Screening', 'Six brief questions help us understand how soon you may need to be seen.'],
  [SearchCheck, 'Discover Suitable Clinics', 'See clinics ranked by how well they fit, with the earliest appointment for each.'],
  [CalendarCheck, 'Book Your Appointment', 'Pick an open slot with a counselor. It is reserved for you straight away.']];
function HowItWorks() {
  return (<section id="how" className="relative scroll-mt-20 overflow-hidden bg-pale py-24">
    <div aria-hidden className="absolute -right-40 -top-40 size-[560px] rounded-full bg-soft" />
    <svg aria-hidden viewBox="0 0 600 260" className="absolute right-0 top-6 hidden w-[520px] lg:block"><path d="M0 250C140 230 300 150 430 90S560 30 600 36" fill="none" stroke="#F5C842" strokeWidth="1.6" /><path d="M548 14l5 14 14 5-14 5-5 14-5-14-14-5 14-5z" fill="#F5C842" /></svg>
    <Container className="relative"><p className="flex items-center gap-3 text-xs font-semibold uppercase tracking-[.18em] text-brand">How it works<span className="h-px w-16 bg-brand/30" /></p>
      <h2 className="mt-3 max-w-3xl text-5xl font-bold sm:text-6xl">Getting care, <span className="hl">step by step</span>.</h2>
      <p className="mt-4 max-w-lg text-lg text-ink/80">From first question to first appointment, here is what happens.</p>
      <div className="relative mt-16"><div aria-hidden className="absolute left-8 right-8 top-9 hidden border-t-2 border-dashed border-brand/25 lg:block" />
        <ol className="relative grid gap-x-6 gap-y-14 sm:grid-cols-2 lg:grid-cols-4">{STEPS.map(([I, t, d], k) => (
          <li key={t} className="relative pt-9 transition duration-300 hover:-translate-y-1">
            <span className="absolute left-6 top-0 z-10 grid size-[72px] place-items-center rounded-full bg-soft text-brand ring-[7px] ring-pale"><I className="size-7" strokeWidth={1.6} aria-hidden />
              <span className="absolute -bottom-0.5 -right-0.5 grid size-6 place-items-center rounded-full bg-gold text-[11px] font-bold text-navy">{k + 1}</span></span>
            <div className="h-full rounded-2xl border border-brand/10 bg-white px-6 pb-7 pt-14 shadow-[0_10px_30px_-14px_rgba(23,63,112,.22)]">
              <h3 className="text-2xl font-bold">{t}</h3><p className="mt-2 text-[15px] text-ink/80">{d}</p></div></li>))}</ol></div></Container></section>);
}
export default function Home() {
  const [m, setM] = useState(null); useEffect(() => { api.meta().then(setM).catch(() => setM({ services: [], specs: [], helplines: [] })); }, []);
  const why = [[Scale, 'Matched by a clear rule', 'Clinics are ranked on stated criteria: the concern you need help with, your city, language and budget, with ratings shown separately.'],
    [Zap, 'Urgent needs come first', 'Higher-urgency requests are ordered by the earliest available appointment, and helpline details appear for critical cases.'],
    [Lock, 'Your identity stays separate', 'Your personal details and your case are stored apart. Clinics see an anonymous case, not your name or phone number.'],
    [CalendarX, 'No double bookings', 'When you book, the system locks that slot, so two people can never hold the same appointment.']];
  return (<>
    <section className="relative overflow-hidden bg-gradient-to-b from-pale to-warm"><div aria-hidden className="absolute -right-32 -top-24 size-[520px] rounded-full bg-cream/70" />
      <Container className="relative grid items-center gap-10 py-14 lg:grid-cols-[1.15fr_.85fr] lg:py-24">
        <div><p className="mb-5 flex items-center gap-3 text-xs font-semibold uppercase tracking-[.18em] text-brand"><span className="h-px w-10 bg-gold" />Mental health care matching</p>
          <h1 className="text-[3.3rem] font-bold leading-[.98] sm:text-7xl lg:text-[5.4rem]">Your Mental <span className="whitespace-nowrap">Well-being</span> Deserves the <span className="hl">Right Care.</span></h1>
          <p className="mt-6 max-w-xl text-lg text-ink/80">Connect with trusted mental health professionals and find care that fits your needs, location and budget.</p>
          <div className="mt-8 flex flex-wrap items-center gap-4"><Btn as={Link} to="/request" className="px-7 py-3.5 text-base">Find a Clinic <ArrowRight className="size-4" aria-hidden /></Btn>
            <a href="#how" className="rounded-lg px-2 py-2 font-semibold text-brand underline-offset-4 hover:underline">How It Works</a></div>
          <p className="mt-7 flex items-center gap-2 text-sm text-muted"><ShieldCheck className="size-4 text-brand" aria-hidden />Your privacy. Our priority.</p></div>
        <div className="mx-auto h-[360px] w-full max-w-[420px] sm:h-[460px]"><HeroArt /></div></Container></section>
    <section className="py-20"><Container className="grid gap-10 lg:grid-cols-[1fr_1.2fr] lg:gap-20">
      <h2 className="text-4xl font-bold sm:text-5xl">Finding help is hard enough. Finding the right clinic should not be.</h2>
      <div className="space-y-4 text-lg text-ink/80"><p>Specialist care is scarce, and when you are struggling it is difficult to know where to turn. Helplines offer vital short-term support, but ongoing treatment needs a clinic that suits you.</p>
        <p>Beacon Care sits between you and the clinics. Tell us what you need, and we show clinics that fit, in the order our matching rule ranks them.</p></div></Container></section>
    <HowItWorks />
    <section className="py-24"><Container className="grid gap-12 lg:grid-cols-[.8fr_1.2fr]">
      <div><h2 className="text-4xl font-bold sm:text-5xl">Services &amp; specialties</h2><p className="mt-4 text-ink/80">What participating clinics currently offer, read live from our records.</p><Btn as={Link} v="blue" to="/clinics" className="mt-6">Browse clinics</Btn></div>
      <div className="grid gap-8 sm:grid-cols-2"><div><h3 className="text-sm font-bold uppercase tracking-wider text-muted">Specialties</h3>
        <ul className="mt-3 divide-y divide-brand/10 border-y border-brand/10">{(m?.specs || []).map(s => <li key={s.specid} className="py-3 font-semibold capitalize text-navy">{s.specname}</li>)}</ul></div>
        <div><h3 className="text-sm font-bold uppercase tracking-wider text-muted">Services</h3>
          <ul className="mt-3 divide-y divide-brand/10 border-y border-brand/10">{(m?.services || []).map(s => <li key={s.serviceid} className="flex items-baseline justify-between gap-3 py-3"><span className="font-semibold capitalize text-navy">{s.servicename}</span><span className="text-xs capitalize text-muted">{s.category}</span></li>)}</ul></div></div></Container></section>
    <section id="book" className="scroll-mt-20 pb-24"><Container><div className="overflow-hidden rounded-[28px] bg-gradient-to-br from-soft via-pale to-cream/70 ring-1 ring-brand/10"><div className="grid items-center gap-8 p-6 sm:p-10 lg:grid-cols-[.95fr_1.05fr] lg:p-14">
      <div className="mx-auto h-[300px] w-full max-w-[480px] sm:h-[380px]"><Couch /></div>
      <div><p className="flex items-center gap-3 text-xs font-semibold uppercase tracking-[.18em] text-brand">Book a session<span className="h-px w-12 bg-brand/30" /></p>
        <h2 className="mt-3 text-5xl font-bold sm:text-6xl">Take a seat. <span className="hl">We will find the right person.</span></h2>
        <p className="mt-4 text-ink/85">A short screening, based on the Columbia (C-SSRS) risk identification questions, sets your priority so the people who need care soonest are seen first. It is not a diagnosis.</p>
        <h3 className="mb-3 mt-6 text-xl font-bold">Triage and risk identification</h3><TriageLevels />
        <div className="mt-7 flex flex-wrap items-center gap-4"><Btn as={Link} to="/request">Start screening &amp; book <ArrowRight className="size-4" aria-hidden /></Btn><Link to="/about#triage" className="font-semibold text-brand underline-offset-4 hover:underline">How triage works</Link></div></div></div></div></Container></section>
    <section className="bg-pale py-24"><Container><h2 className="max-w-xl text-4xl font-bold sm:text-5xl">Why Beacon Care</h2>
      <div className="mt-12 grid gap-x-16 gap-y-10 md:grid-cols-2">{why.map(([I, t, d]) => <div key={t} className="flex gap-4"><I className="mt-1 size-6 shrink-0 text-brand" aria-hidden /><div><h3 className="text-2xl font-bold">{t}</h3><p className="mt-1.5 text-ink/80">{d}</p></div></div>)}</div></Container></section>
    <section className="py-16"><Container><div id="crisis" className="rounded-[22px] bg-soft p-6 ring-1 ring-brand/10 sm:p-8"><div className="flex flex-wrap items-start gap-5"><span className="grid size-12 shrink-0 place-items-center rounded-full bg-cream text-[#8a6a00]"><TriangleAlert className="size-6" aria-hidden /></span>
      <div className="min-w-0 flex-1"><h2 className="text-3xl font-bold">In crisis? Get immediate help.</h2><p className="mt-1 max-w-2xl text-ink/80">Beacon Care does not replace emergency services or a professional diagnosis. If you are in immediate danger, call your local emergency number or contact a helpline below.</p><Helplines list={m?.helplines} /></div></div></div></Container></section>
  </>);
}
