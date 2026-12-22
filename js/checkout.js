(function () {
  const S = window.STORE;
  const { sizeText, money, waLink, escapeHtml, cart } = window.ARDY;
  const $ = (sel) => document.querySelector(sel);
  const form = $("#checkoutForm");

  // ---------- Delivery ----------
  const FEE = Number(S.deliveryFee) || 0;
  const FREE_FROM = Number(S.freeDeliveryFrom) || Infinity;
  const deliveryFor = (subtotal) => (subtotal >= FREE_FROM ? 0 : FEE);

  // ---------- Payment methods (from config.js) ----------
  const PAYMENTS = S.payments && S.payments.length ? S.payments : [{ id: "cod", label: "Cash on delivery", note: "" }];
  const isPrepaid = (m) => !!m.details;
  const detailsComplete = (m) => isPrepaid(m) && Object.values(m.details).every((v) => String(v).trim());
  const currentPayment = () => PAYMENTS.find((m) => m.id === form.elements.payment.value) || PAYMENTS[0];

  function payDetailsHtml(m) {
    if (!isPrepaid(m)) return "";
    const rows = detailsComplete(m)
      ? `<dl>${Object.entries(m.details)
          .map(([k, v]) => `<div><dt>${escapeHtml(k)}</dt><dd>${escapeHtml(v)}</dd></div>`)
          .join("")}</dl>`
      : `<p>We'll send you the ${m.id === "bank" ? "bank" : escapeHtml(m.label)} account details on WhatsApp.</p>`;
    return `${rows}<p class="muted small">After paying, send the payment screenshot in the same WhatsApp chat. We dispatch your order once the payment is confirmed.</p>`;
  }

  function renderPayments() {
    $("#coPayments").innerHTML = PAYMENTS.map(
      (m, i) => `
      <label class="pay-option">
        <input type="radio" name="payment" value="${escapeHtml(m.id)}" ${i === 0 ? "checked" : ""}>
        <span class="pay-text">
          <strong>${escapeHtml(m.label)}</strong>
          ${m.note ? `<span class="muted small">${escapeHtml(m.note)}</span>` : ""}
        </span>
        <span class="pay-details" ${isPrepaid(m) ? "" : "hidden"}>${payDetailsHtml(m)}</span>
      </label>`
    ).join("");
  }
  renderPayments();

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
          <span class="muted small">${escapeHtml(it.p.brand)} · ${escapeHtml(sizeText(it.o.label))}</span>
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
    const sub = cart.subtotal();
    const fee = deliveryFor(sub);
    $("#coSubtotal").textContent = money(sub);
    $("#coDelivery").textContent = fee === 0 ? "Free" : money(fee);
    $("#coTotal").textContent = money(sub + fee);
    $("#coFreeHint").textContent =
      fee === 0
        ? "You get free delivery."
        : FREE_FROM !== Infinity
          ? `Add ${money(FREE_FROM - sub)} more for free delivery.`
          : "";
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
    const pay = currentPayment();
    const sub = cart.subtotal();
    const fee = deliveryFor(sub);
    let payLine = `Payment: ${pay.label}`;
    if (isPrepaid(pay)) payLine += detailsComplete(pay) ? " (I'll send the payment screenshot here)" : " (please send me the account details)";
    const ref = orderRef();
    const address = [v("address"), v("area"), v("city"), v("province"), v("postal")].filter(Boolean).join(", ");
    const msg = [
      `New order ${ref}`,
      "",
      ...items.map((it) => `- ${it.p.kind === "set" ? "" : it.p.brand + " "}${it.p.name} (${sizeText(it.o.label)}) x${it.qty} = ${money(it.total)}` +
        (it.p.kind === "set" ? (it.p.items || []).map((i) => `\n    • ${i.name}${i.size ? ` (${i.size})` : ""}`).join("") : "")),
      "",
      `Subtotal: ${money(sub)}`,
      `Delivery: ${fee === 0 ? "Free" : money(fee)}`,
      `Total: ${money(sub + fee)}`,
      payLine,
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
    $("#coDoneNext").textContent = isPrepaid(pay)
      ? `Then pay ${money(sub + fee)} by ${pay.id === "bank" ? "bank transfer" : pay.label}:`
      : `We'll reply to confirm availability and the delivery time. You pay ${money(sub + fee)} in cash when your order arrives.`;
    $("#coDonePay").innerHTML = payDetailsHtml(pay);
    $("#coDonePay").hidden = !isPrepaid(pay);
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
