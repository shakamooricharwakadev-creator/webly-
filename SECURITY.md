# SECURITY NOTES

## What protects this site
- Admin password check uses a constant-time comparison. Password lives only in Vercel's
  encrypted environment variables, never in the code or the database.
- Login: 5 tries per 15 minutes per visitor. Sessions last 8 hours.
- Session cookie is HttpOnly (scripts cannot read it), Secure (HTTPS only),
  SameSite=Strict, limited to /api/admin. It is signed, so it cannot be forged.
- Logout ends the session on every device.
- Every admin action needs a valid session. Changing anything also requires the request
  to come from your own site (blocks cross-site request forgery).
- Customers can never read bookings or settings. The public config shows only contact
  details, never the chat id or any secret.
- Booking form: hidden bot trap, 5 bookings per 10 minutes per visitor, 300 per day total,
  strict checks on every field, size limits, control characters removed.
- Telegram messages are sent as plain text, so customer text cannot inject formatting or links.
- Admin page draws customer text with textContent, never innerHTML, so no script injection.
- Settings accept only exact formats (digits, usernames, email). Unknown fields are dropped.
- Visitor IPs are hashed before use and never stored in plain form.
- Secure headers on every page: strict Content-Security-Policy (only your own scripts run),
  HSTS, no framing (clickjacking), no MIME sniffing, strict referrer policy.
- Rate limiter fails closed: if the database is down, requests are refused, not allowed.
- The bot token is only an environment variable. It is not in the admin panel on purpose,
  so a stolen admin session cannot reveal it.
- No third-party packages, so no supply-chain risk.

## What was tested (npm test, 29 checks, all pass)
Wrong/right password, brute force lock, cookie flags, forged cookie, cross-site requests,
logged-out access, logout revocation, invalid settings, script injection attempts,
bot trap, bad input, oversize input, spam limits, wrong HTTP methods,
and that secrets never appear in public responses.

## Honest limits - read this
- This was tested with automatic tests and a code review, NOT a professional penetration test.
  Before handling real customer money or large amounts of data, get one.
- Payments are NOT in this version. Add Razorpay next, with server-side payment
  verification. Never put payment keys in public/ files.
- One admin password, no two-step verification. Use a long unique passphrase.
- Sessions are stateless: a stolen cookie works until it expires (8h) or you log out.
- Bookings are kept in the database (latest 200). They contain customers' names and
  phone numbers, so keep your Vercel and GitHub accounts protected with two-step verification.
- Turn on Vercel's Firewall / Attack Challenge Mode if you see attacks.
- If your bot token ever leaks: BotFather > /revoke, update Vercel, redeploy.
- If your admin password leaks: change ADMIN_PASSWORD AND SESSION_SECRET, redeploy.
