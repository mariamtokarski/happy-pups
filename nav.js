// Shared site menu: a top bar on computers, a bottom tab bar on phones (like an app).
// The whole site is one scrolling page (index.html). Menu items jump to its sections,
// and the item for the section on screen is highlighted as you scroll.
(function () {
  const page = document.body.dataset.page;
  const paw = '<svg viewBox="0 0 64 64"><ellipse cx="20" cy="14" rx="6" ry="8"/><ellipse cx="44" cy="14" rx="6" ry="8"/><ellipse cx="8" cy="30" rx="5.5" ry="7"/><ellipse cx="56" cy="30" rx="5.5" ry="7"/><ellipse cx="32" cy="44" rx="15" ry="13"/></svg>';
  const icons = {
    home: '<svg viewBox="0 0 24 24"><path d="M3 11.5 12 4l9 7.5V20a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z"/></svg>',
    rates: '<svg viewBox="0 0 24 24"><path d="M4 5h16v3H4zm0 5.5h16v3H4zM4 16h16v3H4z"/></svg>',
    reviews: '<svg viewBox="0 0 24 24"><path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2L12 17.3 6.4 20.2l1.1-6.2L3 9.6l6.2-.9z"/></svg>',
    about: '<svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7z"/></svg>',
  };
  const links = [
    { id: "home", href: "index.html#home", label: "Home", short: "Home" },
    { id: "rates", href: "index.html#rates", label: "Services + Rates", short: "Services" },
    { id: "reviews", href: "index.html#reviews", label: "Reviews", short: "Reviews" },
    { id: "about", href: "index.html#about", label: "About me", short: "About me" },
  ];

  const top = document.createElement("header");
  top.className = "site-nav";
  top.innerHTML = `
    <div class="site-nav-inner">
      <a class="brand" href="index.html#home"><span class="brand-mark">${paw}</span>Happy Pups</a>
      <nav class="top-links" aria-label="Main">
        ${links.map((l) => `<a href="${l.href}"${l.id === page ? ' aria-current="page"' : ""}>${l.label}</a>`).join("")}
      </nav>
    </div>`;
  document.body.prepend(top);

  const tabs = document.createElement("nav");
  tabs.className = "tab-bar";
  tabs.setAttribute("aria-label", "Main");
  tabs.innerHTML = links
    .map((l) => `<a href="${l.href}"${l.id === page ? ' aria-current="page"' : ""}>${icons[l.id]}<span>${l.short}</span></a>`)
    .join("");
  document.body.append(tabs);

  const foot = document.createElement("footer");
  foot.className = "site-foot";
  foot.innerHTML = `© ${new Date().getFullYear()} Happy Pups, a Tokarski Technology LLC company. All rights reserved.`;
  tabs.before(foot);

  // Scroll-spy: highlight the menu item for the section currently on screen.
  const sections = links.map((l) => document.getElementById(l.id)).filter(Boolean);

  // Menu taps scroll straight to the section (works even when the address already has that #).
  document.addEventListener("click", (e) => {
    const a = e.target.closest(".top-links a, .tab-bar a, a.brand, a[href^='#'], a[href^='index.html#']");
    if (!a) return;
    const id = a.getAttribute("href").split("#")[1];
    const target = id && document.getElementById(id);
    if (!target) return;
    e.preventDefault();
    const navH = (document.querySelector(".site-nav")?.offsetHeight || 0) + 8;
    const top = id === "home" ? 0 : target.getBoundingClientRect().top + scrollY - navH;
    scrollTo({ top, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
    history.replaceState(null, "", "#" + id);
    setActive(id);
  });
  const setActive = (id) =>
    document.querySelectorAll(".top-links a, .tab-bar a").forEach((a) => {
      if (a.getAttribute("href").endsWith("#" + id)) a.setAttribute("aria-current", "page");
      else a.removeAttribute("aria-current");
    });
  if (sections.length && "IntersectionObserver" in window) {
    const seen = new Map();
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => seen.set(e.target.id, e.intersectionRatio));
      // Bottom of page: the last section wins even if it's short.
      if (innerHeight + scrollY >= document.documentElement.scrollHeight - 4) return setActive(sections.at(-1).id);
      const best = [...seen].sort((a, b) => b[1] - a[1])[0];
      if (best && best[1] > 0) setActive(best[0]);
    }, { rootMargin: "-70px 0px -40% 0px", threshold: [0, 0.1, 0.25, 0.5, 0.75, 1] });
    sections.forEach((s) => io.observe(s));
    addEventListener("scroll", () => {
      if (innerHeight + scrollY >= document.documentElement.scrollHeight - 4) setActive(sections.at(-1).id);
    }, { passive: true });
  }
})();
