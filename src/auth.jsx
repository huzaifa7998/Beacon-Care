import { createContext, useContext, useEffect, useState } from 'react'; import { Navigate, useLocation } from 'react-router-dom'; import { session } from './services/api';
const Ctx = createContext(); export const useAuth = () => useContext(Ctx);
export const homeFor = u => (u?.role === 'patient' ? '/dashboard' : u?.admin ? '/admin' : '/staff');
export function AuthProvider({ children }) {
  const [user, setUser] = useState(session.get());
  useEffect(() => { const h = () => setUser(null); addEventListener('bc-unauth', h); return () => removeEventListener('bc-unauth', h); }, []);
  const login = u => { session.set(u); setUser(u); }, logout = () => { session.clear(); setUser(null); };
  return <Ctx.Provider value={{ user, login, logout }}>{children}</Ctx.Provider>;
}
export function Guard({ role, children }) {
  const { user } = useAuth(), loc = useLocation();
  if (!user) return <Navigate to="/login" state={{ from: loc.pathname + loc.search }} replace />;
  const ok = role === 'patient' ? user.role === 'patient' : role === 'admin' ? user.admin : !!user.userid && !user.admin;
  return ok ? children : <Navigate to={homeFor(user)} replace />;
}
