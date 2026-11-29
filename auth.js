// OTP adapter. The page only calls sendOtp() and verifyOtp().
//
// DEMO MODE (today): codes are generated in the browser and shown on screen so
// the flow can be tried without an SMS account. This is NOT secure.
//
// PRODUCTION: set DEMO = false and point these at two Supabase Edge Functions
// that call Twilio Verify (the phone number is looked up server-side by
// ownerId, so it never reaches the browser):
//   POST /functions/v1/otp-send   { ownerId }        -> { ok }
//   POST /functions/v1/otp-verify { ownerId, code }  -> { ok, session }

window.HP_AUTH = (function () {
  const DEMO = true;
  const API_BASE = "https://YOUR-PROJECT.supabase.co/functions/v1";
  const pending = new Map(); // demo only: ownerId -> code

  async function post(path, body) {
    const res = await fetch(API_BASE + path, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    if (!res.ok) throw new Error("Request failed");
    return res.json();
  }

  async function sendOtp(ownerId) {
    if (!DEMO) return post("/otp-send", { ownerId });
    const code = String(Math.floor(100000 + Math.random() * 900000));
    pending.set(ownerId, code);
    await new Promise((r) => setTimeout(r, 500));
    return { ok: true, demoCode: code };
  }

  async function verifyOtp(ownerId, code) {
    if (!DEMO) return post("/otp-verify", { ownerId, code });
    await new Promise((r) => setTimeout(r, 400));
    const ok = pending.get(ownerId) === code;
    if (ok) pending.delete(ownerId);
    return { ok };
  }

  return { DEMO, sendOtp, verifyOtp };
})();
