// Chat window for the Happy Pups AI assistant.
// Any element with data-open-chat opens it.
//
// NOT CONNECTED YET: replies below are placeholders. In the next build,
// send() will POST to a Supabase Edge Function that runs the Claude-powered
// assistant (availability, instant quotes, booking requests you approve).
(function () {
  const style = document.createElement("style");
  style.textContent = `
    .chat-panel { position: fixed; z-index: 30; right: 16px; bottom: 92px; width: min(380px, calc(100% - 32px));
      height: min(560px, calc(100vh - 140px)); background: var(--cream); border-radius: 20px;
      box-shadow: 0 18px 50px rgba(20,32,26,0.28); display: none; flex-direction: column; overflow: hidden; }
    .chat-panel.open { display: flex; }
    @media (min-width: 800px) { .chat-panel { bottom: 24px; right: 24px; } }
    .chat-top { background: var(--green); color: var(--cream); padding: 16px 18px; display: flex; justify-content: space-between; align-items: center; }
    .chat-top strong { font-family: var(--serif); font-weight: 500; font-size: 20px; }
    .chat-top small { display: block; opacity: 0.8; font-size: 12px; }
    .chat-top button { border: 0; background: rgba(246,239,227,0.15); color: var(--cream); width: 32px; height: 32px; border-radius: 50%; font-size: 18px; }
    .chat-log { flex: 1; overflow-y: auto; padding: 16px; display: flex; flex-direction: column; gap: 10px; }
    .bubble { max-width: 82%; padding: 10px 14px; border-radius: 16px; font-size: 15px; line-height: 1.45; }
    .bubble.bot { background: #fff; border: 1px solid var(--line); align-self: flex-start; border-bottom-left-radius: 4px; }
    .bubble.me { background: var(--green); color: var(--cream); align-self: flex-end; border-bottom-right-radius: 4px; }
    .chat-form { display: flex; gap: 8px; padding: 12px; border-top: 1px solid var(--line); background: #fff; }
    .chat-form input { flex: 1; border: 1.5px solid var(--line); border-radius: 999px; padding: 11px 14px; font: inherit; font-size: 15px; }
    .chat-form input:focus { outline: none; border-color: var(--green); }
    .chat-form button { border: 0; border-radius: 999px; background: var(--green); color: var(--cream); padding: 0 16px; font-weight: 600; }`;
  document.head.append(style);

  const panel = document.createElement("div");
  panel.className = "chat-panel";
  panel.setAttribute("role", "dialog");
  panel.setAttribute("aria-label", "Chat with Happy Pups");
  panel.innerHTML = `
    <div class="chat-top"><div><strong>Happy Pups chat</strong><small>Assistant · usually replies instantly</small></div>
      <button aria-label="Close chat">×</button></div>
    <div class="chat-log" aria-live="polite"></div>
    <form class="chat-form"><input placeholder="Ask about services, dates or rates…" aria-label="Message" />
      <button type="submit">Send</button></form>`;
  document.body.append(panel);

  const log = panel.querySelector(".chat-log");
  const input = panel.querySelector("input");
  const add = (text, who) => {
    const b = document.createElement("div");
    b.className = "bubble " + who;
    b.textContent = text;
    log.append(b);
    log.scrollTop = log.scrollHeight;
  };
  let greeted = false;

  // ----- Routing: figure out who the visitor is and send them to the right flow -----
  // Placeholder rules; the AI assistant will replace classify() with real understanding.
  const dogNames = (window.HP_CLIENTS || []).flatMap((c) => c.dogs.map((d) => d.toLowerCase()));
  function classify(text) {
    const t = text.toLowerCase();
    if (/\b(current|existing|returning|already|my (pup|dog)|book|again)\b/.test(t) || dogNames.some((n) => t.includes(n))) return "current";
    if (/\b(new|first time|never|interested|proposal|start|sign up)\b/.test(t)) return "new";
    if (/\b(rate|price|cost|how much)\b/.test(t)) return "rates";
    return "unknown";
  }
  const flows = {
    current: { msg: "Welcome back! Sign in with your one-time code so I can see your pup, your rates and your calendar.", link: ["Sign in", "index.html#home"] },
    new: { msg: "Welcome! I'll ask a few quick questions about your pup and what you need, then send you a proposal.", soon: "Proposal questions are coming in the next build." },
    rates: { msg: "Here's the full rate list. Are you a current client or new to Happy Pups?", link: ["See rates", "index.html#rates"], chips: true },
    unknown: { msg: "Happy to help! Are you a current client or new to Happy Pups?", chips: true },
  };
  function chips() {
    const row = document.createElement("div");
    row.style.cssText = "display:flex;gap:8px;flex-wrap:wrap";
    [["I'm a current client", "current"], ["I'm new", "new"]].forEach(([label, flow]) => {
      const b = document.createElement("button");
      b.textContent = label;
      b.style.cssText = "border:1.5px solid var(--green);background:#fff;color:var(--green);border-radius:999px;padding:8px 14px;font-weight:600";
      b.onclick = () => { row.remove(); add(label, "me"); route(flow); };
      row.append(b);
    });
    log.append(row);
    log.scrollTop = log.scrollHeight;
  }
  function route(flow) {
    const f = flows[flow];
    setTimeout(() => {
      add(f.msg, "bot");
      if (f.link) {
        const a = document.createElement("a");
        a.href = f.link[1];
        a.textContent = f.link[0] + " →";
        a.style.cssText = "align-self:flex-start;background:var(--green);color:var(--cream);text-decoration:none;font-weight:600;padding:10px 16px;border-radius:999px";
        log.append(a);
      }
      if (f.soon) add(f.soon, "bot");
      if (f.chips) chips();
      log.scrollTop = log.scrollHeight;
    }, 400);
  }

  function open() {
    panel.classList.add("open");
    if (!greeted) {
      add("Hi! 🐾 I'm the Happy Pups assistant. Are you a current client or new to Happy Pups?", "bot");
      chips();
      greeted = true;
    }
    input.focus();
  }
  panel.querySelector(".chat-top button").onclick = () => panel.classList.remove("open");
  panel.querySelector("form").addEventListener("submit", (e) => {
    e.preventDefault();
    const text = input.value.trim();
    if (!text) return;
    add(text, "me");
    input.value = "";
    route(classify(text));
  });
  document.addEventListener("click", (e) => {
    if (e.target.closest("[data-open-chat]")) { e.preventDefault(); open(); }
  });
  window.HP_CHAT = { open };
})();
