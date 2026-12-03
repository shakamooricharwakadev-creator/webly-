'use strict';
const u = require('../lib/util');
// Public contact details for the website. Never returns secrets or the Telegram chat id.
module.exports = async (req, res) => {
  if (req.method !== 'GET') return u.send(res, 405, { error: 'Method not allowed' });
  try {
    const s = await u.getSettings();
    const pub = {};
    ['whatsapp', 'telegram', 'instagram', 'email', 'phone', 'phoneDisplay'].forEach((k) => { if (s[k]) pub[k] = s[k]; });
    u.send(res, 200, pub, { 'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=300' });
  } catch (e) { u.send(res, 200, {}); }
};
