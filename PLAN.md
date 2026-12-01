# Happy Pups: plan to go live on Firebase

Everything runs on **one Firebase project, `happy-pups-app`**: the website, sign-in, the database, photo storage and the server code. Firebase runs on Google Cloud. It is billed separately from Google AI Ultra.

**Expected total: about $1–8 per month, plus about $10–15 per year for an optional domain.**

| Step | What you get | Firebase plan | Monthly cost |
|---|---|---|---|
| 1. Make the website live | A public web address that works on any phone | Spark (free, no card) | $0 |
| 2. Add OTP sign-in | Real codes texted to owners | Blaze (pay as you go) | about $0.10–1 |
| 3. AI booking assistant | Instant quotes, booking requests you approve in Telegram, an iPhone calendar | Blaze | about $0–6 |
| 4. Live service reports | Owners follow each stay live on their phones | Blaze | $0 |

Prices are approximate. Check Firebase's pricing page before switching to Blaze, and set a **budget alert** (for example $10/month) in Google Cloud billing.

---

## Step 1: Make the website live ($0)

- **Firebase Hosting** on the free Spark plan, at `happypupsmarin.web.app`. It includes a secure (https) connection.
- Deploy with `npx firebase deploy --only hosting`.
- **Domain (optional):** for example `happypupsmarin.com`, connected in Firebase Hosting. (`happypups.com` is taken.)
- `sitter.html` stays out of the public site until it's locked behind your sign-in.

## Step 2: Add OTP sign-in (about $0.10–1/month)

- **Firebase Authentication, phone sign-in.** It costs about 1¢ per text in the US and requires Blaze.
- **Test privately first** with Kenya + Nairobi's two owners. Every other client stays in demo mode until that test passes.
- Real phone numbers live in Firestore and can be read only by server code. They are never in the public repo, and the website only ever shows the last 4 digits.
- "Remember this phone for 30 days" keeps texts to about 1–2 per owner per month.

## Step 3: AI booking assistant (about $0–6/month)

### How a booking flows
1. A client chats on the website. The assistant works out who they are (current or new client), checks availability and gives a quote right away.
2. **You watch every conversation live in Telegram.**
3. When the assistant creates a booking request, Telegram shows it with buttons: **Approve · Decline · Suggest another time**.
4. When you tap **Approve**, three things happen:
   - The booking is saved in Firestore.
   - Your iPhone calendar updates.
   - The owner gets a receipt and an add-to-calendar invite that works with iPhone, Android and Gmail.

### Availability rules
- **Boarding:** at most **2 dogs per night**. The assistant won't offer a night that's full.
- **Walks:** there is no fixed daily limit. The assistant offers times inside your working hours, leaves travel time between walks, and skips times that are already booked. You approve every booking, so nothing gets overbooked.
- Bookings and capacity rules live in **Firestore**, which is the source of truth.

### Your iPhone calendar
- You get a **private calendar link** that you subscribe to once on your iPhone (Settings → Calendar → Add Subscribed Calendar). It's free and needs no Google sign-in.
- It shows approved bookings, pending requests marked "PENDING", and nightly boarding counts such as "Boarding 1/2".
- It's view-only. You approve in Telegram.
- The iPhone refreshes it roughly every 15–60 minutes. Telegram is the real-time view.
- Events show pup names and services only, never phone numbers or addresses.

### Telegram
- A free Telegram bot. You create it in Telegram with @BotFather.
- The bot's secret key is stored as a **Firebase secret**. Paste it in yourself. Never put it in chat or in git.
- Bot chats aren't end-to-end encrypted, so phone numbers are never sent to Telegram. The site gets a short privacy note.

### AI model
- **Gemini API**, called from a Firebase Function. Google AI Ultra probably doesn't cover API usage, so check for Google Cloud credits.
- Use the paid tier, so client chats aren't used for training.
- A typical booking chat costs well under a penny.

### Pricing
- There is **one master rate card**. Each household can have a discount that carries over when master rates change.
- Each booking saves the price it was quoted.
- Prices are applied in this order: master price → household discount → extra pup → holiday/Saturday add-ons.

## Step 4: Live service reports ($0)

- This is already built in demo mode: the sitter log plus a private link for each stay.
- Going live moves stays and updates into **Firestore**, whose live updates push each excursion and incident to the owner instantly.
- Excursion photos go into **Firebase Storage** (5 GB free).
- **Sharing:** "Text service report to owner" sends the link from your own phone, at no cost.
- The sitter log is locked so only you can sign in.

---

## Still to decide
1. Does a two-dog household fill both boarding spots?
2. Does house sitting block boarding on the same night? Does daycare count toward the 2 dogs?
3. Your walk working hours, and the travel time to leave between walks (about 15–20 min?).
4. Telegram: do you only want to watch, or also reply to clients from Telegram?
5. Should pending requests show on the calendar, or only approved bookings?
6. Discount details: percent or dollars, which services, stacking, expiry, and whether owners see them.
7. The price for grooming.
8. A domain name.

## Order and privacy
1. Steps 1 and 4 need no client phone numbers, so they can go first.
2. Step 2 is tested privately on Kenya + Nairobi.
3. Step 3 comes after Step 2, so the assistant knows which client it's talking to.

The repo can stay public. Secrets, keys and full phone numbers live only in Firebase secrets and Firestore, never in git.
