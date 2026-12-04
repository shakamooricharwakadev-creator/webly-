'use strict';
const crypto = require('crypto');

const SETTINGS_KEY = 'webly:settings';
const BOOKINGS_KEY = 'webly:bookings';
const REVOKED_KEY = 'webly:revoked_before';
const COOKIE = 'webly_admin';
const SESSION_SECONDS = 8 * 3600;

/* ---------- Redis (Upstash REST, no packages needed) ---------- */
async function redis(cmd) {
  const url = process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN;
  if (!url || !token) throw new Error('redis not configured');
  const r = await fetch(url, {
    method: 'POST',
    headers: { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' },
    body: JSON.stringify(cmd),
  });
  if (!r.ok) throw new Error('redis error ' + r.status);
  return (await r.json()).result;
}

/* ---------- small helpers ---------- */
const sha = (s) => crypto.createHash('sha256').update(String(s)).digest();
const safeEqual = (a, b) => crypto.timingSafeEqual(sha(a), sha(b));

function ipOf(req) {
  const raw = req.headers['x-real-ip'] || String(req.headers['x-forwarded-for'] || '').split(',')[0].trim() || 'unknown';
  return crypto.createHash('sha256').update(raw).digest('hex').slice(0, 16); // never store raw IPs
}

function send(res, status, obj, extra) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  if (extra) for (const k of Object.keys(extra)) res.setHeader(k, extra[k]);
  res.end(JSON.stringify(obj));
}

function readBody(req) {
  let b = req.body;
  if (typeof b === 'string') { try { b = JSON.parse(b); } catch (e) { return null; } }
  return b && typeof b === 'object' && !Array.isArray(b) ? b : null;
}

// Blocks other websites from making a visitor's browser call our API.
function sameOrigin(req) {
  const o = req.headers.origin;
  if (!o || !req.headers.host) return false;
  try { return new URL(o).host === req.headers.host; } catch (e) { return false; }
}

// Fixed window limiter. Fails closed: if Redis is down, the request is refused.
async function rateLimit(key, max, windowSec) {
  try {
    await redis(['SET', key, '0', 'EX', windowSec, 'NX']);
    const n = await redis(['INCR', key]);
    return n <= max;
  } catch (e) { return false; }
}

/* ---------- admin sessions: signed token in an HttpOnly cookie ---------- */
function secret() {
  const s = process.env.SESSION_SECRET;
  return s && s.length >= 32 ? s : null;
}
function configuredSecurely() {
  const p = process.env.ADMIN_PASSWORD;
  return !!(p && p.length >= 12 && secret());
}
function makeToken() {
  const now = Date.now();
  const p = Buffer.from(JSON.stringify({ iat: now, exp: now + SESSION_SECONDS * 1000 })).toString('base64url');
  const sig = crypto.createHmac('sha256', secret()).update(p).digest('base64url');
  return p + '.' + sig;
}
function readToken(t) {
  const s = secret();
  if (!s || typeof t !== 'string' || t.length > 400) return null;
  const parts = t.split('.');
  if (parts.length !== 2) return null;
  const want = Buffer.from(crypto.createHmac('sha256', s).update(parts[0]).digest('base64url'));
  const got = Buffer.from(parts[1]);
  if (want.length !== got.length || !crypto.timingSafeEqual(want, got)) return null;
  try {
    const p = JSON.parse(Buffer.from(parts[0], 'base64url').toString());
    return p.exp > Date.now() ? p : null;
  } catch (e) { return null; }
}
function cookieOf(req, name) {
  const hit = String(req.headers.cookie || '').split(';').map((s) => s.trim()).find((s) => s.startsWith(name + '='));
  return hit ? hit.slice(name.length + 1) : '';
}
async function isAdmin(req) {
  const p = readToken(cookieOf(req, COOKIE));
  if (!p) return false;
  try {
    const revoked = parseInt((await redis(['GET', REVOKED_KEY])) || '0', 10);
    return p.iat > revoked;
  } catch (e) { return false; }
}
function sessionCookie(token, maxAge) {
  return COOKIE + '=' + token + '; HttpOnly; Secure; SameSite=Strict; Path=/api/admin; Max-Age=' + maxAge;
}

// Common checks for every admin endpoint. Returns true when the request may continue.
async function adminGuard(req, res, method) {
  if (req.method !== method) { send(res, 405, { error: 'Method not allowed' }); return false; }
  if (!configuredSecurely()) { send(res, 500, { error: 'Server is not configured securely. See SETUP.md.' }); return false; }
  if (method !== 'GET' && !sameOrigin(req)) { send(res, 403, { error: 'Forbidden' }); return false; }
  if (!(await isAdmin(req))) { send(res, 401, { error: 'Please log in.' }); return false; }
  return true;
}

/* ---------- settings (what the admin panel edits) ---------- */
const RULES = {
  whatsapp: /^\d{8,15}$/,
  phone: /^\d{8,15}$/,
  phoneDisplay: /^[\d +()-]{3,24}$/,
  telegram: /^[A-Za-z][A-Za-z0-9_]{4,31}$/,
  instagram: /^[A-Za-z0-9._]{1,30}$/,
  email: /^[^\s@<>"']{1,64}@[^\s@<>"']{1,200}\.[A-Za-z]{2,}$/,
  chatId: /^-?\d{5,20}$/,
};
function cleanSettings(input) {
  const out = {};
  for (const k of Object.keys(RULES)) {
    if (!(k in input)) continue;
    let v = input[k];
    if (typeof v !== 'string') return { error: k + ' must be text' };
    v = v.trim();
    if (k === 'whatsapp' || k === 'phone') v = v.replace(/[\s+()-]/g, '');
    if (k === 'telegram' || k === 'instagram') v = v.replace(/^@/, '');
    if (v && !RULES[k].test(v)) return { error: 'Invalid value for ' + k };
    out[k] = v;
  }
  return { clean: out };
}
async function getSettings() {
  const raw = await redis(['GET', SETTINGS_KEY]);
  try { return raw ? JSON.parse(raw) : {}; } catch (e) { return {}; }
}
async function saveSettings(obj) {
  await redis(['SET', SETTINGS_KEY, JSON.stringify(obj)]);
}


/* ---------- prices (edited from the admin panel) ---------- */
const PRICES_KEY = 'webly:prices';
const DEFAULT_PRICES = {
  discount: 10,
  packages: [
    { id: 'basic', market: 25000 },
    { id: 'medium', market: 55000 },
    { id: 'powerful', market: 130000 },
    { id: 'wedding', market: 12000 }, { id: 'birthday', market: 5000 }, { id: 'school', market: 45000 }, { id: 'college', market: 85000 },
  ],
  addons: [
    { id: 'pay', market: 6000 }, { id: 'alerts', market: 2500 }, { id: 'qr', market: 9000 },
    { id: 'stock', market: 10000 }, { id: 'domain', market: 4000 }, { id: 'logo', market: 3500 },
    { id: 'seo', market: 6000 }, { id: 'coupon', market: 4000 }, { id: 'invoice', market: 5000 },
    { id: 'delivery', market: 8000 }, { id: 'lang', market: 5000 }, { id: 'pwa', market: 12000 },
    { id: 'reviews', market: 7000 }, { id: 'accounts', market: 15000 },
    { id: 'care', market: 1500 },
  ],
};
function cleanPrices(input) {
  const num = (v, min, max) => { const n = Number(v); return Number.isFinite(n) && n >= min && n <= max ? Math.round(n) : null; };
  const out = { discount: num(input.discount, 0, 90), packages: [], addons: [] };
  if (out.discount === null) return { error: 'Discount must be between 0 and 90.' };
  for (const [key, list] of [['packages', DEFAULT_PRICES.packages], ['addons', DEFAULT_PRICES.addons]]) {
    const given = Array.isArray(input[key]) ? input[key] : [];
    for (const d of list) {
      const g = given.find((x) => x && x.id === d.id);
      if (!g) { out[key].push({ id: d.id, market: d.market }); continue; }
      const m = num(g.market, 0, 10000000);
      if (m === null) return { error: 'Invalid price for ' + d.id };
      out[key].push({ id: d.id, market: m });
    }
  }
  return { clean: out };
}
async function getPrices() {
  const raw = await redis(['GET', PRICES_KEY]);
  try { return raw ? JSON.parse(raw) : DEFAULT_PRICES; } catch (e) { return DEFAULT_PRICES; }
}
async function savePrices(obj) { await redis(['SET', PRICES_KEY, JSON.stringify(obj)]); }


/* ---------- coupon codes (managed in the admin panel) ---------- */
const COUPONS_KEY = 'webly:coupons';
function cleanCoupons(list) {
  if (!Array.isArray(list) || list.length > 50) return { error: 'Too many coupons (max 50).' };
  const seen = {}, out = [];
  for (const c of list) {
    const code = String((c && c.code) || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
    if (code.length < 3 || code.length > 20) return { error: 'Codes need 3 to 20 letters or numbers.' };
    if (seen[code]) return { error: 'Duplicate code: ' + code };
    seen[code] = 1;
    const type = c.type === 'flat' ? 'flat' : 'percent';
    const value = Math.round(Number(c.value));
    if (!Number.isFinite(value) || value < 1 || value > (type === 'percent' ? 90 : 100000)) return { error: 'Invalid value for ' + code };
    const expires = String(c.expires || '');
    if (expires && !/^\d{4}-\d{2}-\d{2}$/.test(expires)) return { error: 'Use YYYY-MM-DD for the date of ' + code };
    out.push({ code, type, value, expires });
  }
  return { clean: out };
}
async function getCoupons() {
  const raw = await redis(['GET', COUPONS_KEY]);
  try { const a = raw ? JSON.parse(raw) : []; return Array.isArray(a) ? a : []; } catch (e) { return []; }
}
async function saveCoupons(list) { await redis(['SET', COUPONS_KEY, JSON.stringify(list)]); }

/* ---------- Telegram ---------- */
async function sendTelegram(text, chatId) {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chat = chatId || process.env.TELEGRAM_CHAT_ID;
  if (!token || !chat) return false;
  try {
    const r = await fetch('https://api.telegram.org/bot' + token + '/sendMessage', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      // No parse_mode on purpose: customer text is shown as plain text only.
      body: JSON.stringify({ chat_id: chat, text: String(text).slice(0, 3500), disable_web_page_preview: true }),
    });
    return r.ok;
  } catch (e) { return false; }
}

module.exports = {
  SETTINGS_KEY, BOOKINGS_KEY, REVOKED_KEY, SESSION_SECONDS,
  redis, safeEqual, ipOf, send, readBody, sameOrigin, rateLimit,
  configuredSecurely, makeToken, readToken, sessionCookie, adminGuard, isAdmin, cookieOf,
  cleanSettings, getSettings, saveSettings, sendTelegram,
  DEFAULT_PRICES, cleanPrices, getPrices, savePrices,
  cleanCoupons, getCoupons, saveCoupons,
};

