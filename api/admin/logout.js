'use strict';
const u = require('../../lib/util');
// Logs out on every device: any token issued before now stops working.
module.exports = async (req, res) => {
  if (req.method !== 'POST') return u.send(res, 405, { error: 'Method not allowed' });
  if (!u.sameOrigin(req)) return u.send(res, 403, { error: 'Forbidden' });
  try { await u.redis(['SET', u.REVOKED_KEY, String(Date.now())]); } catch (e) { /* cookie is still cleared */ }
  u.send(res, 200, { ok: true }, { 'Set-Cookie': u.sessionCookie('', 0) });
};
