'use strict';
const u = require('../../lib/util');
// Sends a test message so the owner can check the Telegram bot works.
module.exports = async (req, res) => {
  if (!(await u.adminGuard(req, res, 'POST'))) return;
  if (!(await u.rateLimit('rl:test', 10, 600))) return u.send(res, 429, { error: 'Too many tests. Wait a few minutes.' });
  let chatId = '';
  try { chatId = (await u.getSettings()).chatId || ''; } catch (e) { /* env fallback */ }
  const ok = await u.sendTelegram('Webly test message: your Telegram alerts work.', chatId);
  u.send(res, ok ? 200 : 502, ok ? { ok: true } : { error: 'Telegram did not accept the message. Check the bot token and chat id.' });
};
