if (localStorage.getItem('token')) location.href = 'dashboard.html';
let mode = 'login';
const $ = id => document.getElementById(id);
function setMode(m) { mode = m; $('nameWrap').style.display = m === 'register' ? 'block' : 'none'; $('go').textContent = m === 'login' ? 'Log in' : 'Create account'; $('sw').textContent = m === 'login' ? 'No account? Register' : 'Have an account? Log in'; $('err').textContent = ''; }
$('sw').onclick = e => { e.preventDefault(); setMode(mode === 'login' ? 'register' : 'login'); };
$('go').onclick = async () => {
  try {
    const d = await api('/auth/' + mode, { method: 'POST', body: { name: $('name').value, email: $('email').value, password: $('password').value } });
    localStorage.setItem('token', d.token); localStorage.setItem('user', JSON.stringify(d.user)); location.href = 'dashboard.html';
  } catch (e) { $('err').textContent = e.message; }
};
setMode('login');
