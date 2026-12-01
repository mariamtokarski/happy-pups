// Stay log: each stay has a live list of excursions and incidents.
// The sitter page writes to it, and the owner's live service report reads it and updates instantly.
//
// DEMO MODE (today): data lives in this browser (localStorage). Updates reach other
// tabs and windows on the same device instantly, so you can test with the sitter page
// in one tab and the owner view in another.
//
// PRODUCTION: swap these functions for Supabase. Stays and entries become tables,
// subscribe() uses Supabase Realtime, and photos go to Supabase Storage, so owners
// get updates on their own phones.
window.HP_STAYS = (function () {
  const KEY = "hp_stays_v1";
  const listeners = new Set();
  let channel = null;
  try { channel = new BroadcastChannel("hp-stays"); } catch {}

  function load() {
    try { return JSON.parse(localStorage.getItem(KEY) || "{}"); } catch { return {}; }
  }
  function save(all) {
    try { localStorage.setItem(KEY, JSON.stringify(all)); } catch {}
    notify();
    try { channel && channel.postMessage("changed"); } catch {}
  }
  function notify() { listeners.forEach((fn) => { try { fn(); } catch {} }); }
  if (channel) channel.onmessage = notify;
  addEventListener("storage", (e) => { if (e.key === KEY) notify(); });

  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  // Unguessable code for each stay's report link (128 random bits).
  const token = () => {
    try {
      const b = new Uint8Array(16);
      crypto.getRandomValues(b);
      return [...b].map((x) => x.toString(16).padStart(2, "0")).join("");
    } catch { return uid() + uid(); }
  };

  return {
    /** The client's current stay (open), or their most recent one. */
    latestFor(clientId) {
      const stays = Object.values(load()).filter((s) => s.clientId === clientId);
      stays.sort((a, b) => (b.startedAt || "").localeCompare(a.startedAt || ""));
      return stays.find((s) => !s.endedAt) || stays[0] || null;
    },
    all() { return Object.values(load()); },
    /** Look up a stay by the code in its report link. */
    byToken(t) { return Object.values(load()).find((s) => s.token && s.token === t) || null; },
    /** The owner's report link for a stay. */
    reportUrl(stay) {
      const base = location.href.replace(/[^/]*([?#].*)?$/, "");
      return `${base}report.html?s=${stay.token}`;
    },
    start(clientId, service) {
      const all = load();
      Object.values(all).forEach((s) => { if (s.clientId === clientId && !s.endedAt) s.endedAt = new Date().toISOString(); });
      const id = uid();
      all[id] = { id, token: token(), clientId, service, startedAt: new Date().toISOString(), endedAt: null, entries: [] };
      save(all);
      return all[id];
    },
    addEntry(stayId, entry) {
      const all = load();
      const stay = all[stayId];
      if (!stay) return null;
      const e = { id: uid(), at: new Date().toISOString(), ...entry };
      stay.entries.push(e);
      save(all);
      return e;
    },
    end(stayId, summary) {
      const all = load();
      if (!all[stayId]) return;
      all[stayId].endedAt = new Date().toISOString();
      all[stayId].summary = summary || "";
      save(all);
    },
    remove(stayId) {
      const all = load();
      delete all[stayId];
      save(all);
    },
    subscribe(fn) { listeners.add(fn); return () => listeners.delete(fn); },
  };
})();
