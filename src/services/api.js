// All backend calls live here. Pages never call fetch directly.
export const norm = s => String(s).toLowerCase().replace(/[^a-z0-9]/g, '');
export const session = {
  get() { try { return JSON.parse(localStorage.getItem('bc_session')); } catch { return null; } },
  set(s) { localStorage.setItem('bc_session', JSON.stringify(s)); }, clear() { localStorage.removeItem('bc_session'); }
};
async function req(path, { method = 'GET', body } = {}) {
  const s = session.get();
  let res; try {
    res = await fetch('/api' + path, { method, headers: { 'Content-Type': 'application/json', ...(s ? { Authorization: 'Bearer ' + s.token } : {}) }, body: body ? JSON.stringify(body) : undefined });
  } catch { throw new Error('Cannot reach the server. Please check your connection.'); }
  const data = await res.json().catch(() => ({}));
  if (res.status === 401 && s && !path.includes('login')) { session.clear(); window.dispatchEvent(new Event('bc-unauth')); }
  if (!res.ok) throw Object.assign(new Error(data.error || 'Something went wrong.'), { status: res.status });
  return data;
}
const t = n => '/portal/t/' + encodeURIComponent(n);
export const api = {
  meta: () => req('/meta'), clinics: () => req('/clinics'), assessment: () => req('/assessment'),
  staffLogin: b => req('/login', { method: 'POST', body: b }), patientLogin: b => req('/patient/login', { method: 'POST', body: b }),
  patientRegister: b => req('/patient/register', { method: 'POST', body: b }),
  me: () => req('/patient/me'), updateMe: b => req('/patient/me', { method: 'PUT', body: b }),
  createRequest: b => req('/patient/requests', { method: 'POST', body: b }), matches: id => req(`/patient/requests/${id}/matches`),
  book: b => req('/book', { method: 'POST', body: b }),
  overview: () => req('/portal/overview'), tables: () => req('/portal/tables'), stats: () => req('/admin/stats'),
  rows: n => req(t(n)), addRow: (n, row) => req(t(n), { method: 'POST', body: row }),
  updateRow: (n, pk, row) => req(t(n), { method: 'PUT', body: { pk, row } }), deleteRow: (n, pk) => req(t(n), { method: 'DELETE', body: { pk } })
};
export const fmtDate = (d, tm) => { if (!d) return '—'; const x = new Date(String(d).slice(0, 10) + 'T00:00'); return x.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' }) + (tm ? ', ' + tm : ''); };
