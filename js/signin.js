(function () {
  var statusEl = document.getElementById('status');
  var errEl = document.getElementById('error');

  function tokenEmail(t) {
    try {
      var p = t.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
      return JSON.parse(decodeURIComponent(escape(atob(p)))).email || '';
    } catch (e) { return ''; }
  }

  function showError(msg) { errEl.textContent = msg; errEl.hidden = false; statusEl.textContent = ''; }

  if (!NP.configured()) { document.getElementById('setup').hidden = false; return; }

  async function check() {
    errEl.hidden = true;
    statusEl.textContent = 'Checking your access…';
    try {
      var me = await NP.call('whoami');
      sessionStorage.setItem('np_me', JSON.stringify(me));
      location.href = 'admission.html';
    } catch (e) {
      var who = tokenEmail(NP.getToken());
      NP.clearToken();
      if (e.auth && e.message !== 'Session expired') {
        showError('Access only for Nepathya staff.' + (who ? ' You signed in as ' + who +
          ' — this exact email must be in the Staff tab with active = Yes.' : '') + ' (' + e.message + ')');
      } else showError(e.message);
    }
  }

  NP.initGis(check).then(function () {
    NP.renderButton(document.getElementById('gbtn'));
    if (NP.getToken()) check();
  });
})();
