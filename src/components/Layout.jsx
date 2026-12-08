import { useState, useEffect } from 'react'; import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'; import { Menu, X, LogOut } from 'lucide-react';
import { Logo, Btn, Container } from './ui'; import { useAuth, homeFor } from '../auth';
const links = [['/', 'Home'], ['/clinics', 'Find a Clinic'], ['/#how', 'How It Works'], ['/about', 'About']];
export function Navbar() {
  const [open, setOpen] = useState(false), { user, logout } = useAuth(), nav = useNavigate(), loc = useLocation();
  useEffect(() => setOpen(false), [loc.pathname]);
  const cls = ({ isActive }) => 'rounded-lg px-3 py-2 text-[15px] font-medium transition duration-200 ' + (isActive ? 'text-navy' : 'text-brand hover:bg-soft');
  return (<header className="sticky top-0 z-40 border-b border-brand/10 bg-white/90 backdrop-blur">
    <Container className="flex h-[68px] items-center justify-between gap-4">
      <Logo />
      <nav aria-label="Main" className="hidden items-center gap-1 lg:flex">
        {links.map(([to, l]) => to.includes('#') ? <a key={to} href={to} className="rounded-lg px-3 py-2 text-[15px] font-medium text-brand transition hover:bg-soft">{l}</a> : <NavLink key={to} to={to} end={to === '/'} className={cls}>{l}</NavLink>)}
        {user ? <><NavLink to={homeFor(user)} className={cls}>Dashboard</NavLink><button onClick={() => { logout(); nav('/'); }} className="flex items-center gap-1.5 rounded-lg px-3 py-2 text-[15px] font-medium text-brand hover:bg-soft"><LogOut className="size-4" aria-hidden />Log out</button></>
          : <NavLink to="/login" className={cls}>Login</NavLink>}
        <Btn as={Link} to="/request" size="sm" className="ml-2">Find Care</Btn>
      </nav>
      <button className="rounded-lg p-2 text-navy hover:bg-soft lg:hidden" aria-label={open ? 'Close menu' : 'Open menu'} aria-expanded={open} onClick={() => setOpen(!open)}>{open ? <X /> : <Menu />}</button>
    </Container>
    {open && <nav aria-label="Mobile" className="border-t border-brand/10 bg-white lg:hidden"><Container className="grid gap-1 py-3">
      {links.map(([to, l]) => <a key={to} href={to} className="rounded-lg px-3 py-3 font-medium text-brand hover:bg-soft">{l}</a>)}
      {user ? <><Link to={homeFor(user)} className="rounded-lg px-3 py-3 font-medium text-brand hover:bg-soft">Dashboard</Link><button onClick={() => { logout(); nav('/'); }} className="rounded-lg px-3 py-3 text-left font-medium text-brand hover:bg-soft">Log out</button></>
        : <Link to="/login" className="rounded-lg px-3 py-3 font-medium text-brand hover:bg-soft">Login</Link>}
      <Btn as={Link} to="/request" className="mt-2">Find Care</Btn></Container></nav>}
  </header>);
}
export function Footer() {
  return (<footer className="mt-24 border-t border-brand/10 bg-pale"><Container className="grid gap-10 py-12 md:grid-cols-[1.4fr_1fr_1fr]">
    <div><Logo /><p className="mt-4 max-w-sm text-sm text-muted">Beacon Care connects people with suitable mental health clinics, and supports access to longer-term care.</p></div>
    <div><h4 className="text-sm font-bold">Explore</h4><ul className="mt-3 space-y-2 text-sm text-brand"><li><Link to="/clinics">Find a Clinic</Link></li><li><a href="/#how">How It Works</a></li><li><Link to="/about">About &amp; Support</Link></li></ul></div>
    <div><h4 className="text-sm font-bold">Accounts</h4><ul className="mt-3 space-y-2 text-sm text-brand"><li><Link to="/login">Login</Link></li><li><Link to="/register">Create an account</Link></li></ul></div>
    <p className="border-t border-brand/10 pt-6 text-xs text-muted md:col-span-3">Beacon Care does not replace emergency services or professional diagnosis. If you are in immediate danger, contact your local emergency number.</p>
  </Container></footer>);
}
function useHashScroll() { const l = useLocation(); useEffect(() => { if (l.hash) setTimeout(() => document.getElementById(l.hash.slice(1))?.scrollIntoView({ behavior: 'smooth' }), 80); else window.scrollTo(0, 0); }, [l.pathname, l.hash]); }
export const Shell = () => { useHashScroll(); return <div className="flex min-h-screen flex-col"><a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:bg-white focus:p-3">Skip to content</a><Navbar /><main id="main" className="flex-1"><Outlet /></main><Footer /></div>; };
