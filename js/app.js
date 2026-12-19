(function () {
  const S = window.STORE;
  const PRODUCTS = window.PRODUCTS || [];
  const CART_KEY = "ardy-cart";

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
  $("#footerWhatsapp").href = `https://wa.me/${S.whatsapp}`;
  $("#footerInstagram").href = `https://instagram.com/${S.instagram}`;
  $("#year").textContent = new Date().getFullYear();

  // ---------- Products ----------
  const bottleSvg = `<svg class="bottle" viewBox="0 0 60 100" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
    <rect x="24" y="4" width="12" height="10" rx="1"/><rect x="20" y="14" width="20" height="8" rx="1"/>
    <rect x="8" y="22" width="44" height="72" rx="8"/><line x1="16" y1="62" x2="44" y2="62"/></svg>`;

  const productUrl = (p) => `product.html?id=${encodeURIComponent(p.id)}`;
  const grid = $("#grid");

  let filter = "all";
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
    const sizes = p.options
      .map((o, i) => `<button type="button" data-opt="${i}"><span>${escapeHtml(o.label)}</span><span>${money(o.price)}</span></button>`)
      .join("");
    return `
      <article class="card" data-id="${escapeHtml(p.id)}">
        <a class="card-media" href="${productUrl(p)}" aria-label="${title}: details">
          ${media}
          ${p.soldOut ? '<span class="badge sold">Sold out</span>' : ""}
        </a>
        <div class="card-body">
          <div class="card-row">
            <div>
              <p class="card-brand">${escapeHtml(p.brand)}</p>
              <h3 class="card-name"><a href="${productUrl(p)}">${escapeHtml(p.name)}</a></h3>
            </div>
            <button type="button" class="quick-add" aria-label="Add ${title} to cart" aria-expanded="false" ${p.soldOut ? "disabled" : ""}>${bagPlus}</button>
          </div>
          <p class="card-notes">${escapeHtml(niceNotes(p.notes))}</p>
          <div class="card-row card-foot">
            <span class="card-price">${p.soldOut ? "Sold out" : `From ${money(from)}`}</span>
            <span class="card-sizes">${n} ${n === 1 ? "size" : "sizes"}</span>
          </div>
          <div class="size-pop" role="group" aria-label="Choose a size" hidden>${sizes}</div>
        </div>
      </article>`;
  }

  function applyFilter(f) {
    if (!["all", "men", "women", "unisex"].includes(f)) f = "all";
    filter = f;
    document.querySelectorAll(".chip").forEach((c) => c.classList.toggle("is-active", c.dataset.filter === f));
    if (grid) renderGrid();
  }

  function renderGrid() {
    const q = query.trim().toLowerCase();
    const list = PRODUCTS.filter(
      (p) =>
        (filter === "all" || p.gender === filter) &&
        (!q || `${p.name} ${p.brand} ${p.notes}`.toLowerCase().includes(q))
    );
    $("#grid").innerHTML = list.map(cardHtml).join("");
    $("#empty").hidden = list.length > 0;
  }

  if (grid) {
  document.querySelectorAll(".chip").forEach((chip) =>
    chip.addEventListener("click", () => applyFilter(chip.dataset.filter))
  );
  function closePops(except) {
    grid.querySelectorAll(".size-pop").forEach((pop) => {
      if (pop === except) return;
      pop.hidden = true;
      pop.closest(".card").querySelector(".quick-add").setAttribute("aria-expanded", "false");
    });
  }
  grid.addEventListener("click", (e) => {
    const card = e.target.closest(".card");
    if (!card) return;
    const pop = card.querySelector(".size-pop");
    const bag = e.target.closest(".quick-add");
    const size = e.target.closest("[data-opt]");
    if (bag) {
      closePops(pop);
      pop.hidden = !pop.hidden;
      bag.setAttribute("aria-expanded", String(!pop.hidden));
      if (!pop.hidden) pop.querySelector("button").focus();
    } else if (size) {
      const p = PRODUCTS.find((x) => x.id === card.dataset.id);
      const i = Number(size.dataset.opt);
      addToCart(p, i);
      toast(`Added: ${p.name} (${p.options[i].label})`);
      closePops();
    }
  });
  document.addEventListener("click", (e) => {
    if (!e.target.closest(".quick-add, .size-pop")) closePops();
  });
  document.addEventListener("keydown", (e) => e.key === "Escape" && closePops());
  }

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

    $("#cartList").innerHTML = cart
      .map((item, idx) => {
        const { p, o, total } = lineInfo(item);
        return `
        <li class="cart-item">
          <div>
            <p class="cart-item-name">${escapeHtml(p.name)}</p>
            <p class="cart-item-meta">${escapeHtml(p.brand)} · ${escapeHtml(o.label)}</p>
            <div class="qty">
              <button data-qty="-1" data-idx="${idx}" aria-label="Decrease quantity">&minus;</button>
              <span>${item.qty}</span>
              <button data-qty="1" data-idx="${idx}" aria-label="Increase quantity">+</button>
            </div>
          </div>
          <div style="display:flex;flex-direction:column;justify-content:space-between">
            <p class="cart-item-price">${money(total)}</p>
            <button class="remove" data-remove="${idx}">Remove</button>
          </div>
        </li>`;
      })
      .join("");

    const sum = cart.reduce((n, i) => n + lineInfo(i).total, 0);
    $("#cartTotal").textContent = money(sum);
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

  $("#cartClear").addEventListener("click", () => {
    cart = [];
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
  $("#cartOpen").addEventListener("click", openCart);
  $("#cartClose").addEventListener("click", closeCart);
  overlay.addEventListener("click", closeCart);
  document.addEventListener("keydown", (e) => e.key === "Escape" && closeCart());

  $("#orderForm").addEventListener("input", () => ($("#formError").hidden = true));

  // Order form -> WhatsApp
  $("#orderForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const f = e.target;
    const data = Object.fromEntries(new FormData(f).entries());
    const required = ["name", "phone", "city", "address"];
    const missing = required.some((k) => !String(data[k] || "").trim());
    $("#formError").hidden = !missing;
    if (missing || cart.length === 0) return;

    const lines = cart.map((item) => {
      const { p, o, total } = lineInfo(item);
      return `- ${p.brand} ${p.name} (${o.label}) x${item.qty} = ${money(total)}`;
    });
    const sum = cart.reduce((n, i) => n + lineInfo(i).total, 0);
    const msg = [
      `New order for ${S.name}`,
      "",
      ...lines,
      "",
      `Subtotal: ${money(sum)}`,
      "Payment: Cash on delivery",
      "",
      `Name: ${data.name.trim()}`,
      `Phone: ${data.phone.trim()}`,
      `City: ${data.city.trim()}`,
      `Address: ${data.address.trim()}`,
      data.note && data.note.trim() ? `Note: ${data.note.trim()}` : "",
    ]
      .filter((l, i, arr) => !(l === "" && i === arr.length - 1))
      .join("\n");

    window.open(waLink(msg), "_blank", "noopener");
    toast("Order opened in WhatsApp. Press send to confirm.");
  });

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
  // On the home page, apply the filter in place instead of reloading
  shopSub.addEventListener("click", (e) => {
    const a = e.target.closest("a[data-filter]");
    if (!a || !grid) return;
    e.preventDefault();
    applyFilter(a.dataset.filter);
    const url = a.dataset.filter === "all" ? "#shop" : `?filter=${a.dataset.filter}#shop`;
    history.replaceState(null, "", url);
    setMenu(false);
    $("#shop").scrollIntoView();
  });

  function setMenu(open) {
    if (!open) setSub(false);
    menu.classList.toggle("is-open", open);
    menuBtn.setAttribute("aria-expanded", String(open));
    menuBtn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  }
  menuBtn.addEventListener("click", () => setMenu(!menu.classList.contains("is-open")));
  menu.addEventListener("click", (e) => e.target.closest("a") && setMenu(false));

  // ---------- Header: search ----------
  const searchInput = $("#search");
  const results = $("#searchResults");
  const matches = (q) => {
    q = q.trim().toLowerCase();
    return q ? PRODUCTS.filter((p) => `${p.brand} ${p.name} ${p.notes}`.toLowerCase().includes(q)) : [];
  };
  function renderResults() {
    const q = searchInput.value.trim();
    if (!q) {
      results.hidden = true;
      return;
    }
    const list = matches(q);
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
    const list = matches(q);
    if (list.length === 1) location.href = productUrl(list[0]);
    else if (grid) {
      results.hidden = true;
      searchInput.blur();
      $("#shop").scrollIntoView();
    } else location.href = `index.html?q=${encodeURIComponent(q)}#shop`;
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
      setQuery("");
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
  const initialFilter = new URLSearchParams(location.search).get("filter");
  if (grid && initialFilter) applyFilter(initialFilter);
  const initialQ = new URLSearchParams(location.search).get("q");
  if (grid && initialQ) {
    searchInput.value = initialQ;
    query = initialQ;
  }

  // Shared helpers for other pages (e.g. product.js)
  window.ARDY = { money, waLink, escapeHtml, bottleSvg, addToCart, toast, openCart };

  if (grid) renderGrid();
  renderCart();
})();
