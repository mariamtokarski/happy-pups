# Happy Pups app: lowest-cost setup plan

## The idea: one web app that installs like a phone app (PWA)
Build a single website. Clients open it on their phone and tap **Share → Add to Home Screen** (iPhone) or **Install app** (Android). After that it has an icon, opens full-screen and can send push notifications. You don't need to pay for the App Store or Google Play, wait for app review, or build two separate apps. You can still put it in the stores later.

## Stack and monthly cost (about 8 client households)

| Need | Service | Cost |
|---|---|---|
| Hosting for the app | Cloudflare Pages, Netlify or Vercel (free plan) | $0 |
| Database, file storage (dog photos, incident photos), live updates | Supabase free plan (Postgres + Storage + Realtime + Edge Functions) | $0 (free projects pause after a week with no use; Pro is $25/mo if that's a problem) |
| OTP text to the owner's phone ending in the last four digits | Twilio Verify, called from a Supabase Edge Function | about $0.05 per sign-in, so roughly $1–3/mo |
| AI booking chatbot | Claude API, Claude Haiku 5.5 ($0.10 / $0.50 per 1M tokens) | under $0.25/mo at this volume (Opus 5.5, the strongest model, is about $3/mo) |
| Your availability for instant quotes | Google Calendar API reading your calendar (free) | $0 |
| Booking receipt by email | Resend free plan (or Supabase built-in email) | $0 |
| "Add to calendar" for iPhone, Android and Gmail | A standard .ics file plus a Google Calendar link | $0 |
| Notifications when there's an outing or incident | Web Push (works on iPhone iOS 16.4+ once the app is on the home screen, and on Android) | $0, or SMS through Twilio at about $0.01 each |
| Payment | Link to Venmo @mariam-emili | $0 |
| Custom domain (for example happypups.app) | Cloudflare or Namecheap | about $12/year |

**Total: about $2–5 a month plus about $12 a year for the domain.**

## How the parts connect
1. **Sign-in:** the client taps their dog and picks a masked number. The Edge Function looks up the full number on the server (it is never in the browser) and sends a code through Twilio Verify. After the code checks out, the client gets a sign-in session tied to their household.
2. **AI booking assistant:** a Supabase Edge Function runs Claude with tools: `check_availability` (Google Calendar), `quote` (your rate card plus the client's own rates, holiday and Saturday add-ons) and `create_request`. Claude gives a quote immediately. The request stays *pending* until **you** approve it, which takes one tap from a text or push notification. Then the client confirms, and the receipt and .ics file go out.
3. **Live care log:** you post outings and incidents (with photos) from a sitter-only admin page. Clients see them update live through Supabase Realtime. The same log becomes the end-of-visit summary.
4. **Notifications:** each owner chooses which kinds of updates they get (outings, incidents) and how (push or text).

## Build order
1. ✅ Current Clients page and OTP flow (demo mode, works today)
2. Add dog photos and the real last-four digits (`clients.js`, `images/dogs/`)
3. Supabase project, client table and Twilio Verify functions, then turn off demo mode
4. Home page (photo reel, services and rates, Current Client and Proposal buttons)
5. Proposal questionnaire for new clients
6. AI booking assistant, availability check, receipt and calendar file
7. Sitter admin page, live care log and notifications

Prices are approximate. Check them on each provider's pricing page before you sign up.
