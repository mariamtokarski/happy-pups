# Happy Pups

Website and web app for Happy Pups: walking, sitting, boarding and grooming in Mill Valley, Tiburon and Sausalito, CA.

A Tokarski Technology LLC company.

## Pages (one scrolling page)
- **Home**: tap your pup to sign in with a one-time code (demo mode for now)
- **Services + Rates**
- **Reviews**
- **About me**

## Run locally
```bash
python3 -m http.server 8742
```
Then open http://localhost:8742

## Files
- `index.html`: the site
- `clients.js`: client roster, photos and rates
- `reviews.js`: client reviews
- `auth.js`: sign-in code adapter (demo now; Twilio Verify via Supabase later)
- `chat.js`: chat assistant (routing only for now)
- `PLAN.md`: hosting and cost plan
