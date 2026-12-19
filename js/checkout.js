(function () {
  const S = window.STORE;
  const { money, waLink, escapeHtml, cart } = window.ARDY;
  const $ = (sel) => document.querySelector(sel);
  const form = $("#checkoutForm");

  // ---------- Order summary ----------
  function render() {
    const items = cart.items();
    const empty = items.length === 0;
    if (!$("#coDone").hidden) return; // keep the confirmation screen as is
    $("#coEmpty").hidden = !empty;
    $("#coMain").hidden = empty;
    if (empty) return;

    $("#coItems").innerHTML = items
      .map(
        (it) => `
      <li class="co-item">
        <div class="co-item-info">
          <a href="product.html?id=${encodeURIComponent(it.p.id)}" class="co-item-name">${escapeHtml(it.p.name)}</a>
          <span class="muted small">${escapeHtml(it.p.brand)} · ${escapeHtml(it.o.label)}</span>
          <div class="co-item-actions">
            <div class="qty">
              <button type="button" data-idx="${it.idx}" data-step="-1" aria-label="Decrease quantity">&minus;</button>
              <span>${it.qty}</span>
              <button type="button" data-idx="${it.idx}" data-step="1" aria-label="Increase quantity">+</button>
            </div>
            <button type="button" class="remove" data-idx="${it.idx}" data-remove>Remove</button>
          </div>
        </div>
        <span class="co-item-price">${money(it.total)}</span>
      </li>`
      )
      .join("");
    $("#coSubtotal").textContent = money(cart.subtotal());
    $("#coTotal").textContent = `${money(cart.subtotal())} + delivery`;
  }

  $("#coItems").addEventListener("click", (e) => {
    const btn = e.target.closest("button[data-idx]");
    if (!btn) return;
    const idx = Number(btn.dataset.idx);
    const item = cart.items()[idx];
    if (!item) return;
    cart.setQty(idx, btn.hasAttribute("data-remove") ? 0 : item.qty + Number(btn.dataset.step));
  });
  document.addEventListener("cart:change", render);

  // ---------- Validation ----------
  const digits = (v) => v.replace(/\D/g, "");
  const RULES = {
    name: (v) => v.trim().length >= 2,
    phone: (v) => digits(v).length >= 10 && digits(v).length <= 15,
    email: (v) => !v.trim() || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()),
    address: (v) => v.trim().length >= 4,
    city: (v) => v.trim().length >= 2,
    province: (v) => !!v,
    postal: (v) => !v.trim() || /^\d{5}$/.test(v.trim()),
  };

  function setInvalid(input, bad) {
    input.closest(".field").classList.toggle("is-invalid", bad);
    input.setAttribute("aria-invalid", String(bad));
  }
  function validate() {
    let first = null;
    Object.entries(RULES).forEach(([name, ok]) => {
      const input = form.elements[name];
      const bad = !ok(input.value);
      setInvalid(input, bad);
      if (bad && !first) first = input;
    });
    return first;
  }
  form.addEventListener("input", (e) => {
    const input = e.target;
    if (RULES[input.name] && input.closest(".field").classList.contains("is-invalid")) {
      setInvalid(input, !RULES[input.name](input.value));
    }
  });

  // ---------- Place order ----------
  function orderRef() {
    const d = new Date();
    const ymd = `${String(d.getFullYear()).slice(2)}${String(d.getMonth() + 1).padStart(2, "0")}${String(d.getDate()).padStart(2, "0")}`;
    const rand = Math.random().toString(36).slice(2, 6).toUpperCase();
    return `${S.name}-${ymd}-${rand}`;
  }

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const firstBad = validate();
    if (firstBad) {
      firstBad.focus();
      firstBad.scrollIntoView({ block: "center" });
      return;
    }
    const items = cart.items();
    if (!items.length) return render();

    const v = (name) => form.elements[name].value.trim();
    const ref = orderRef();
    const address = [v("address"), v("area"), v("city"), v("province"), v("postal")].filter(Boolean).join(", ");
    const msg = [
      `New order ${ref}`,
      "",
      ...items.map((it) => `- ${it.p.brand} ${it.p.name} (${it.o.label}) x${it.qty} = ${money(it.total)}`),
      "",
      `Subtotal: ${money(cart.subtotal())}`,
      "Delivery: to be confirmed",
      `Payment: ${form.elements.payment.value}`,
      "",
      `Name: ${v("name")}`,
      `Phone: ${v("phone")}`,
      v("email") ? `Email: ${v("email")}` : null,
      `Address: ${address}`,
      v("landmark") ? `Landmark: ${v("landmark")}` : null,
      v("note") ? `Note: ${v("note")}` : null,
    ]
      .filter((line) => line !== null)
      .join("\n");

    const link = waLink(msg);
    window.open(link, "_blank", "noopener");
    $("#coRef").textContent = ref;
    $("#coResend").href = link;
    $("#coMain").hidden = true;
    $("#coDone").hidden = false;
    scrollTo(0, 0);
  });

  $("#coNew").addEventListener("click", () => {
    $("#coDone").hidden = true;
    form.reset();
    cart.clear();
    render();
  });
  $("#coBack").addEventListener("click", () => {
    $("#coDone").hidden = true;
    render();
  });

  render();
})();
