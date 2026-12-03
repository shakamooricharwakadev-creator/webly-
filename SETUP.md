# WEBLY BACKEND - SETUP (about 30 minutes, all free)

You need: a Telegram account, a GitHub account, a Vercel account (sign up with GitHub).

## FOLDER MAP (what is where)
public/index.html ........ the website page (words, packages, form)
public/style.css ......... colors and look
public/script.js ......... website buttons (booking, WhatsApp, Telegram, email)
public/admin/ ............ your private admin panel (opens at yoursite.com/admin)
api/booking.js ........... receives bookings, sends them to your Telegram
api/config.js ............ gives the website your contact details
api/admin/*.js ........... login, save settings, bookings list, Telegram test
lib/util.js .............. shared security code (login, limits, checks)
vercel.json .............. security headers
test/run.js .............. automatic security tests

You do NOT type your phone number or username in any file.
You set them in the admin panel (Step 8).

## STEP 1 - Create the Telegram bot
1. Telegram > search BotFather (blue tick) > send:  /newbot
2. Give a name (Webly Bookings) and a username ending in bot.
3. Copy the TOKEN it gives you. Keep it secret.

## STEP 2 - Get your chat id
1. Open your new bot, press Start, send "hi".
2. Search @userinfobot > Start. It shows "Id: 123456789". Copy that number.

## STEP 3 - Put the project on GitHub
1. github.com > New repository > name it webly-website > Private.
2. Upload ALL files and folders from this zip (drag and drop).
   Do NOT upload any file that has real passwords. (.env.example is safe.)

## STEP 4 - Import into Vercel
1. vercel.com > Add New > Project > pick webly-website > Deploy.
   (Leave all build settings as they are.)

## STEP 5 - Add the database (free)
1. In your Vercel project: Storage tab > Create / Connect > Upstash Redis (free plan).
2. Connect it to the project. Vercel adds the database keys automatically.

## STEP 6 - Add your secrets
Vercel project > Settings > Environment Variables. Add these 4:
- TELEGRAM_BOT_TOKEN   the token from Step 1
- TELEGRAM_CHAT_ID     the number from Step 2
- ADMIN_PASSWORD       a long passphrase, 12+ characters, used only here
- SESSION_SECRET       32+ random characters. Make one at: https://www.random.org/strings/
                       or run:  openssl rand -hex 32

## STEP 7 - Redeploy
Vercel > Deployments > the latest one > ... > Redeploy.
(Needed so the new secrets are picked up.)

## STEP 8 - Set your details in the admin panel
1. Open  https://YOUR-SITE.vercel.app/admin
2. Log in with ADMIN_PASSWORD.
3. Fill WhatsApp, Phone, Telegram username, Instagram, Email, Chat ID. Press Save.
4. Press "Send test Telegram message". It should arrive on your phone.
5. Open the main site. Footer links and buttons now use your details.
   (Changes show on the site within about 1 minute.)

## STEP 9 - Try a booking
On the main site fill the form and press "Send booking".
It arrives on Telegram automatically and also appears in the admin panel.

## RUN THE SECURITY TESTS (optional, needs Node 20)
npm test

## IF SOMETHING GOES WRONG
- Admin says "not configured securely": ADMIN_PASSWORD is under 12 characters or
  SESSION_SECRET is under 32. Fix it in Vercel and redeploy.
- Bookings fail: Upstash database not connected (Step 5).
- No Telegram message: wrong token or chat id, or you never pressed Start on your bot.
- Changed the bot token? Update it in Vercel and redeploy. It is not stored in the admin panel on purpose.
