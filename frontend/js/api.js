const API = '/api';
const logout = () => { localStorage.removeItem('token'); localStorage.removeItem('user'); location.href = 'index.html'; };
async function api(path, opts = {}) {
  const t = localStorage.getItem('token');
  const r = await fetch(API + path, { method: opts.method || 'GET', headers: { 'Content-Type': 'application/json', ...(t ? { Authorization: 'Bearer ' + t } : {}) }, body: opts.body ? JSON.stringify(opts.body) : undefined });
  const d = await r.json().catch(() => ({}));
  if (r.status === 401 && t) logout();
  if (!r.ok) throw new Error(d.message || 'Request failed');
  return d;
}
document.documentElement.dataset.theme = localStorage.getItem('theme') || 'dark';
