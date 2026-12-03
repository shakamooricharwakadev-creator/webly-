'use strict';
const u = require('../../lib/util');
module.exports = async (req, res) => {
  if (!(await u.adminGuard(req, res, 'GET'))) return;
  try {
    const rows = await u.redis(['LRANGE', u.BOOKINGS_KEY, 0, 99]);
    u.send(res, 200, { bookings: (rows || []).map((r) => { try { return JSON.parse(r); } catch (e) { return null; } }).filter(Boolean) });
  } catch (e) { u.send(res, 503, { error: 'Database not reachable.' }); }
};
