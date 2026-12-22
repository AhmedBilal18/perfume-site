(function () {
  // Sizes are shown without "decant"/"bottle": "5 ml decant" -> "5 ml", "100 ml bottle" -> "100 ml"
  const sizeText = (label) => String(label).replace(/\s+(decant|bottle)$/i, "");
  const S = window.STORE;
  const PRODUCTS = window.PRODUCTS || [];
  const CART_KEY = "ardy-cart";

  // Decant sets: work out each item's perfume name and fill in the card's notes line
  PRODUCTS.forEach((p) => {
    if (p.kind !== "set") return;
    p.brand = p.brand || "Decant set";
    p.items = (p.contains || []).map((c) => {
      const ref = c.id && PRODUCTS.find((x) => x.id === c.id && x.kind !== "set");
      return { ref, name: ref ? `${ref.brand} ${ref.name}` : c.name || "", size: c.size || "" };
    });
    if (!p.notes) p.notes = p.items.map((i) => i.name).join(", ");
  });

  const $ = (sel) => document.querySelector(sel);
  const money = (n) => `${S.currency} ${Number(n).toLocaleString("en-PK")}`;
  const waLink = (text) => `https://wa.me/${S.whatsapp}?text=${encodeURIComponent(text)}`;
  const escapeHtml = (s) =>
    String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  // ---------- Store text ----------
  document.querySelectorAll("[data-store]").forEach((el) => {
    const v = S[el.dataset.store];
    if (v) el.textContent = v;
  });
  document.title = `${S.name} | ${S.tagline}`;
  document.querySelectorAll(".social-wa").forEach((a) => (a.href = `https://wa.me/${S.whatsapp}`));
  document.querySelectorAll(".social-ig").forEach((a) => (a.href = `https://instagram.com/${S.instagram}`));
  // Footer sign-up: no email system, so it opens a WhatsApp message asking to join the updates list
  const signup = $("#footerSignup");
  if (signup) signup.number.addEventListener("input", () => ($("#signupError").hidden = true));
  if (signup)
    signup.addEventListener("submit", (e) => {
      e.preventDefault();
      const input = signup.number;
      const number = input.value.trim();
      const digits = number.replace(/\D/g, "");
      const ok = digits.length >= 10 && digits.length <= 15;
      $("#signupError").hidden = ok;
      if (!ok) return input.focus();
      const msg = `Hi ${S.name}, please add me to your updates list for new arrivals, restocks and decant drops.\nMy WhatsApp number: ${number}`;
      window.open(`https://wa.me/${S.whatsapp}?text=${encodeURIComponent(msg)}`, "_blank", "noopener");
    });
  $("#year").textContent = new Date().getFullYear();

  // ---------- Products ----------
  const bottleSvg = `<svg class="bottle" viewBox="0 0 60 100" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
    <rect x="24" y="4" width="12" height="10" rx="1"/><rect x="20" y="14" width="20" height="8" rx="1"/>
    <rect x="8" y="22" width="44" height="72" rx="8"/><line x1="16" y1="62" x2="44" y2="62"/></svg>`;

  const productUrl = (p) => `product.html?id=${encodeURIComponent(p.id)}`;
  const grid = $("#grid");
  const onShopPage = document.body.dataset.page === "shop";
  const bestGrid = $("#bestGrid");
  const hasFilterUi = !!$("#filterPanel");

  let query = "";

  // "pineapple, birch, musk" -> "Pineapple, Birch & Musk"
  const niceNotes = (txt) => {
    const parts = String(txt).split(",").map((x) => x.trim()).filter(Boolean)
      .map((x) => x.charAt(0).toUpperCase() + x.slice(1));
    return parts.length > 1 ? `${parts.slice(0, -1).join(", ")} & ${parts[parts.length - 1]}` : parts.join("");
  };
  const bagPlus = `<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true">
    <path d="M4.5 8h13l-.6 6.5"/><path d="M15 20H5.6L4.5 8"/><path d="M8 8V6a3 3 0 0 1 6 0v2"/><path d="M19 16v6M16 19h6"/></svg>`;

  function cardHtml(p) {
    const title = escapeHtml(p.brand + " " + p.name);
    const media = p.image ? `<img src="${escapeHtml(p.image)}" alt="${title}" loading="lazy">` : bottleSvg;
    const from = Math.min(...p.options.map((o) => o.price));
    const n = p.options.length;
    return `
      <article class="card" data-id="${escapeHtml(p.id)}">
        <a class="card-media" href="${productUrl(p)}" aria-label="${title}: details">
          ${media}
          <span class="card-labels">
            ${(p.labels || []).map((l) => `<span class="label">${escapeHtml(l)}</span>`).join("")}
            ${p.soldOut ? '<span class="label label-sold">Sold out</span>' : ""}
          </span>
        </a>
        <div class="card-body">
          <div class="card-row">
            <div>
              <p class="card-brand">${escapeHtml(p.brand)}</p>
              <h3 class="card-name"><a href="${productUrl(p)}">${escapeHtml(p.name)}</a></h3>
            </div>
            <button type="button" class="quick-add" aria-label="Add ${title} to cart" aria-haspopup="dialog" ${p.soldOut ? "disabled" : ""}>${bagPlus}</button>
          </div>
          <p class="card-notes">${escapeHtml(niceNotes(p.notes))}</p>
          <div class="card-row card-foot">
            <span class="card-price">${p.soldOut ? "Sold out" : n === 1 ? money(from) : `From ${money(from)}`}</span>
            <span class="card-sizes">${p.kind === "set" && n === 1 ? escapeHtml(p.options[0].label) : `${n} ${n === 1 ? "size" : "sizes"}`}</span>
          </div>
        </div>
      </article>`;
  }

  // ---------- Filters & sort ----------
  const cap = (x) => x.charAt(0).toUpperCase() + x.slice(1);
  const GENDER_LABEL = { men: "For Him", women: "For Her", unisex: "Unisex" };
  const num = (n) => Number(n).toLocaleString("en-PK");
  const PRICE_RANGES = [
    { id: "u3", label: `Under ${S.currency} ${num(3000)}`, min: 0, max: 2999 },
    { id: "3-7", label: `${S.currency} ${num(3000)} – ${num(7000)}`, min: 3000, max: 7000 },
    { id: "7-15", label: `${S.currency} ${num(7001)} – ${num(15000)}`, min: 7001, max: 15000 },
    { id: "15-50", label: `${S.currency} ${num(15001)} – ${num(50000)}`, min: 15001, max: 50000 },
    { id: "50", label: `Over ${S.currency} ${num(50000)}`, min: 50001, max: Infinity },
  ];
  const inRange = (price, id) => {
    const r = PRICE_RANGES.find((x) => x.id === id);
    return r && price >= r.min && price <= r.max;
  };
  const det = (p, k) => (p.details && p.details[k]) || [];
  // option: true = checked per size (a perfume matches if one of its sizes fits both Size and Price)
  const FACETS = [
    { key: "gender", label: "Gender", get: (p) => (p.gender ? [p.gender] : []), fmt: (v) => GENDER_LABEL[v] || cap(v), order: ["men", "women", "unisex"] },
    { key: "brand", label: "Brand", get: (p) => (p.kind === "set" ? [] : [p.brand]) },
    { key: "family", label: "Scent family", get: (p) => p.family || [] },
    { key: "concentration", label: "Concentration", get: (p) => (p.concentration ? [p.concentration] : []), order: ["EDT", "EDP", "Parfum", "Extrait"] },
    { key: "type", label: "Size", option: true, get: (p) => p.options.map((o) => o.type), fmt: (v) => ({ decant: "Decants", bottle: "Full bottles", set: "Decant sets" }[v] || cap(v)), order: ["decant", "bottle", "set"] },
    { key: "price", label: "Price", option: true, values: PRICE_RANGES.map((r) => r.id), fmt: (v) => PRICE_RANGES.find((r) => r.id === v).label },
    { key: "season", label: "Season", get: (p) => det(p, "seasons"), fmt: cap, order: ["spring", "summer", "fall", "winter"] },
    { key: "time", label: "Day or night", get: (p) => det(p, "time"), fmt: cap, order: ["day", "night"] },
    { key: "stock", label: "Availability", get: (p) => [p.soldOut ? "sold" : "in"], fmt: (v) => (v === "in" ? "In stock" : "Sold out"), order: ["in", "sold"] },
  ];
  FACETS.forEach((f) => {
    if (f.values) return;
    const all = [...new Set(PRODUCTS.flatMap(f.get))];
    f.values = f.order ? f.order.filter((v) => all.includes(v)).concat(all.filter((v) => !f.order.includes(v))) : all.sort((a, b) => a.localeCompare(b));
  });
  const fmtVal = (f, v) => (f.fmt ? f.fmt(v) : v);

  let sel = Object.fromEntries(FACETS.map((f) => [f.key, new Set()]));
  let sort = "featured";

  function matches(p, state = sel) {
    const q = query.trim().toLowerCase();
    if (q && !`${p.name} ${p.brand} ${p.notes}`.toLowerCase().includes(q)) return false;
    for (const f of FACETS) {
      if (f.option || !state[f.key].size) continue;
      if (!f.get(p).some((v) => state[f.key].has(v))) return false;
    }
    const t = state.type, pr = state.price;
    if (t.size || pr.size) {
      return p.options.some((o) => (!t.size || t.has(o.type)) && (!pr.size || [...pr].some((id) => inRange(o.price, id))));
    }
    return true;
  }
  const countFor = (f, v) => PRODUCTS.filter((p) => matches(p, { ...sel, [f.key]: new Set([v]) })).length;
  const minPrice = (p) => Math.min(...p.options.map((o) => o.price));
  const SORTS = {
    featured: () => 0,
    "price-asc": (a, b) => minPrice(a) - minPrice(b),
    "price-desc": (a, b) => minPrice(b) - minPrice(a),
    newest: (a, b) => ((b.details && b.details.year) || 0) - ((a.details && a.details.year) || 0),
    name: (a, b) => `${a.brand} ${a.name}`.localeCompare(`${b.brand} ${b.name}`),
  };
  const plural = (n) => {
    const onlySets = sel.type.size === 1 && sel.type.has("set");
    return `${n} ${onlySets ? (n === 1 ? "set" : "sets") : n === 1 ? "perfume" : "perfumes"}`;
  };

  function renderGrid() {
    const list = PRODUCTS.filter((p) => matches(p)).sort(SORTS[sort] || SORTS.featured);
    grid.innerHTML = list.map(cardHtml).join("");
    $("#empty").hidden = list.length > 0;
    $("#resultCount").textContent = plural(list.length);
    if (hasFilterUi) $("#filterApply").textContent = `Show ${plural(list.length)}`;
    updateTitle();
    updateFilterUi();
  }

  function buildFilterPanel() {
    $("#filterBody").innerHTML = FACETS.filter((f) => f.values.length)
      .map(
        (f, i) => `
        <details class="facet" data-key="${f.key}" ${i === 0 ? "open" : ""}>
          <summary><span>${f.label}</span><span class="facet-sel"></span></summary>
          <div class="facet-opts">
            ${f.values
              .map(
                (v) => `
              <label class="check">
                <input type="checkbox" data-key="${f.key}" value="${escapeHtml(v)}">
                <span class="check-label">${escapeHtml(fmtVal(f, v))}</span>
                <span class="check-n"></span>
              </label>`
              )
              .join("")}
          </div>
        </details>`
      )
      .join("");
  }

  function updateFilterUi() {
    if (!hasFilterUi) return;
    let total = 0;
    FACETS.forEach((f) => {
      const box = document.querySelector(`.facet[data-key="${f.key}"]`);
      if (!box) return;
      const n = sel[f.key].size;
      total += n;
      box.querySelector(".facet-sel").textContent = n ? n : "";
      box.querySelectorAll("input").forEach((input) => {
        const checked = sel[f.key].has(input.value);
        const c = countFor(f, input.value);
        input.checked = checked;
        input.disabled = !checked && c === 0;
        input.closest(".check").classList.toggle("is-empty", input.disabled);
        input.closest(".check").querySelector(".check-n").textContent = c;
      });
    });
    const badge = $("#filterCount");
    badge.textContent = total;
    badge.hidden = total === 0;
    const tags = FACETS.flatMap((f) =>
      [...sel[f.key]].map(
        (v) => `<button type="button" class="tag-chip" data-key="${f.key}" data-v="${escapeHtml(v)}" aria-label="Remove ${escapeHtml(fmtVal(f, v))}">${escapeHtml(fmtVal(f, v))} <span aria-hidden="true">&times;</span></button>`
      )
    );
    $("#activeFilters").innerHTML = tags.length ? tags.join("") + `<button type="button" class="link-btn small" data-clear>Clear all</button>` : "";
  }

  // Shop page heading follows the filters, e.g. "For Him" or "Decants for her"
  function updateTitle() {
    const t = $("#shopTitle");
    if (!t) return;
    const g = sel.gender.size === 1 ? [...sel.gender][0] : "";
    const type = sel.type.size === 1 ? [...sel.type][0] : "";
    const titles = {
      "": { "": "All perfumes", decant: "Decants", bottle: "Full bottles", set: "Decant sets" },
      men: { "": "For Him", decant: "Decants for him", bottle: "Full bottles for him", set: "Decant sets for him" },
      women: { "": "For Her", decant: "Decants for her", bottle: "Full bottles for her", set: "Decant sets for her" },
      unisex: { "": "Unisex fragrances", decant: "Unisex decants", bottle: "Unisex full bottles", set: "Unisex decant sets" },
    };
    const title = query.trim() ? `Results for "${query.trim()}"` : (titles[g] || titles[""])[type] || "All perfumes";
    t.textContent = title;
    document.title = `${title} | ${S.name}`;
  }

  function clearFilters() {
    FACETS.forEach((f) => sel[f.key].clear());
    renderGrid();
  }

  // Used by the menu (Shop > Men / Women / Unisex) and ?filter= links
  function applyFilter(f) {
    FACETS.forEach((x) => sel[x.key].clear());
    if (["men", "women", "unisex"].includes(f)) sel.gender.add(f);
    if (f === "sets") sel.type.add("set");
    if (grid) renderGrid();
  }

  // ---------- Home page sliding banner (slides set in config.js) ----------
  (function heroSlider() {
    const wrap = $("#heroSlides");
    const slides = (S.heroSlides || []).filter((x) => x && x.title).slice(0, 3); // at most 3
    if (!wrap || !slides.length) return;
    const hero = wrap.parentElement;
    const DELAY = 6000;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const btn = (href, text, cls) =>
      href && text ? `<a href="${escapeHtml(href)}" class="${cls}">${escapeHtml(text)}</a>` : "";

    $("#heroStatic").remove();
    hero.classList.add("is-slider");
    hero.setAttribute("aria-roledescription", "carousel");
    hero.setAttribute("aria-label", "Featured");
    wrap.innerHTML = slides
      .map((sl, i) => {
        const tag = i === 0 ? "h1" : "h2";
        const media = sl.image
          ? sl.fit === "photo"
            ? `<div class="hs-media hs-photo" aria-hidden="true"><img src="${escapeHtml(sl.image)}" alt=""${sl.focus ? ` style="object-position:${escapeHtml(sl.focus)}"` : ""} ${i ? 'loading="lazy"' : ""}></div>`
            : sl.fit === "cover"
            ? `<div class="hs-media hs-cover" aria-hidden="true"><img src="${escapeHtml(sl.image)}" alt="" ${i ? 'loading="lazy"' : ""}></div>`
            : `<div class="hs-media hs-bottle" aria-hidden="true"><span class="hs-spot"><img src="${escapeHtml(sl.image)}" alt="" ${i ? 'loading="lazy"' : ""}></span></div>`
          : "";
        return `
        <div class="hs-slide${i === 0 ? " is-on" : ""}"${sl.bg ? ` style="background:${escapeHtml(sl.bg)}"` : ""} role="group" aria-roledescription="slide" aria-label="${i + 1} of ${slides.length}">
          ${media}
          <div class="container hs-content">
            ${sl.eyebrow ? `<p class="eyebrow">${escapeHtml(sl.eyebrow)}</p>` : ""}
            <${tag} class="hs-title">${escapeHtml(sl.title)}</${tag}>
            ${sl.text ? `<p class="hero-text">${escapeHtml(sl.text)}</p>` : ""}
            <div class="hero-actions">${btn(sl.link, sl.linkText, "hs-link")}${btn(sl.link2, sl.linkText2, "hs-link hs-link-2")}</div>
          </div>
        </div>`;
      })
      .join("");
    const els = [...wrap.children];
    if (els.length < 2) return;

    const nav = document.createElement("div");
    nav.className = "container hs-nav";
    nav.innerHTML = `
      <div class="hs-dots">${els.map((_, i) => `<button type="button" class="hs-dot" aria-label="Show slide ${i + 1}"><span></span></button>`).join("")}</div>
      <button type="button" class="hs-pause" aria-pressed="false" aria-label="Pause slides">
        <svg class="i-pause" viewBox="0 0 24 24" width="14" height="14" aria-hidden="true"><path fill="currentColor" d="M7 5h3v14H7zM14 5h3v14h-3z"/></svg>
        <svg class="i-play" viewBox="0 0 24 24" width="14" height="14" aria-hidden="true"><path fill="currentColor" d="M8 5v14l11-7z"/></svg>
      </button>`;
    hero.appendChild(nav);
    const dots = [...nav.querySelectorAll(".hs-dot")];
    const pauseBtn = nav.querySelector(".hs-pause");

    let cur = 0, paused = reduce.matches, hovering = false, timer = 0, busy = false;

    function show(next, dir) {
      if (next === cur || busy) return;
      const a = els[cur], b = els[next];
      if (reduce.matches) {
        a.classList.remove("is-on");
        b.classList.add("is-on");
      } else {
        // crossfade: the next slide fades in on top while the current one stays fully visible underneath
        busy = true;
        a.classList.add("is-under");
        b.classList.add("is-on", "is-fading");
        b.offsetWidth; // start from transparent
        b.classList.add("is-shown");
        setTimeout(() => {
          a.classList.remove("is-on", "is-under");
          b.classList.remove("is-fading", "is-shown");
          busy = false;
        }, 1000);
      }
      cur = next;
      sync();
    }
    const go = (step) => show((cur + step + els.length) % els.length, step > 0 ? 1 : -1);

    function sync() {
      els.forEach((el, i) => {
        const on = i === cur;
        el.setAttribute("aria-hidden", String(!on));
        el.inert = !on;
      });
      dots.forEach((d, i) => {
        d.classList.toggle("is-on", i === cur);
        d.setAttribute("aria-current", i === cur ? "true" : "false");
        const span = d.firstElementChild; // restart the progress line
        span.style.animation = "none";
        span.offsetWidth;
        span.style.animation = "";
      });
      clearTimeout(timer);
      const run = !paused && !hovering;
      hero.classList.toggle("is-paused", !run);
      if (run) timer = setTimeout(() => go(1), DELAY);
    }

    dots.forEach((d, i) => d.addEventListener("click", () => show(i, i > cur ? 1 : -1)));
    pauseBtn.addEventListener("click", () => {
      paused = !paused;
      pauseBtn.setAttribute("aria-pressed", String(paused));
      pauseBtn.setAttribute("aria-label", paused ? "Play slides" : "Pause slides");
      sync();
    });
    if (paused) { pauseBtn.setAttribute("aria-pressed", "true"); pauseBtn.setAttribute("aria-label", "Play slides"); }
    hero.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse") { hovering = true; sync(); } });
    hero.addEventListener("pointerleave", (e) => { if (e.pointerType === "mouse") { hovering = false; sync(); } });
    document.addEventListener("visibilitychange", () => { hovering = document.hidden; sync(); });

    // Swipe sideways to change slides (finger, or mouse drag). No arrows; vertical scrolling is left alone.
    let sx = 0, sy = 0, tracking = false, swiped = false;
    const start = (x, y) => { tracking = true; swiped = false; sx = x; sy = y; };
    const end = (x, y) => {
      if (!tracking) return;
      tracking = false;
      const dx = x - sx, dy = y - sy;
      if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.2) { swiped = true; go(dx < 0 ? 1 : -1); }
    };
    hero.addEventListener("touchstart", (e) => start(e.touches[0].clientX, e.touches[0].clientY), { passive: true });
    hero.addEventListener("touchend", (e) => end(e.changedTouches[0].clientX, e.changedTouches[0].clientY));
    hero.addEventListener("touchcancel", () => (tracking = false));
    hero.addEventListener("pointerdown", (e) => { if (e.pointerType === "mouse" && e.button === 0) start(e.clientX, e.clientY); });
    hero.addEventListener("pointerup", (e) => { if (e.pointerType === "mouse") end(e.clientX, e.clientY); });
    // a drag that changed the slide shouldn't also open the link it ended on
    hero.addEventListener("click", (e) => { if (swiped) { e.preventDefault(); swiped = false; } }, true);
    hero.addEventListener("dragstart", (e) => e.preventDefault());
    hero.addEventListener("keydown", (e) => {
      if (e.target.closest(".hs-dots") && (e.key === "ArrowRight" || e.key === "ArrowLeft")) {
        go(e.key === "ArrowRight" ? 1 : -1);
        dots[cur].focus();
      }
    });

    sync();
  })();

  if (grid) {
  $("#sort").addEventListener("change", (e) => {
    sort = e.target.value;
    renderGrid();
  });
  }

  if (grid && hasFilterUi) {
  buildFilterPanel();
  $("#filterBody").addEventListener("change", (e) => {
    const input = e.target.closest("input[type=checkbox]");
    if (!input) return;
    const set = sel[input.dataset.key];
    input.checked ? set.add(input.value) : set.delete(input.value);
    renderGrid();
  });
  $("#activeFilters").addEventListener("click", (e) => {
    const tag = e.target.closest(".tag-chip");
    if (tag) {
      sel[tag.dataset.key].delete(tag.dataset.v);
      renderGrid();
    } else if (e.target.closest("[data-clear]")) clearFilters();
  });
  $("#filterClear").addEventListener("click", clearFilters);
  const filterPanel = $("#filterPanel");
  window.openFilter = () => {
    filterPanel.classList.add("is-open");
    filterPanel.setAttribute("aria-hidden", "false");
    $("#overlay").hidden = false;
    $("#filterOpen").setAttribute("aria-expanded", "true");
  };
  window.closeFilter = () => {
    if (!filterPanel.classList.contains("is-open")) return;
    filterPanel.classList.remove("is-open");
    filterPanel.setAttribute("aria-hidden", "true");
    $("#overlay").hidden = true;
    $("#filterOpen").setAttribute("aria-expanded", "false");
  };
  $("#filterOpen").addEventListener("click", window.openFilter);
  $("#filterClose").addEventListener("click", window.closeFilter);
  $("#filterApply").addEventListener("click", () => {
    window.closeFilter();
    $("#shop").scrollIntoView();
  });
  }

  // ---------- Bestsellers (home page) ----------
  if (bestGrid) {
    const best = PRODUCTS.filter((p) => (p.labels || []).includes("Bestseller"));
    bestGrid.innerHTML = best.map(cardHtml).join("");
    $("#bestsellers").hidden = best.length === 0;
  }

  // ---------- Quick add (bag icon on cards) ----------
  function onCardClick(e) {
    const bag = e.target.closest(".quick-add");
    if (!bag) return;
    const p = PRODUCTS.find((x) => x.id === bag.closest(".card").dataset.id);
    if (p) openSizePane(p, bag);
  }
  [grid, bestGrid].forEach((g) => g && g.addEventListener("click", onCardClick));

  // ---------- Cart ----------
  let cart = load();

  function load() {
    try {
      const raw = JSON.parse(localStorage.getItem(CART_KEY)) || [];
      // Drop items whose product or size no longer exists
      return raw.filter((i) => {
        const p = PRODUCTS.find((x) => x.id === i.id);
        return p && p.options[i.opt] && i.qty > 0;
      });
    } catch {
      return [];
    }
  }
  function save() {
    try { localStorage.setItem(CART_KEY, JSON.stringify(cart)); } catch { /* storage unavailable */ }
    document.dispatchEvent(new Event("cart:change"));
  }
  function lineInfo(item) {
    const p = PRODUCTS.find((x) => x.id === item.id);
    const o = p.options[item.opt];
    return { p, o, total: o.price * item.qty };
  }

  function addToCart(p, opt) {
    const existing = cart.find((i) => i.id === p.id && i.opt === opt);
    if (existing) existing.qty += 1;
    else cart.push({ id: p.id, opt, qty: 1 });
    save();
    renderCart();
  }

  function renderCart() {
    const count = cart.reduce((n, i) => n + i.qty, 0);
    $("#cartCount").textContent = count;
    $("#cartEmpty").hidden = cart.length > 0;
    $("#checkout").hidden = cart.length === 0;

    const xIcon = `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M9 9l6 6M15 9l-6 6"/></svg>`;
    $("#cartList").innerHTML = cart
      .map((item, idx) => {
        const { p, o, total } = lineInfo(item);
        const name = escapeHtml(p.name);
        const media = p.image ? `<img src="${escapeHtml(p.image)}" alt="" loading="lazy">` : bottleSvg;
        return `
        <li class="cart-item">
          <a class="cart-thumb" href="${productUrl(p)}" tabindex="-1" aria-hidden="true">${media}</a>
          <div class="cart-info">
            <div class="cart-info-top">
              <div>
                <p class="cart-item-name"><a href="${productUrl(p)}">${name}</a></p>
                <p class="cart-item-meta">${escapeHtml(p.brand)}</p>
                <p class="cart-item-meta">${escapeHtml(sizeText(o.label))}</p>
              </div>
              <button class="remove-x" data-remove="${idx}" aria-label="Remove ${name}">${xIcon}</button>
            </div>
            <div class="cart-info-bottom">
              <div class="qty">
                <button data-qty="-1" data-idx="${idx}" aria-label="Decrease quantity">&minus;</button>
                <span>${item.qty}</span>
                <button data-qty="1" data-idx="${idx}" aria-label="Increase quantity">+</button>
              </div>
              <p class="cart-item-price">${money(total)}</p>
            </div>
          </div>
        </li>`;
      })
      .join("");

    const sum = cart.reduce((n, i) => n + lineInfo(i).total, 0);
    $("#cartTotal").textContent = money(sum);

    // Free-delivery line under the title
    const ship = $("#cartShip");
    const freeFrom = Number(S.freeDeliveryFrom) || 0;
    ship.hidden = cart.length === 0 || !freeFrom;
    if (!ship.hidden) {
      const ok = sum >= freeFrom;
      const icon = ok
        ? `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M7.5 12.5l3 3 6-6.5"/></svg>`
        : `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true"><path d="M2.5 6.5h11v9h-11zM13.5 9.5h4l3 3v3h-7"/><circle cx="6.5" cy="17" r="1.6"/><circle cx="17" cy="17" r="1.6"/></svg>`;
      ship.innerHTML = icon + `<span>${ok ? "Your order qualifies for free delivery" : `Add ${money(freeFrom - sum)} more for free delivery`}</span>`;
    }
  }

  $("#cartList").addEventListener("click", (e) => {
    const q = e.target.closest("[data-qty]");
    const r = e.target.closest("[data-remove]");
    if (q) {
      const item = cart[Number(q.dataset.idx)];
      item.qty += Number(q.dataset.qty);
      if (item.qty <= 0) cart.splice(Number(q.dataset.idx), 1);
    } else if (r) {
      cart.splice(Number(r.dataset.remove), 1);
    } else return;
    save();
    renderCart();
  });

  // Drawer open/close
  const drawer = $("#drawer");
  const overlay = $("#overlay");
  function openCart() {
    drawer.classList.add("is-open");
    drawer.setAttribute("aria-hidden", "false");
    overlay.hidden = false;
  }
  function closeCart() {
    drawer.classList.remove("is-open");
    drawer.setAttribute("aria-hidden", "true");
    overlay.hidden = true;
  }
  // ---------- Size pane (opened by the bag button on a card) ----------
  // Slides in from the right: photo, price, size buttons, link to the full page, Add to cart.
  const CONC = { EDT: "Eau de Toilette", EDP: "Eau de Parfum", Parfum: "Parfum", Extrait: "Extrait de Parfum" };
  const mlOf = (label) => {
    const set = /(\d+)\s*[×x]\s*(\d+(?:\.\d+)?)\s*ml/i.exec(label);
    if (set) return Number(set[1]) * Number(set[2]);
    const one = /(\d+(?:\.\d+)?)\s*ml/i.exec(label);
    return one ? Number(one[1]) : 0;
  };
  let pane = null, paneProduct = null, paneOpt = 0, paneReturn = null;
  function buildPane() {
    pane = document.createElement("aside");
    pane.className = "drawer size-pane";
    pane.id = "sizePane";
    pane.setAttribute("role", "dialog");
    pane.setAttribute("aria-modal", "true");
    pane.setAttribute("aria-labelledby", "spName");
    pane.setAttribute("aria-hidden", "true");
    pane.innerHTML = `
      <div class="sp-head">
        <div>
          <p class="card-brand" id="spBrand"></p>
          <h2 class="sp-name" id="spName"></h2>
          <p class="sp-sub" id="spSub"></p>
        </div>
        <button type="button" class="close-round" id="spClose" aria-label="Close">
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>
        </button>
      </div>
      <div class="sp-body">
        <div class="sp-media" id="spMedia"></div>
        <div class="sp-price-row"><span class="sp-price" id="spPrice"></span><span class="sp-per" id="spPer"></span></div>
        <p class="sp-label" id="spSizeLabel">Size</p>
        <div class="sp-sizes" id="spSizes" role="radiogroup" aria-labelledby="spSizeLabel"></div>
        <a class="sp-details" id="spDetails" href="#">View full details</a>
      </div>
      <div class="sp-foot">
        <button type="button" class="btn btn-primary btn-block cart-checkout" id="spAdd">Add to cart</button>
      </div>`;
    document.body.appendChild(pane);
    pane.querySelector("#spClose").addEventListener("click", () => closeSizePane());
    pane.querySelector("#spSizes").addEventListener("click", (e) => {
      const b = e.target.closest("[data-opt]");
      if (b) selectSize(Number(b.dataset.opt));
    });
    pane.querySelector("#spSizes").addEventListener("keydown", (e) => {
      const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
      if (!d || !paneProduct) return;
      e.preventDefault();
      const n = paneProduct.options.length;
      selectSize((paneOpt + d + n) % n);
      pane.querySelector(`[data-opt="${paneOpt}"]`).focus();
    });
    pane.querySelector("#spAdd").addEventListener("click", () => {
      if (!paneProduct) return;
      addToCart(paneProduct, paneOpt);
      closeSizePane(false);
      openCart();
    });
  }
  function selectSize(i) {
    paneOpt = i;
    const o = paneProduct.options[i];
    pane.querySelectorAll("#spSizes [data-opt]").forEach((b) => {
      const on = Number(b.dataset.opt) === i;
      b.classList.toggle("is-on", on);
      b.setAttribute("aria-checked", String(on));
      b.tabIndex = on ? 0 : -1;
    });
    $("#spPrice").textContent = money(o.price);
    const ml = mlOf(o.label);
    $("#spPer").textContent = ml ? `${money(Math.round(o.price / ml))} / ml` : "";
    $("#spSizeLabel").textContent = `Size: ${sizeText(o.label)}`;
  }
  function openSizePane(p, from) {
    if (!pane) buildPane();
    paneProduct = p;
    paneReturn = from || null;
    $("#spBrand").textContent = p.brand;
    $("#spName").textContent = p.name;
    $("#spSub").textContent = p.kind === "set" ? `${(p.items || []).length} perfumes` : CONC[p.concentration] || p.concentration || "";
    $("#spMedia").innerHTML = p.image ? `<img src="${escapeHtml(p.image)}" alt="${escapeHtml(p.brand + " " + p.name)}">` : bottleSvg;
    $("#spSizes").innerHTML = p.options
      .map((o, i) => `<button type="button" role="radio" data-opt="${i}">${escapeHtml(sizeText(o.label))}</button>`)
      .join("");
    $("#spDetails").href = productUrl(p);
    selectSize(0);
    pane.scrollTop = 0;
    pane.querySelector(".sp-body").scrollTop = 0;
    void pane.offsetWidth; // let the slide-in animate on first open
    pane.classList.add("is-open");
    pane.setAttribute("aria-hidden", "false");
    overlay.hidden = false;
    pane.querySelector("#spSizes .is-on").focus();
  }
  function closeSizePane(restoreFocus = true) {
    if (!pane || !pane.classList.contains("is-open")) return;
    pane.classList.remove("is-open");
    pane.setAttribute("aria-hidden", "true");
    overlay.hidden = true;
    if (restoreFocus && paneReturn) paneReturn.focus();
  }

  $("#cartOpen").addEventListener("click", openCart);
  $("#cartClose").addEventListener("click", closeCart);
  const closePanels = () => {
    closeCart();
    closeSizePane();
    if (window.closeFilter) window.closeFilter();
  };
  overlay.addEventListener("click", closePanels);
  document.addEventListener("keydown", (e) => e.key === "Escape" && closePanels());

  // ---------- Toast ----------
  let toastTimer;
  function toast(text) {
    const t = $("#toast");
    t.textContent = text;
    t.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove("is-visible"), 2200);
  }

  // ---------- Header: menu ----------
  const header = $("#siteHeader");
  const menu = $("#menu");
  const menuBtn = $("#menuBtn");
  const shopToggle = $("#shopToggle");
  const shopSub = $("#shopSub");
  function setSub(open) {
    shopSub.classList.toggle("is-open", open);
    shopToggle.setAttribute("aria-expanded", String(open));
  }
  shopToggle.addEventListener("click", () => setSub(!shopSub.classList.contains("is-open")));
  // Already on the shop page: apply the filter in place instead of reloading
  shopSub.addEventListener("click", (e) => {
    const a = e.target.closest("a[data-filter]");
    if (!a || !onShopPage) return;
    e.preventDefault();
    applyFilter(a.dataset.filter);
    history.replaceState(null, "", a.getAttribute("href"));
    setMenu(false);
    scrollTo(0, 0);
  });

  function setMenu(open) {
    if (!open) setSub(false);
    menu.classList.toggle("is-open", open);
    menuBtn.setAttribute("aria-expanded", String(open));
    menuBtn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    header.classList.toggle("menu-open", open);
  }
  menuBtn.addEventListener("click", () => setMenu(!menu.classList.contains("is-open")));
  menu.addEventListener("click", (e) => e.target.closest("a") && setMenu(false));

  // ---------- Announcement bar (home page) ----------
  // Up to 3 messages from config.js. Each shows for 5 seconds while its line fills,
  // then slides to the next. Arrows step through them; the pause button stops the rotation.
  const annBox = $("#announce");
  const annList = ((S.announcements || []).filter((a) => a && a.text)).slice(0, 3);
  if (annBox && annList.length) {
    const fill = (t) => escapeHtml(t.replace("{freeDeliveryFrom}", money(S.freeDeliveryFrom || 0)));
    const chev = (d) => `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="${d}"/></svg>`;
    const many = annList.length > 1;
    annBox.innerHTML = `
      <div class="container ann-inner">
        <div class="ann-main">
          ${many ? `<button type="button" class="ann-arrow" data-step="-1" aria-label="Previous message">${chev("m15 6-6 6 6 6")}</button>` : ""}
          <div class="ann-track">
            ${annList.map((a, i) => {
              const body = a.link ? `<a href="${escapeHtml(a.link)}">${fill(a.text)}</a>` : `<span>${fill(a.text)}</span>`;
              return `<p class="ann-msg${i === 0 ? " is-active" : ""}" ${i === 0 ? "" : 'aria-hidden="true"'}>${body}</p>`;
            }).join("")}
          </div>
          ${many ? `<button type="button" class="ann-arrow" data-step="1" aria-label="Next message">${chev("m9 6 6 6-6 6")}</button>` : ""}
        </div>
        ${many ? `
        <div class="ann-ctrl">
          <button type="button" class="ann-pause" aria-label="Pause messages" aria-pressed="false">
            <svg class="i-pause" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M9 5v14M15 5v14"/></svg>
            <svg class="i-play" viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true"><path d="M8 5.5v13l11-6.5z"/></svg>
          </button>
          <div class="ann-dots">
            ${annList.map((_, i) => `<button type="button" class="ann-dot${i === 0 ? " is-active" : ""}" data-go="${i}" aria-label="Show message ${i + 1}"><span></span></button>`).join("")}
          </div>
        </div>` : ""}
      </div>`;
    annBox.hidden = false;

    if (many) {
      const msgs = [...annBox.querySelectorAll(".ann-msg")];
      const dots = [...annBox.querySelectorAll(".ann-dot")];
      const pauseBtn = annBox.querySelector(".ann-pause");
      let cur = 0;
      let paused = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

      const show = (next, dir) => {
        if (next === cur) return;
        const from = msgs[cur], to = msgs[next];
        msgs.forEach((m) => m.classList.remove("from-left", "from-right", "to-left", "to-right"));
        from.classList.remove("is-active");
        from.classList.add(dir > 0 ? "to-left" : "to-right");
        from.setAttribute("aria-hidden", "true");
        to.classList.add(dir > 0 ? "from-right" : "from-left");
        void to.offsetWidth; // start the slide from the side
        to.classList.add("is-active");
        to.classList.remove("from-left", "from-right");
        to.removeAttribute("aria-hidden");
        dots[cur].classList.remove("is-active");
        dots[next].classList.add("is-active"); // its progress line starts again from empty
        cur = next;
      };
      const step = (d) => show((cur + d + msgs.length) % msgs.length, d);

      dots.forEach((dot) => dot.querySelector("span").addEventListener("animationend", () => step(1)));
      annBox.addEventListener("click", (e) => {
        const arrow = e.target.closest("[data-step]");
        const dot = e.target.closest("[data-go]");
        if (arrow) step(Number(arrow.dataset.step));
        else if (dot) { const n = Number(dot.dataset.go); show(n, n > cur ? 1 : -1); }
      });
      const setPaused = (p) => {
        paused = p;
        annBox.classList.toggle("is-paused", p);
        pauseBtn.setAttribute("aria-pressed", String(p));
        pauseBtn.setAttribute("aria-label", p ? "Play messages" : "Pause messages");
      };
      pauseBtn.addEventListener("click", () => setPaused(!paused));
      setPaused(paused);
    }
  }

  // ---------- Header: logo monogram ----------
  // When the menu opens, "ARDY" turns into the RD monogram: A and Y fade away, the R flips
  // to face left and slides up to the D, leaving a small gap between them.
  // The positions are measured from the real letter shapes, so the gap stays even at any size.
  const logo = $("#logo");
  function fitMonogram() {
    const r = logo && logo.querySelector(".lg-r");
    const d = logo && logo.querySelector(".lg-d");
    if (!r || !d) return;
    const c = document.createElement("canvas").getContext("2d");
    c.font = getComputedStyle(r).font;
    const mR = c.measureText("R"), mD = c.measureText("D");
    const rL = mR.actualBoundingBoxLeft, rR = mR.actualBoundingBoxRight; // ink extents from the text origin
    const dL = mD.actualBoundingBoxLeft, dR = mD.actualBoundingBoxRight;
    const wR = rL + rR, wD = dL + dR;
    const gap = parseFloat(getComputedStyle(r).fontSize) * 0.08; // small space between the two letters

    // Place the pair so the monogram sits where the centre of "ARDY" was
    const a = logo.querySelector(".lg-a"), y = logo.querySelector(".lg-y");
    const mA = c.measureText("A"), mY = c.measureText("Y");
    const left = a.offsetLeft - mA.actualBoundingBoxLeft;
    const right = y.offsetLeft + mY.actualBoundingBoxRight;
    const centre = (left + right) / 2;
    const union = wR + gap + wD;
    const rInkNow = r.offsetLeft - rL, dInkNow = d.offsetLeft - dL;
    const rInkTarget = centre - union / 2, dInkTarget = rInkTarget + wR + gap;
    logo.style.setProperty("--r-origin", `${(rR - rL) / 2}px`); // flip around the R's own ink centre
    logo.style.setProperty("--r-shift", `${rInkTarget - rInkNow}px`);
    logo.style.setProperty("--d-shift", `${dInkTarget - dInkNow}px`);
  }
  if (logo) {
    fitMonogram();
    if (document.fonts) document.fonts.ready.then(fitMonogram);
    let ft;
    window.addEventListener("resize", () => { clearTimeout(ft); ft = setTimeout(fitMonogram, 150); });
  }

  // ---------- Header: search ----------
  const searchInput = $("#search");
  const results = $("#searchResults");
  const searchMatches = (q) => {
    q = q.trim().toLowerCase();
    return q ? PRODUCTS.filter((p) => `${p.brand} ${p.name} ${p.notes}`.toLowerCase().includes(q)) : [];
  };
  function renderResults() {
    const q = searchInput.value.trim();
    if (!q) {
      results.hidden = true;
      return;
    }
    const list = searchMatches(q);
    results.innerHTML = list.length
      ? list
          .slice(0, 6)
          .map(
            (p) => `<a href="${productUrl(p)}"><span class="sr-brand">${escapeHtml(p.brand)}</span>${escapeHtml(p.name)}</a>`
          )
          .join("")
      : `<p class="sr-empty">No perfumes found</p>`;
    results.hidden = false;
  }
  function setQuery(q) {
    if (!grid) return;
    query = q;
    renderGrid();
  }
  searchInput.addEventListener("input", () => {
    renderResults();
    setQuery(searchInput.value);
  });
  searchInput.addEventListener("focus", renderResults);
  $("#headerSearch").addEventListener("submit", (e) => {
    e.preventDefault();
    const q = searchInput.value.trim();
    if (!q) return;
    const list = searchMatches(q);
    if (list.length === 1) location.href = productUrl(list[0]);
    else if (onShopPage) {
      results.hidden = true;
      searchInput.blur();
      scrollTo(0, 0);
    } else location.href = `shop.html?q=${encodeURIComponent(q)}`;
  });
  $("#searchToggle").addEventListener("click", () => {
    const open = header.classList.toggle("search-open");
    $("#searchToggle").setAttribute("aria-expanded", String(open));
    if (open) searchInput.focus();
  });
  const clearBtn = $("#clearSearch");
  if (clearBtn)
    clearBtn.addEventListener("click", () => {
      searchInput.value = "";
      results.hidden = true;
      query = "";
      clearFilters();
    });

  // Close menu / results when clicking elsewhere or pressing Escape
  document.addEventListener("click", (e) => {
    if (!e.target.closest("#headerSearch")) results.hidden = true;
    if (!e.target.closest("#menu, #menuBtn")) setMenu(false);
  });
  document.addEventListener("keydown", (e) => {
    if (e.key !== "Escape") return;
    results.hidden = true;
    setMenu(false);
  });

  // Search passed from another page: index.html?q=...
  const params = new URLSearchParams(location.search);
  if (grid && (params.get("filter") || params.get("type"))) {
    applyFilter(params.get("filter"));
    if (["decant", "bottle", "set"].includes(params.get("type"))) sel.type.add(params.get("type"));
  }
  const initialQ = new URLSearchParams(location.search).get("q");
  if (grid && initialQ) {
    searchInput.value = initialQ;
    query = initialQ;
  }

  // Shared helpers for other pages (e.g. product.js)
  // Cart access for the checkout page
  const cartApi = {
    items: () => cart.map((item, idx) => ({ ...item, idx, ...lineInfo(item) })),
    subtotal: () => cart.reduce((n, i) => n + lineInfo(i).total, 0),
    setQty(idx, qty) {
      if (!cart[idx]) return;
      if (qty <= 0) cart.splice(idx, 1);
      else cart[idx].qty = qty;
      save();
      renderCart();
    },
    clear() {
      cart = [];
      save();
      renderCart();
    },
  };
  window.ARDY = { sizeText, money, waLink, escapeHtml, bottleSvg, addToCart, toast, openCart, cart: cartApi };

  if (grid) renderGrid();
  renderCart();
})();
