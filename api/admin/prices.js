'use strict';
const u = require('../../lib/util');
module.exports = async (req, res) => {
  if (req.method === 'GET') {
    if (!(await u.adminGuard(req, res, 'GET'))) return;
    try { return u.send(res, 200, await u.getPrices()); } catch (e) { return u.send(res, 503, { error: 'Database not reachable.' }); }
  }
  if (!(await u.adminGuard(req, res, 'POST'))) return;
  const b = u.readBody(req);
  if (!b) return u.send(res, 400, { error: 'Invalid request.' });
  const r = u.cleanPrices(b);
  if (r.error) return u.send(res, 400, { error: r.error });
  try { await u.savePrices(r.clean); u.send(res, 200, r.clean); }
  catch (e) { u.send(res, 503, { error: 'Database not reachable.' }); }
};

