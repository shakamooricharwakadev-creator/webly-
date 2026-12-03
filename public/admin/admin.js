(function () {
  var $ = function (i) { return document.getElementById(i); };
  var FIELDS = [
    ['whatsapp', 'WhatsApp number', 'Country code first, digits only. Example: 919876543210'],
    ['phone', 'Phone number for calls', 'Digits only with country code. Example: 919876543210'],
    ['phoneDisplay', 'Phone number as shown on the page', 'Example: +91 98765 43210'],
    ['telegram', 'Telegram username (for the customer chat button)', 'Without @. Example: rahul_dev'],
    ['instagram', 'Instagram username', 'Without @. Leave empty to hide the link.'],
    ['email', 'Email address', 'Example: you@gmail.com'],
    ['chatId', 'Telegram chat ID for booking alerts', 'The number from @userinfobot. The bot token itself is kept safe in Vercel, not here.']
  ];

  function msg(t, good) { var m = $('msg'); m.textContent = t || ''; m.className = good ? 'good' : 'bad'; }
  function api(path, method, body) {
    return fetch(path, {
      method: method, credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json' },
      body: body ? JSON.stringify(body) : undefined
    }).then(function (r) {
      return r.json().catch(function () { return {}; }).then(function (j) { return { ok: r.ok, status: r.status, j: j }; });
    });
  }

  var box = $('fields');
  FIELDS.forEach(function (f) {
    var l = document.createElement('label'); l.htmlFor = 'f_' + f[0]; l.textContent = f[1];
    var i = document.createElement('input'); i.id = 'f_' + f[0]; i.autocomplete = 'off'; i.maxLength = 120;
    var s = document.createElement('small'); s.textContent = f[2];
    box.appendChild(l); box.appendChild(i); box.appendChild(s);
  });

  function showLogin() { $('login').hidden = false; $('panel').hidden = true; $('logout').hidden = true; }
  function showPanel() { $('login').hidden = true; $('panel').hidden = false; $('logout').hidden = false; load(); }

  function load() {
    api('/api/admin/settings', 'GET').then(function (r) {
      if (r.status === 401) return showLogin();
      if (!r.ok) return msg(r.j.error || 'Could not load.');
      FIELDS.forEach(function (f) { $('f_' + f[0]).value = r.j[f[0]] || ''; });
    });
    api('/api/admin/bookings', 'GET').then(function (r) {
      var b = $('bookings'); b.textContent = '';
      var list = (r.j && r.j.bookings) || [];
      if (!list.length) { b.textContent = 'No bookings yet.'; return; }
      list.forEach(function (x) {
        var d = document.createElement('div'); d.className = 'bk';
        var n = document.createElement('b'); n.textContent = x.name + '  |  ' + x.phone;
        var p = document.createElement('span'); p.textContent = x.pkg + '  |  ' + new Date(x.at).toLocaleString();
        var t = document.createElement('div'); t.textContent = x.details || '';
        d.appendChild(n); d.appendChild(p); d.appendChild(t); b.appendChild(d);
      });
    });
  }

  $('go').addEventListener('click', function () {
    api('/api/admin/login', 'POST', { password: $('pw').value }).then(function (r) {
      $('pw').value = '';
      if (r.ok) { msg(''); showPanel(); } else msg(r.j.error || 'Login failed.');
    });
  });
  $('pw').addEventListener('keydown', function (e) { if (e.key === 'Enter') $('go').click(); });

  $('save').addEventListener('click', function () {
    var body = {}; FIELDS.forEach(function (f) { body[f[0]] = $('f_' + f[0]).value; });
    api('/api/admin/settings', 'POST', body).then(function (r) {
      if (r.ok) msg('Saved. The website updates within a minute.', true);
      else if (r.status === 401) showLogin();
      else msg(r.j.error || 'Could not save.');
    });
  });
  $('test').addEventListener('click', function () {
    api('/api/admin/test', 'POST').then(function (r) {
      if (r.ok) msg('Test message sent. Check Telegram.', true); else msg(r.j.error || 'Test failed.');
    });
  });
  $('logout').addEventListener('click', function () {
    api('/api/admin/logout', 'POST').then(function () { msg('Logged out.', true); showLogin(); });
  });

  api('/api/admin/settings', 'GET').then(function (r) { if (r.ok) showPanel(); else showLogin(); });
})();
