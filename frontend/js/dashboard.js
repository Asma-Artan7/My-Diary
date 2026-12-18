if (!localStorage.getItem('token')) location.href = 'index.html';
const user = JSON.parse(localStorage.getItem('user') || '{}'), V = document.getElementById('view');
let entries = [], view = 'dashboard', chart, calMonth = new Date();
const fmt = d => new Date(d).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
const key = d => new Date(d).toISOString().slice(0, 10), esc = s => String(s).replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
document.getElementById('avatar').textContent = (user.name || 'U')[0].toUpperCase();
function streak() { const s = new Set(entries.map(e => key(e.date))); let n = 0, d = new Date(); if (!s.has(key(d))) d.setDate(d.getDate() - 1); while (s.has(key(d))) { n++; d.setDate(d.getDate() - 1); } return n; }
const list = arr => arr.length ? arr.map(e => `<div class="row" data-id="${e._id}"><div><b>${e.mood} ${esc(e.title)}</b><div class="muted">${fmt(e.date)} · ${e.wordCount} words</div></div><span>${e.isFavorite ? '⭐' : ''}</span></div>`).join('') : '<p class="muted">Nothing here yet.</p>';
function bind() { V.querySelectorAll('[data-id]').forEach(el => el.onclick = () => openEditor(entries.find(e => e._id === el.dataset.id))); }
function openEditor(e) { view = 'write'; V.innerHTML = '<h2>' + (e && e._id ? 'Edit entry' : 'New entry') + '</h2><div id="ed"></div>'; renderEditor(document.getElementById('ed'), e, () => load('journal')); }
const views = {
  dashboard() {
    const today = entries.filter(e => key(e.date) === key(new Date())).reduce((a, e) => a + e.wordCount, 0), goal = 300, p = Math.min(1, today / goal), C = 2 * Math.PI * 50;
    const total = entries.reduce((a, e) => a + e.wordCount, 0);
    V.innerHTML = `<h2>Welcome back, ${esc(user.name || '')} 👋</h2><div class="grid">
    <div class="card stat">🔥 Writing streak<b>${streak()} days</b></div><div class="card stat">✍️ Currently writing<b>${entries[0] ? esc(entries[0].title) : '—'}</b></div>
    <div class="card stat">📓 Total entries<b>${entries.length}</b></div><div class="card stat">🔤 Words written<b>${total}</b></div></div>
    <div class="two"><div class="card radial"><svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="50" fill="none" stroke="var(--line)" stroke-width="10"/><circle cx="60" cy="60" r="50" fill="none" stroke="var(--gold)" stroke-width="10" stroke-linecap="round" stroke-dasharray="${C}" stroke-dashoffset="${C * (1 - p)}" transform="rotate(-90 60 60)"/><text x="60" y="66" text-anchor="middle" fill="var(--text)" font-size="20" font-weight="700">${Math.round(p * 100)}%</text></svg><p class="muted">${today}/${goal} words today</p></div>
    <div class="card"><b>Mood overview</b><canvas id="mc" height="150"></canvas></div></div>
    <h2>Discover past memories</h2><div class="car">${entries.slice(0, 12).map(e => `<div class="book" data-id="${e._id}"><span class="m">${e.mood}</span><b>${esc(e.title)}</b><small>${fmt(e.date)}</small></div>`).join('') || '<p class="muted">Write your first entry!</p>'}</div>`;
    moodChart('mc'); bind();
  },
  journal() { V.innerHTML = '<h2>My Journal</h2><div class="card">' + list(entries) + '</div>'; bind(); },
  favorites() { V.innerHTML = '<h2>Favorites</h2><div class="card">' + list(entries.filter(e => e.isFavorite)) + '</div>'; bind(); },
  mood() { V.innerHTML = '<h2>Mood Tracker</h2><div class="card"><canvas id="mc" height="120"></canvas></div><div class="card" style="margin-top:1rem"><canvas id="ml" height="120"></canvas></div>'; moodChart('mc'); moodLine(); },
  calendar() {
    const y = calMonth.getFullYear(), m = calMonth.getMonth(), first = new Date(y, m, 1).getDay(), days = new Date(y, m + 1, 0).getDate();
    const map = {}; entries.forEach(e => map[key(e.date)] = e);
    let h = ['S', 'M', 'T', 'W', 'T', 'F', 'S'].map(d => `<div class="h">${d}</div>`).join('') + '<div class="h"></div>'.repeat(first);
    for (let d = 1; d <= days; d++) { const k = key(new Date(Date.UTC(y, m, d))); h += `<div data-k="${k}" class="${map[k] ? 'has' : ''}">${d}</div>`; }
    V.innerHTML = `<h2>Calendar</h2><div class="bar" style="margin-bottom:.8rem"><button class="btn ghost" id="pm">‹</button><b>${calMonth.toLocaleDateString(undefined, { month: 'long', year: 'numeric' })}</b><button class="btn ghost" id="nm">›</button></div><div class="card"><div class="cal">${h}</div></div>`;
    document.getElementById('pm').onclick = () => { calMonth.setMonth(m - 1); views.calendar(); }; document.getElementById('nm').onclick = () => { calMonth.setMonth(m + 1); views.calendar(); };
    V.querySelectorAll('[data-k]').forEach(el => el.onclick = () => openEditor(map[el.dataset.k] || { date: el.dataset.k }));
  },
  settings() {
    V.innerHTML = `<h2>Settings</h2><div class="card editor"><div class="bar"><span>Theme</span><button class="btn ghost" id="th">Toggle dark / light</button></div>
    <div class="bar"><span>Export all journals</span><button class="btn ghost" id="ex">Download JSON</button></div>
    <input id="pn" placeholder="New name" value="${esc(user.name || '')}"><input id="pp" type="password" placeholder="New password (optional)"><button class="btn" id="ps">Save profile</button><span class="muted" id="pm2"></span>
    <button class="btn danger" id="lo">Log out</button></div>`;
    document.getElementById('th').onclick = () => { const t = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark'; document.documentElement.dataset.theme = t; localStorage.setItem('theme', t); };
    document.getElementById('lo').onclick = logout;
    document.getElementById('ex').onclick = async () => { const d = await api('/journals/export'); const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(d, null, 2)], { type: 'application/json' })); a.download = 'mydiary-export.json'; a.click(); };
    document.getElementById('ps').onclick = async () => { try { const b = { name: document.getElementById('pn').value }; if (document.getElementById('pp').value) b.password = document.getElementById('pp').value; const u = await api('/auth/profile', { method: 'PUT', body: b }); localStorage.setItem('user', JSON.stringify(u)); document.getElementById('pm2').textContent = '✓ Saved'; } catch (e) { document.getElementById('pm2').textContent = e.message; } };
  }
};
function moodChart(id) {
  const c = {}; entries.forEach(e => c[e.mood] = (c[e.mood] || 0) + 1);
  if (chart) chart.destroy();
  chart = new Chart(document.getElementById(id), { type: 'doughnut', data: { labels: Object.keys(c), datasets: [{ data: Object.values(c), backgroundColor: ['#e8a93b', '#5b7bd5', '#e86f6f', '#7fc8a9', '#b58be8'], borderWidth: 0 }] }, options: { plugins: { legend: { labels: { color: '#9aa3bd', font: { size: 16 } } } } } });
}
function moodLine() {
  const score = { '😡': 1, '😔': 2, '😐': 3, '😊': 4, '🤩': 5 }, s = [...entries].reverse();
  new Chart(document.getElementById('ml'), { type: 'line', data: { labels: s.map(e => fmt(e.date)), datasets: [{ label: 'Mood (1–5)', data: s.map(e => score[e.mood]), borderColor: '#e8a93b', tension: .35 }] }, options: { scales: { y: { min: 1, max: 5 } } } });
}
async function load(v, q = '') {
  try { entries = await api('/journals' + (q ? '?q=' + encodeURIComponent(q) : '')); } catch (e) { V.innerHTML = '<p class="err">' + e.message + '</p>'; return; }
  view = v; document.querySelectorAll('.nav').forEach(n => n.classList.toggle('on', n.dataset.v === v)); views[v]();
}
document.querySelectorAll('.nav').forEach(n => n.onclick = () => load(n.dataset.v));
document.getElementById('newBtn').onclick = () => openEditor();
let st; document.getElementById('search').oninput = e => { clearTimeout(st); st = setTimeout(() => load('journal', e.target.value), 300); };
load('dashboard');
