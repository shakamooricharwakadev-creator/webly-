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


  /* ---------- prices ---------- */
  var SPEC_NAMES = {"wedding": "Wedding invitation website", "birthday": "Birthday invitation page", "school": "School website", "college": "College website"};
  var ADDON_NAMES = {"order": "Online ordering", "addprod": "Add and edit products yourself", "photos": "Product photos from your phone", "status": "Order status and customer list", "pay": "Online payments", "qr": "QR code scanning", "stock": "Live stock count", "accounts": "Customer accounts, like Amazon", "reviews": "Customer reviews and ratings", "coupon": "Discount coupons and offers", "alerts": "WhatsApp and Telegram order alerts", "invoice": "GST invoice PDF", "delivery": "Delivery tracking", "gallery": "Photo gallery", "sizecolor": "Size and colour options", "arrivals": "New arrivals section", "weightopt": "Weight and quantity options", "slots": "Home delivery slots", "khata": "Monthly khata (credit ledger)", "quotefile": "Quote request with file upload", "ratelist": "Price list by size and quantity", "portfolio": "Past work gallery", "proof": "Online proof approval", "trackprint": "Order tracking", "pickup": "Pickup and delivery slots", "garment": "Price list per garment", "trackdc": "Order tracking", "ready": "Clothes ready reminder", "monthly": "Monthly plan for regular customers", "feepay": "Online fee payment", "login": "Student and parent login", "calendar": "Events calendar", "album": "Guest photo album", "music": "Music and countdown", "chatbot": "AI voice chatbot", "seo": "Google search setup", "pwa": "Install as a phone app", "domain": "Domain and hosting, 1 year", "logo": "Logo and brand kit", "lang": "Telugu, Hindi and English", "care": "Care plan, per month"};

  function priceRow(parent, id, label) {
    var l = document.createElement('label'); l.htmlFor = 'pr_' + id; l.textContent = label + ' (rupees)';
    var i = document.createElement('input'); i.id = 'pr_' + id; i.inputMode = 'numeric'; i.autocomplete = 'off'; i.maxLength = 7;
    parent.appendChild(l); parent.appendChild(i);
  }
  function digits(v) { return String(v || '').replace(/[^\\d]/g, ''); }

  function loadPrices() {
    api('/api/admin/prices', 'GET').then(function (r) {
      if (!r.ok) return;
      var sp = $('specPrices'), ad = $('addonPrices'); sp.textContent = ''; ad.textContent = '';
      $('p_base').value = r.j.base;
      Object.keys(SPEC_NAMES).forEach(function (k) { priceRow(sp, 'spec_' + k, SPEC_NAMES[k]); $('pr_spec_' + k).value = (r.j.specials || {})[k]; });
      (r.j.addons || []).forEach(function (x) { priceRow(ad, 'add_' + x.id, ADDON_NAMES[x.id] || x.id); $('pr_add_' + x.id).value = x.price; });
    });
  }
  $('savePrices').addEventListener('click', function () {
    var body = { base: digits($('p_base').value), specials: {}, addons: [] };
    Object.keys(SPEC_NAMES).forEach(function (k) { var el = $('pr_spec_' + k); if (el) body.specials[k] = digits(el.value); });
    Object.keys(ADDON_NAMES).forEach(function (id) { var el = $('pr_add_' + id); if (el) body.addons.push({ id: id, price: digits(el.value) }); });
    api('/api/admin/prices', 'POST', body).then(function (r) {
      if (r.ok) msg('Prices saved. The Price details page updates within a minute.', true);
      else if (r.status === 401) showLogin();
      else msg(r.j.error || 'Could not save prices.');
    });
  });

  /* ---------- coupons ---------- */
  var coupons = [];
  function renderCoupons() {
    var b = $('couponList'); b.textContent = '';
    if (!coupons.length) { b.textContent = 'No coupon codes yet.'; return; }
    coupons.forEach(function (c, i) {
      var d = document.createElement('div'); d.className = 'bk';
      var t = document.createElement('b');
      t.textContent = c.code + '  |  ' + (c.type === 'percent' ? c.value + '% off' : '\u20B9' + c.value + ' off') + '  |  ' + (c.expires ? 'until ' + c.expires : 'no expiry');
      var x = document.createElement('button'); x.type = 'button'; x.textContent = 'Remove';
      x.addEventListener('click', function () { coupons.splice(i, 1); renderCoupons(); });
      d.appendChild(t); d.appendChild(document.createTextNode(' ')); d.appendChild(x); b.appendChild(d);
    });
  }
  function loadCoupons() {
    api('/api/admin/coupons', 'GET').then(function (r) { if (r.ok) { coupons = r.j.coupons || []; renderCoupons(); } });
  }
  $('addCoupon').addEventListener('click', function () {
    var code = $('c_code').value.toUpperCase().replace(/[^A-Z0-9]/g, '');
    var val = Number($('c_value').value.replace(/[^\d]/g, ''));
    if (code.length < 3) return msg('Code needs at least 3 letters or numbers.');
    if (!val) return msg('Type the discount value.');
    coupons.push({ code: code, type: $('c_type').value, value: val, expires: $('c_exp').value.trim() });
    $('c_code').value = ''; $('c_value').value = ''; $('c_exp').value = '';
    renderCoupons(); msg('Added. Press Save coupons to make it live.', true);
  });
  $('saveCoupons').addEventListener('click', function () {
    api('/api/admin/coupons', 'POST', { coupons: coupons }).then(function (r) {
      if (r.ok) { coupons = r.j.coupons; renderCoupons(); msg('Coupons saved.', true); }
      else if (r.status === 401) showLogin();
      else msg(r.j.error || 'Could not save coupons.');
    });
  });

  function showLogin() { $('login').hidden = false; $('panel').hidden = true; $('logout').hidden = true; }
  function showPanel() { $('login').hidden = true; $('panel').hidden = false; $('logout').hidden = false; load(); }

  function load() {
    api('/api/admin/settings', 'GET').then(function (r) {
      if (r.status === 401) return showLogin();
      if (!r.ok) return msg(r.j.error || 'Could not load.');
      FIELDS.forEach(function (f) { $('f_' + f[0]).value = r.j[f[0]] || ''; });
    });
    loadPrices();
    loadCoupons();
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
