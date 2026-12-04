'use strict';
const u = require('../lib/util');
// Checks one code typed by a customer. Never lists the codes.
module.exports = async (req, res) => {
  if (req.method !== 'POST') return u.send(res, 405, { error: 'Method not allowed' });
  if (!u.sameOrigin(req)) return u.send(res, 403, { error: 'Forbidden' });
  const b = u.readBody(req);
  if (!b || typeof b.code !== 'string') return u.send(res, 400, { error: 'Invalid request.' });
  if (!(await u.rateLimit('rl:coupon:' + u.ipOf(req), 15, 600))) return u.send(res, 429, { error: 'Too many tries. Please wait a few minutes.' });
  const code = b.code.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 20);
  const today = new Date(Date.now() + 5.5 * 3600 * 1000).toISOString().slice(0, 10); // India date
  try {
    const c = (await u.getCoupons()).find((x) => x.code === code && (!x.expires || x.expires >= today));
    if (!c) return u.send(res, 404, { error: 'This code is not valid.' });
    u.send(res, 200, { ok: true, code: c.code, type: c.type, value: c.value });
  } catch (e) { u.send(res, 503, { error: 'Please try again in a moment.' }); }
};
