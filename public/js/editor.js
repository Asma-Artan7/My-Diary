const MOODS = ['😊','😔','🤩','😐','😡'];
const words = t => (t.trim().match(/\S+/g) || []).length;
function renderEditor(box, entry, onDone) {
  let e = { title: '', content: '', mood: '😐', date: new Date().toISOString(), isFavorite: false, ...entry }, timer;
  box.innerHTML = `<div class="editor card"><input id="eT" placeholder="Title..." value="${(e.title||'').replace(/"/g,'&quot;')}">
  <div class="bar"><div class="moods">${MOODS.map(m => `<button data-m="${m}" class="${m===e.mood?'on':''}">${m}</button>`).join('')}</div>
  <input type="date" id="eD" style="width:auto" value="${new Date(e.date).toISOString().slice(0,10)}"><button class="btn ghost" id="eF">${e.isFavorite?'⭐':'☆'}</button></div>
  <textarea id="eC" placeholder="What's on your mind today?">${e.content||''}</textarea>
  <div class="bar"><span class="muted" id="eW"></span><span class="muted" id="eS">Ready</span><span style="flex:1"></span>
  ${e._id?'<button class="btn danger" id="eX">Delete</button>':''}<button class="btn" id="eSave">Save</button></div></div>`;
  const $ = s => box.querySelector(s), upd = () => $('#eW').textContent = words($('#eC').value) + ' words';
  async function save(quiet) {
    if (!$('#eT').value.trim()) { $('#eS').textContent = 'Add a title first'; return; }
    const body = { title: $('#eT').value, content: $('#eC').value, mood: e.mood, date: $('#eD').value, isFavorite: e.isFavorite };
    try { $('#eS').textContent = 'Saving...'; const r = e._id ? await api('/journals/' + e._id, { method: 'PUT', body }) : await api('/journals', { method: 'POST', body }); e._id = r._id; $('#eS').textContent = '✓ Saved'; if (!quiet) onDone(); }
    catch (x) { $('#eS').textContent = x.message; }
  }
  box.querySelectorAll('[data-m]').forEach(b => b.onclick = () => { e.mood = b.dataset.m; box.querySelectorAll('[data-m]').forEach(x => x.classList.toggle('on', x === b)); });
  $('#eF').onclick = () => { e.isFavorite = !e.isFavorite; $('#eF').textContent = e.isFavorite ? '⭐' : '☆'; };
  $('#eC').oninput = $('#eT').oninput = () => { upd(); $('#eS').textContent = 'Typing...'; clearTimeout(timer); timer = setTimeout(() => save(true), 1500); };
  $('#eSave').onclick = () => save(false);
  if ($('#eX')) $('#eX').onclick = async () => { if (confirm('Delete this entry?')) { await api('/journals/' + e._id, { method: 'DELETE' }); onDone(); } };
  upd();
}
