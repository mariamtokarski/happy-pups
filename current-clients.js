(function () {
  const clients = window.HP_CLIENTS;
  const baseRates = window.HP_BASE_RATES;
  const auth = window.HP_AUTH;

  const $ = (id) => document.getElementById(id);
  const MAX_ATTEMPTS = 5;
  const RESEND_SECONDS = 30;

  let active = null;      // client being signed into
  let owner = null;       // owner chosen for the code
  let attempts = 0;
  let resendTimer = null;

  const pawSvg = '<svg><use href="#paw"/></svg>';
  const masked = (last4) => `(•••) •••-${last4}`;
  const dogNames = (c) => c.dogs.join(" + ");

  function photoMarkup(c) {
    // Shows the photo if it exists; falls back to a branded paw placeholder.
    const photos = Array.isArray(c.photo) ? c.photo : [c.photo];
    const imgs = photos
      .map((src, i) => {
        const pos = c.focus?.[i] || "center 35%";
        const half = photos.length > 1 ? ` class="half half-${i}"` : "";
        return `<img${half} src="${src}" alt="" loading="lazy" style="object-position:${pos}" onerror="this.remove()">`;
      })
      .join("");
    return `<div class="placeholder">${pawSvg}</div>${imgs}`;
  }

  // ---------- Roster ----------
  function renderRoster() {
    $("dogList").innerHTML = clients
      .map(
        (c) => `<li><button class="dog-card" data-id="${c.id}" aria-label="Sign in for ${dogNames(c)}">
          ${photoMarkup(c)}
          <div class="shade"></div>
          <div class="name">${dogNames(c)}<small>Sign in →</small></div>
        </button></li>`
      )
      .join("");
  }

  $("dogList").addEventListener("click", (e) => {
    const btn = e.target.closest(".dog-card");
    if (btn) openSheet(clients.find((c) => c.id === btn.dataset.id));
  });

  // ---------- OTP sheet ----------
  function openSheet(c) {
    active = c;
    owner = null;
    $("sheetTitle").textContent = dogNames(c);
    $("sheet").classList.add("open");

    if (c.owners.length === 1) {
      chooseOwner(c.owners[0]);
    } else {
      $("stepPick").hidden = false;
      $("stepCode").hidden = true;
      $("ownerOptions").innerHTML = c.owners
        .map(
          (o) => `<button class="owner-option" data-owner="${o.id}">
            <span>Text me at</span><span class="num">${masked(o.last4)}</span></button>`
        )
        .join("");
      $("ownerOptions").querySelector("button").focus();
    }
  }

  function closeSheet() {
    $("sheet").classList.remove("open");
    clearInterval(resendTimer);
    $("otp").value = "";
    $("otpMsg").textContent = "";
  }

  $("ownerOptions").addEventListener("click", (e) => {
    const btn = e.target.closest(".owner-option");
    if (btn) chooseOwner(active.owners.find((o) => o.id === btn.dataset.owner));
  });

  async function chooseOwner(o) {
    owner = o;
    attempts = 0;
    $("stepPick").hidden = true;
    $("stepCode").hidden = false;
    $("otherNumberBtn").hidden = active.owners.length < 2;
    $("otp").value = "";
    $("otp").disabled = false;
    $("otp").classList.remove("error");
    $("verifyBtn").disabled = true;
    $("otpMsg").textContent = "";
    $("codePrompt").textContent = `Sending a 6-digit code to ${masked(o.last4)}…`;
    await send();
  }

  async function send() {
    try {
      const res = await auth.sendOtp(owner.id);
      $("codePrompt").textContent = `We texted a 6-digit code to ${masked(owner.last4)}.`;
      const note = $("demoNote");
      note.hidden = !res.demoCode;
      if (res.demoCode) note.textContent = `Demo mode — no text is sent. Your code is ${res.demoCode}.`;
      $("otp").focus();
      startResendCountdown();
    } catch {
      $("otpMsg").textContent = "Couldn't send the code. Please try again.";
      $("resendBtn").disabled = false;
    }
  }

  function startResendCountdown() {
    let left = RESEND_SECONDS;
    const btn = $("resendBtn");
    btn.disabled = true;
    btn.textContent = `Resend code in ${left}s`;
    clearInterval(resendTimer);
    resendTimer = setInterval(() => {
      left -= 1;
      if (left <= 0) {
        clearInterval(resendTimer);
        btn.disabled = false;
        btn.textContent = "Resend code";
      } else {
        btn.textContent = `Resend code in ${left}s`;
      }
    }, 1000);
  }

  $("otp").addEventListener("input", (e) => {
    e.target.value = e.target.value.replace(/\D/g, "").slice(0, 6);
    e.target.classList.remove("error");
    $("verifyBtn").disabled = e.target.value.length !== 6;
    if (e.target.value.length === 6) verify(); // auto-submit (works with iOS/Android SMS autofill)
  });

  $("verifyBtn").addEventListener("click", verify);
  $("resendBtn").addEventListener("click", () => { attempts = 0; $("otp").disabled = false; send(); });
  $("otherNumberBtn").addEventListener("click", () => openSheet(active));
  $("closeSheet").addEventListener("click", closeSheet);
  $("sheet").addEventListener("click", (e) => { if (e.target.id === "sheet") closeSheet(); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeSheet(); });

  let verifying = false;
  async function verify() {
    const code = $("otp").value;
    if (code.length !== 6 || verifying) return;
    verifying = true;
    $("verifyBtn").disabled = true;
    $("verifyBtn").textContent = "Checking…";
    try {
      const res = await auth.verifyOtp(owner.id, code);
      if (res.ok) {
        closeSheet();
        showClient(active, owner);
      } else {
        attempts += 1;
        $("otp").classList.add("error");
        $("otp").value = "";
        $("otpMsg").textContent =
          attempts >= MAX_ATTEMPTS
            ? "Too many tries. Tap “Resend code” for a new one."
            : `That code didn't match (${MAX_ATTEMPTS - attempts} tries left).`;
        if (attempts >= MAX_ATTEMPTS) $("otp").disabled = true;
      }
    } catch {
      $("otpMsg").textContent = "Something went wrong. Please try again.";
    } finally {
      verifying = false;
      $("verifyBtn").textContent = "Verify";
    }
  }

  // ---------- Verified client view ----------
  function showClient(c, o) {
    try { sessionStorage.setItem("hp_client", JSON.stringify({ id: c.id, owner: o.id })); } catch {}
    $("roster").style.display = "none";
    $("clientView").classList.add("show");
    $("clientHero").innerHTML = photoMarkup(c);
    $("clientTitle").textContent = dogNames(c);
    $("clientGreeting").textContent = `Welcome back! Here are ${c.dogs.length > 1 ? "their" : "your pup's"} rates.`;
    $("rateRows").innerHTML = baseRates
      .map((r) => {
        const name = r.service.split(" · ")[0];
        const price = c.rates[r.service] ?? c.rates[name] ?? r.price;
        return `<div class="rate-row"><div class="svc">${r.service}<span class="det">${r.detail}</span></div>
          <div class="price">${price == null ? "Ask" : "$" + price}</div></div>`;
      })
      .join("");
    window.scrollTo(0, 0);
  }

  $("backBtn").addEventListener("click", () => {
    try { sessionStorage.removeItem("hp_client"); } catch {}
    $("clientView").classList.remove("show");
    $("roster").style.display = "";
  });

  // ---------- Misc ----------
  function toast(text) {
    const t = $("toast");
    t.textContent = text;
    t.classList.add("show");
    setTimeout(() => t.classList.remove("show"), 2200);
  }
  document.querySelectorAll("[data-soon]").forEach((b) =>
    b.addEventListener("click", () => toast(`${b.dataset.soon} — coming in the next build`))
  );

  renderRoster();

  // Restore a verified session on refresh (same tab only).
  try {
    const saved = JSON.parse(sessionStorage.getItem("hp_client") || "null");
    const c = saved && clients.find((x) => x.id === saved.id);
    const o = c && c.owners.find((x) => x.id === saved.owner);
    if (c && o) showClient(c, o);
  } catch {}
})();
