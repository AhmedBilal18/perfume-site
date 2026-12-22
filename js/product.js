(function () {
  const S = window.STORE;
  const { sizeText, money, waLink, escapeHtml, bottleSvg, addToCart, openCart } = window.ARDY;
  const $ = (sel) => document.querySelector(sel);

  const LONGEVITY = ["Very weak", "Weak", "Moderate", "Long lasting", "Eternal"];
  const SILLAGE = ["Intimate", "Moderate", "Strong", "Enormous"];
  const SEASONS = ["spring", "summer", "fall", "winter"];
  const TIMES = ["day", "night"];
  const CONC = { EDT: "Eau de Toilette", EDP: "Eau de Parfum", Parfum: "Parfum", Extrait: "Extrait de Parfum" };
  const GENDER = { men: "For Him", women: "For Her", unisex: "Unisex" };
  const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
  // "5 ml decant" -> 5, "4 × 10 ml" -> 40
  const mlOf = (label) => {
    const set = /(\d+)\s*[×x]\s*(\d+(?:\.\d+)?)\s*ml/i.exec(label);
    if (set) return Number(set[1]) * Number(set[2]);
    const one = /(\d+(?:\.\d+)?)\s*ml/i.exec(label);
    return one ? Number(one[1]) : 0;
  };

  const id = new URLSearchParams(location.search).get("id");
  const p = (window.PRODUCTS || []).find((x) => x.id === id);

  if (!p) {
    document.querySelector(".product-top").hidden = true;
    $("#pNotFound").hidden = false;
    return;
  }

  const isSet = p.kind === "set";
  const d = p.details || {};
  document.title = `${isSet ? "" : p.brand + " "}${p.name} | ${S.name}`;

  // ---------- Top: photo, name, description ----------
  $("#pMedia").innerHTML = p.image
    ? `<img src="${escapeHtml(p.image)}" alt="${escapeHtml(p.brand + " " + p.name)}">`
    : bottleSvg;
  $("#pBrand").textContent = p.brand;
  $("#pName").textContent = p.name;
  $("#pConc").textContent = isSet ? `${(p.items || []).length} perfumes` : CONC[p.concentration] || p.concentration || "";
  $("#pFamily").textContent = (p.family || []).join(" / ");
  $("#pDesc").textContent = d.description || p.notes || "";
  $("#pMeta").textContent = [p.gender ? GENDER[p.gender] || cap(p.gender) : "", d.year ? `Launched ${d.year}` : ""].filter(Boolean).join(" · ");
  ["#pConc", "#pFamily", "#pDesc", "#pMeta"].forEach((s) => ($(s).hidden = !$(s).textContent));

  // ---------- Sizes, price, add to cart ----------
  let opt = 0;
  $("#pSizes").innerHTML = p.options
    .map((o, i) => `<button type="button" role="radio" data-opt="${i}">${escapeHtml(sizeText(o.label))}</button>`)
    .join("");
  function select(i) {
    opt = i;
    const o = p.options[i];
    document.querySelectorAll("#pSizes [data-opt]").forEach((b) => {
      const on = Number(b.dataset.opt) === i;
      b.classList.toggle("is-on", on);
      b.setAttribute("aria-checked", String(on));
      b.tabIndex = on ? 0 : -1;
    });
    $("#pPrice").textContent = money(o.price);
    const ml = mlOf(o.label);
    $("#pPer").textContent = ml ? `${money(Math.round(o.price / ml))} / ml` : "";
    $("#pSizeLabel").textContent = `Size: ${sizeText(o.label)}`;
  }
  $("#pSizes").addEventListener("click", (e) => {
    const b = e.target.closest("[data-opt]");
    if (b) select(Number(b.dataset.opt));
  });
  $("#pSizes").addEventListener("keydown", (e) => {
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
    if (!step) return;
    e.preventDefault();
    select((opt + step + p.options.length) % p.options.length);
    $(`#pSizes [data-opt="${opt}"]`).focus();
  });
  select(0);

  if (p.soldOut) {
    document.querySelectorAll("#pSizes button, #pAdd, #pWa").forEach((el) => (el.disabled = true));
    $("#pSold").hidden = false;
  }

  $("#pAdd").addEventListener("click", () => {
    addToCart(p, opt);
    openCart();
  });
  $("#pWa").addEventListener("click", () => {
    const o = p.options[opt];
    const inside = isSet ? `\n${p.items.map((i) => `  • ${i.name}${i.size ? ` (${i.size})` : ""}`).join("\n")}` : "";
    const msg = `Hi ${S.name}, I'd like to order:\n${isSet ? "" : p.brand + " "}${p.name} (${sizeText(o.label)}) - ${money(o.price)}${inside}\n\nIs it available?`;
    window.open(waLink(msg), "_blank", "noopener");
  });

  // ---------- Perks (all from config.js, so they stay true) ----------
  const icon = (path) => `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true">${path}</svg>`;
  const perks = [];
  if (S.freeDeliveryFrom) {
    perks.push([
      icon('<path d="M12 3 3.5 7.5v9L12 21l8.5-4.5v-9L12 3Z"/><path d="M3.5 7.5 12 12l8.5-4.5M12 12v9"/>'),
      `Complimentary delivery on orders of ${money(S.freeDeliveryFrom)} or more.`,
    ]);
  }
  // e.g. "Cash on delivery, JazzCash, Easypaisa or bank transfer." (brand names keep their capitals)
  const pays = (S.payments || []).map((m, i) => (i > 0 && m.label.includes(" ") ? m.label.toLowerCase() : m.label));
  if (pays.length) {
    const list = pays.length > 1 ? `${pays.slice(0, -1).join(", ")} or ${pays[pays.length - 1]}` : pays[0];
    perks.push([icon('<rect x="3" y="6" width="18" height="12" rx="2"/><path d="M3 10h18M7 15h3"/>'), `${list}.`]);
  }
  perks.push([
    icon('<path d="M20 12a8 8 0 0 1-11.6 7.1L4 20l1-4.2A8 8 0 1 1 20 12Z"/>'),
    `Questions? <a href="${waLink(`Hi ${S.name}, I have a question about ${isSet ? "" : p.brand + " "}${p.name}.`)}" target="_blank" rel="noopener">Message us on WhatsApp</a>.`,
  ]);
  $("#pPerks").innerHTML = perks.map(([ic, text]) => `<li>${ic}<span>${text}</span></li>`).join("");

  // ---------- Panels ----------
  if (isSet) {
    $("#accInside").hidden = false;
    $("#pInsideList").innerHTML = (p.items || [])
      .map((i) => {
        const name = i.ref
          ? `<a href="product.html?id=${encodeURIComponent(i.ref.id)}"><span class="card-brand">${escapeHtml(i.ref.brand)}</span>${escapeHtml(i.ref.name)}</a>`
          : `<span>${escapeHtml(i.name)}</span>`;
        const notes = i.ref && i.ref.notes ? `<span class="inside-notes">${escapeHtml(i.ref.notes)}</span>` : "";
        return `<li><div class="inside-name">${name}${notes}</div><span class="inside-size">${escapeHtml(i.size)}</span></li>`;
      })
      .join("");
    return;
  }
  if (!p.details) return;

  const pyr = d.pyramid || {};
  const rows = [
    ["Top", pyr.top, "First impression"],
    ["Heart", pyr.heart, "After 15–30 minutes"],
    ["Base", pyr.base, "What lasts on skin"],
  ].filter(([, list]) => list && list.length);
  if (rows.length) {
    $("#accNotes").hidden = false;
    $("#pPyramid").innerHTML = rows
      .map(
        ([label, list, hint]) => `
        <div class="pyramid-row">
          <dt>${label}<span>${hint}</span></dt>
          <dd>${list.map(escapeHtml).join(", ")}</dd>
        </div>`
      )
      .join("");
  }

  if ((d.seasons || []).length || (d.time || []).length) {
    $("#accWorn").hidden = false;
    const tags = (all, on) => all.map((x) => `<span class="tag ${on.includes(x) ? "is-on" : ""}">${cap(x)}</span>`).join("");
    $("#pSeasons").innerHTML = tags(SEASONS, d.seasons || []);
    $("#pTime").innerHTML = tags(TIMES, d.time || []);
  }

  if (d.longevity || d.sillage) {
    $("#accPerf").hidden = false;
    const meter = (label, value, scale) => {
      if (!value) return "";
      const segs = scale.map((_, i) => `<span class="${i < value ? "is-on" : ""}"></span>`).join("");
      return `
        <div class="meter">
          <div class="meter-head"><span>${label}</span><strong>${scale[value - 1]}</strong></div>
          <div class="meter-bar" style="--n:${scale.length}" role="img" aria-label="${label}: ${scale[value - 1]}">${segs}</div>
        </div>`;
    };
    $("#pPerf").innerHTML = meter("Longevity", d.longevity, LONGEVITY) + meter("Sillage", d.sillage, SILLAGE);
    $("#pPerfNote").textContent = "Sillage is how far the scent projects around you. Performance varies with skin and weather.";
  }
})();
