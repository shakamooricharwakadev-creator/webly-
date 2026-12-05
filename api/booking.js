'use strict';
const u = require('../lib/util');
const PACKAGES = ["Clothing shop", "Kirana shop", "Printing and designing shop", "Dry cleaning shop", "Other shop", "Wedding invitation website", "Birthday invitation page", "School website", "College website"];
const strip = (s) => String(s).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '').trim(); // remove control chars

module.exports = async (req, res) => {
  if (req.method !== 'POST') return u.send(res, 405, { error: 'Method not allowed' });
  if (!u.sameOrigin(req)) return u.send(res, 403, { error: 'Forbidden' });
  const b = u.readBody(req);
  if (!b || JSON.stringify(b).length > 5000) return u.send(res, 400, { error: 'Invalid request.' });

  // Hidden field only bots fill in: pretend success, do nothing.
  if (typeof b.hp === 'string' && b.hp.length) return u.send(res, 200, { ok: true });

  const ip = u.ipOf(req);
  if (!(await u.rateLimit('rl:book:' + ip, 5, 600)) || !(await u.rateLimit('rl:book:day', 300, 86400))) {
    return u.send(res, 429, { error: 'Too many requests. Please try again later.' });
  }

  const name = strip(b.name || '');
  const phone = strip(b.phone || '');
  const pkg = String(b.pkg || '');
  const details = strip(b.details || '');
  if (name.length < 2 || name.length > 80) return u.send(res, 400, { error: 'Please enter your name.' });
  if (!/^[0-9+()\s-]{7,20}$/.test(phone)) return u.send(res, 400, { error: 'Please enter a valid mobile number.' });
  if (!PACKAGES.includes(pkg)) return u.send(res, 400, { error: 'Please choose your shop or website type.' });
  if (details.length > 1000) return u.send(res, 400, { error: 'Details are too long (max 1000 characters).' });

  const booking = { name, phone, pkg, details, at: new Date().toISOString() };
  try {
    await u.redis(['LPUSH', u.BOOKINGS_KEY, JSON.stringify(booking)]);
    await u.redis(['LTRIM', u.BOOKINGS_KEY, 0, 199]);
  } catch (e) { return u.send(res, 503, { error: 'Service unavailable. Please use WhatsApp or call us.' }); }

  let chatId = '';
  try { chatId = (await u.getSettings()).chatId || ''; } catch (e) { /* fall back to env */ }
  const sent = await u.sendTelegram(
    'New Webly booking\nName: ' + name + '\nMobile: ' + phone + '\nPackage: ' + pkg + '\nDetails: ' + (details || '-'), chatId);
  u.send(res, 200, { ok: true, notified: sent });
};
