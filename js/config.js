// ===== Store settings =====
// Change these values to update the whole site.
window.STORE = {
  name: "ARDY",
  tagline: "Authentic perfumes & decants",
  currency: "PKR",
  // WhatsApp number in international format, digits only (no +, spaces or dashes)
  whatsapp: "923038489393",
  whatsappDisplay: "+92 303 8489393",
  instagram: "scentwizards", // without the @
  // Big photo at the top of the home page, e.g. "images/hero.jpg" (wide, at least 1600px).
  // Leave "" to show a plain dark background.
  heroImage: "",
  // Delivery charges (in PKR). Orders of freeDeliveryFrom or more get free delivery.
  deliveryFee: 450,
  freeDeliveryFrom: 20000,
  // Messages in the dark bar at the top of the home page (up to 3; they rotate).
  // {freeDeliveryFrom} is replaced with the amount above. link is optional ("" for none).
  announcements: [
    { text: "Complimentary delivery on orders of {freeDeliveryFrom} or more", link: "faq.html" },
    { text: "New: Decant sets, try four scents before you commit", link: "shop.html?type=set" },
    { text: "Cash on delivery, JazzCash, Easypaisa or bank transfer", link: "faq.html" },
  ],
  // Shown in the cart.
  deliveryNote: "Free delivery on orders of PKR 20,000 or more. PKR 450 delivery below that.",

  // Payment methods shown at checkout. Remove one to hide it.
  // FILL IN your account details. While a detail is empty, customers are told
  // the account details will be sent on WhatsApp.
  payments: [
    {
      id: "cod",
      label: "Cash on delivery",
      note: "Pay in cash when your order arrives.",
    },
    {
      id: "jazzcash",
      label: "JazzCash",
      note: "Pay now from your JazzCash wallet.",
      details: { "Account title": "", "JazzCash number": "" },
    },
    {
      id: "easypaisa",
      label: "Easypaisa",
      note: "Pay now from your Easypaisa wallet.",
      details: { "Account title": "", "Easypaisa number": "" },
    },
    {
      id: "bank",
      label: "Bank transfer",
      note: "Pay now by bank transfer or online banking.",
      details: { "Bank": "", "Account title": "", "Account number": "", "IBAN": "" },
    },
  ],
};
