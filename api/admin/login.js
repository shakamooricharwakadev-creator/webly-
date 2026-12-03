'use strict';
 const u = require('../../lib/util');
module.exports = async (req, res) => {
  if (req.method !== 'POST') return u.send(res, 405, { error: 'Method not allowed' });
  if (!u.sameOrigin(req)) return u.send(res, 403, { error: 'Forbidden' });
  if (!u.configuredSecurely()) return u.send(res, 500, { error: 'Server is not configured securely. See SETUP.md.' });
 
  const b = u.readBody(req);
  const pw = b && typeof b.password === 'string' ? b.password.slice(0, 200) : '';
  if (!u.safeEqual(pw, process.env.ADMIN_PASSWORD)) return u.send(res, 401, { error: 'Wrong password.' });
  u.send(res, 200, { ok: true }, { 'Set-Cookie': u.sessionCookie(u.makeToken(), u.SESSION_SECONDS) });
};
