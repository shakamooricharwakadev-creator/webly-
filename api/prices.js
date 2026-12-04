'use strict';
const u = require('../lib/util');
// Public prices for the Price details page. Read only. No secrets.
module.exports = async (req, res) => {
  if (req.method !== 'GET') return u.send(res, 405, { error: 'Method not allowed' });
  try {
    u.send(res, 200, await u.getPrices(), { 'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=300' });
  } catch (e) { u.send(res, 200, u.DEFAULT_PRICES); }
};
