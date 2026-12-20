(function () {
  const S = window.STORE;
  const { money, waLink, escapeHtml, bottleSvg, addToCart, toast } = window.ARDY;
  const $ = (sel) => document.querySelector(sel);

  const LONGEVITY = ["Very weak", "Weak", "Moderate", "Long lasting", "Eternal"];
  const SILLAGE = ["Intimate", "Moderate", "Strong", "Enormous"];
  const SEASONS = ["spring", "summer", "fall", "winter"];
  const TIMES = ["day", "night"];
  const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);

  const id = new URLSearchParams(location.search).get("id");
  const p = (window.PRODUCTS || []).find((x) => x.id === id);

  if (!p) {
    document.querySelector(".product-top").hidden = true;
    $("#pNotFound").hidden = false;
    return;
  }

  document.title = `${p.brand} ${p.name} | ${S.name}`;
  const d = p.details || {};

  // Top section
  $("#pMedia").innerHTML = p.image
    ? `<img src="${escapeHtml(p.image)}" alt="${escapeHtml(p.brand + " " + p.name)}">`
    : bottleSvg;
  $("#pBrand").textContent = p.brand;
  $("#pName").textContent = p.name;
  const isSet = p.kind === "set";
  const genderLabel = p.gender ? { men: "For Him", women: "For Her", unisex: "Unisex" }[p.gender] || cap(p.gender) : "";
  $("#pMeta").textContent = [genderLabel, d.year ? `Launched ${d.year}` : ""].filter(Boolean).join(" · ");
  if (isSet) document.querySelector('label[for="pSize"]').textContent = "Set";
  $("#pDesc").textContent = d.description || p.notes;

  const select = $("#pSize");
  select.innerHTML = p.options.map((o, i) => `<option value="${i}">${escapeHtml(o.label)}</option>`).join("");
  const opt = () => p.options[Number(select.value)];
  const showPrice = () => ($("#pPrice").textContent = money(opt().price));
  select.addEventListener("change", showPrice);
  showPrice();

  if (p.soldOut) {
    [select, $("#pAdd"), $("#pWa")].forEach((el) => (el.disabled = true));
    $("#pSold").hidden = false;
  }

  $("#pAdd").addEventListener("click", () => {
    addToCart(p, Number(select.value));
    toast(`Added: ${p.name} (${opt().label})`);
  });
  $("#pWa").addEventListener("click", () => {
    const o = opt();
    const inside = isSet ? `\n${p.items.map((i) => `  • ${i.name}${i.size ? ` (${i.size})` : ""}`).join("\n")}` : "";
    const msg = `Hi ${S.name}, I'd like to order:\n${isSet ? "" : p.brand + " "}${p.name} (${o.label}) - ${money(o.price)}${inside}\n\nIs it available?`;
    window.open(waLink(msg), "_blank", "noopener");
  });

  // Decant set: list the perfumes inside instead of notes and performance
  if (isSet) {
    $("#pInside").hidden = false;
    $("#pInsideList").innerHTML = p.items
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

  // Details (only if this perfume has them)
  if (!p.details) return;
  $("#pDetails").hidden = false;

  const pyr = d.pyramid || {};
  $("#pPyramid").innerHTML = [
    ["Top", pyr.top, "First impression"],
    ["Heart", pyr.heart, "After 15–30 minutes"],
    ["Base", pyr.base, "What lasts on skin"],
  ]
    .filter(([, list]) => list && list.length)
    .map(
      ([label, list, hint]) => `
      <div class="pyramid-row">
        <dt>${label}<span>${hint}</span></dt>
        <dd>${list.map(escapeHtml).join(", ")}</dd>
      </div>`
    )
    .join("");

  const tags = (all, on) =>
    all.map((x) => `<span class="tag ${on.includes(x) ? "is-on" : ""}">${cap(x)}</span>`).join("");
  $("#pSeasons").innerHTML = tags(SEASONS, d.seasons || []);
  $("#pTime").innerHTML = tags(TIMES, d.time || []);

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
  $("#pPerfNote").textContent =
    "Sillage is how far the scent projects around you. Performance varies with skin and weather.";
})();
