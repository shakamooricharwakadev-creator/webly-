'use strict';
// Runs the backend with a fake database and fake Telegram. Run: node test/run.js
process.env.ADMIN_PASSWORD = 'correct horse battery';
process.env.SESSION_SECRET = 'a'.repeat(40);
process.env.TELEGRAM_BOT_TOKEN = '123:abc';
process.env.TELEGRAM_CHAT_ID = '99999';
process.env.UPSTASH_REDIS_REST_URL = 'https://redis.test';
process.env.UPSTASH_REDIS_REST_TOKEN = 't';

const store = new Map(); const tg = [];
global.fetch = async (url, opts) => {
  if (url.startsWith('https://redis.test')) {
    const [op, k, ...a] = JSON.parse(opts.body); let r = null;
    if (op === 'GET') r = store.has(k) ? store.get(k) : null;
    if (op === 'SET') { if (a.includes('NX') && store.has(k)) r = null; else { store.set(k, a[0]); r = 'OK'; } }
    if (op === 'INCR') { store.set(k, String(parseInt(store.get(k) || '0', 10) + 1)); r = parseInt(store.get(k), 10); }
    if (op === 'LPUSH') { const l = store.get(k) || []; l.unshift(a[0]); store.set(k, l); r = l.length; }
    if (op === 'LRANGE') r = (store.get(k) || []).slice(+a[0], +a[1] + 1);
    return { ok: true, json: async () => ({ result: r }) };
  }
  if (url.includes('api.telegram.org')) { tg.push(JSON.parse(opts.body)); return { ok: true, json: async () => ({ ok: true }) }; }
  throw new Error('unexpected fetch ' + url);
};

const h = (n) => require('../api/' + n);
const call = async (fn, { method = 'POST', body, ip = '1.1.1.1', cookie, origin = 'https://site.test' } = {}) => {
  const headers = { host: 'site.test', 'x-real-ip': ip };
  if (origin) headers.origin = origin; if (cookie) headers.cookie = cookie;
  const res = { headers: {}, setHeader(k, v) { this.headers[k] = v; }, end(b) { this.body = b; } };
  await fn({ method, headers, body }, res);
  return { status: res.statusCode, json: JSON.parse(res.body), headers: res.headers };
};

let pass = 0, fail = 0;
const t = (name, ok) => { ok ? pass++ : fail++; console.log((ok ? 'PASS  ' : 'FAIL  ') + name); };

(async () => {
  const good = { name: 'Asha', phone: '+91 98765 43210', pkg: 'Basic shop website', details: 'Saree shop' };

  // login
  let r = await call(h('admin/login'), { body: { password: 'wrong' }, ip: '9.9.9.9' });
  t('wrong password is rejected (401)', r.status === 401);
  r = await call(h('admin/login'), { body: { password: 'correct horse battery' } });
  const ck = r.headers['Set-Cookie'] || '';
  t('right password logs in', r.status === 200);
  t('cookie is HttpOnly, Secure, SameSite=Strict, limited path', /HttpOnly/.test(ck) && /Secure/.test(ck) && /SameSite=Strict/.test(ck) && /Path=\/api\/admin/.test(ck));
  const cookie = ck.split(';')[0];
  r = await call(h('admin/login'), { body: { password: 'correct horse battery' }, origin: 'https://evil.test' });
  t('login from another website is blocked (403)', r.status === 403);
  for (let i = 0; i < 6; i++) r = await call(h('admin/login'), { body: { password: 'x' }, ip: '8.8.8.8' });
  t('brute force is stopped after the 5th wrong try (429)', r.status === 429);

  // admin access control
  r = await call(h('admin/settings'), { method: 'GET' });
  t('settings without login are refused (401)', r.status === 401);
  r = await call(h('admin/bookings'), { method: 'GET', cookie: 'webly_admin=' + cookie.split('=')[1].replace(/.$/, 'x') });
  t('tampered cookie is refused (401)', r.status === 401);
  r = await call(h('admin/settings'), { method: 'GET', cookie });
  t('settings with login work', r.status === 200);
  r = await call(h('admin/settings'), { cookie, body: { whatsapp: '919876543210' }, origin: 'https://evil.test' });
  t('changing settings from another website is blocked (403)', r.status === 403);

  // settings validation
  for (const [k, v] of [['whatsapp', 'abc'], ['telegram', 'ab'], ['instagram', '<script>alert(1)</script>'], ['email', 'not-an-email'], ['chatId', '12ab']]) {
    r = await call(h('admin/settings'), { cookie, body: { [k]: v } });
    t('invalid ' + k + ' is rejected (400)', r.status === 400);
  }
  r = await call(h('admin/settings'), { cookie, body: { whatsapp: '+91 98765 43210', telegram: '@rahul_dev', instagram: 'webly.dev', email: 'a@b.co', phone: '919876543210', phoneDisplay: '+91 98765 43210', chatId: '55555', evil: 'x' } });
  t('valid settings are saved and cleaned', r.status === 200 && r.json.whatsapp === '919876543210' && r.json.telegram === 'rahul_dev' && !('evil' in r.json));
  r = await call(h('config'), { method: 'GET' });
  t('public config shows contact details', r.json.whatsapp === '919876543210' && r.json.instagram === 'webly.dev');
  t('public config never exposes the Telegram chat id or secrets', !('chatId' in r.json) && !JSON.stringify(r.json).includes('abc'));

  // bookings
  r = await call(h('booking'), { body: good, origin: 'https://evil.test' });
  t('booking from another website is blocked (403)', r.status === 403);
  r = await call(h('booking'), { body: Object.assign({ hp: 'bot' }, good), ip: '2.2.2.2' });
  t('bot (honeypot) is silently ignored', r.status === 200 && tg.length === 0);
  r = await call(h('booking'), { body: Object.assign({}, good, { phone: 'abc' }), ip: '3.3.3.3' });
  t('bad phone number is rejected (400)', r.status === 400);
  r = await call(h('booking'), { body: Object.assign({}, good, { pkg: 'Free'}), ip: '3.3.3.3' });
  t('unknown package is rejected (400)', r.status === 400);
  r = await call(h('booking'), { body: Object.assign({}, good, { details: 'x'.repeat(1001) }), ip: '3.3.3.3' });
  t('oversized details are rejected (400)', r.status === 400);
  r = await call(h('booking'), { body: Object.assign({}, good, { name: '<img src=x onerror=alert(1)>' }), ip: '4.4.4.4' });
  t('valid booking is accepted and sent to Telegram (chat id from admin settings)', r.status === 200 && r.json.notified === true && tg.length === 1 && tg[0].chat_id === '55555' && !('parse_mode' in tg[0]));
  r = await call(h('admin/bookings'), { method: 'GET', cookie });
  t('admin can see the booking; text is stored as plain text', r.status === 200 && r.json.bookings.length === 1 && r.json.bookings[0].phone === good.phone);
  for (let i = 0; i < 6; i++) r = await call(h('booking'), { body: good, ip: '5.5.5.5' });
  t('spam from one visitor is stopped after 5 per 10 minutes (429)', r.status === 429);
  r = await call(h('booking'), { method: 'GET' });
  t('wrong HTTP method is refused (405)', r.status === 405);

  // telegram test + logout
  r = await call(h('admin/test'), { cookie });
  t('admin can send a Telegram test message', r.status === 200);
  r = await call(h('admin/test'), {});
  t('test message needs login (401)', r.status === 401);
  await call(h('admin/logout'), { cookie });
  r = await call(h('admin/settings'), { method: 'GET', cookie });
  t('after logout the old cookie stops working (401)', r.status === 401);

  console.log('\n' + pass + ' passed, ' + fail + ' failed');
  process.exit(fail ? 1 : 0);
})();
