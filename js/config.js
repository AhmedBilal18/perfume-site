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
  // Sliding banner at the top of the home page. Slides change every 6 seconds and can be swiped.
  //   image:    a photo in the images folder
  //   fit:      "bottle" for a product photo on a white background (shown in a soft spotlight),
  //             "photo" for a square or upright styled photo: shown on the right (on top on phones),
  //                     fading into the colour in bg
  //             "cover" for a wide lifestyle photo that fills the whole banner (at least 1600px wide)
  //   bg:       optional background colour for the slide, e.g. "#4a3d36" (match it to a "photo" backdrop)
  //   eyebrow:  small line above the title ("" for none)
  //   title, text: the catchy lines
  //   link, linkText: where the button goes and what it says
  //   link2, linkText2: optional second button
  // Leave the list empty ([]) to show the plain "Find your signature scent" banner instead.
  heroSlides: [
    {
      image: "images/dior-sauvage.jpg", fit: "bottle",
      eyebrow: "Authentic perfumes & decants",
      title: "Find your signature scent",
      text: "Original designer and niche fragrances, plus decants so you can wear a scent for a week before you commit to the bottle.",
      link: "#shop", linkText: "Shop now",
      link2: "shop.html?type=decant", linkText2: "Shop decants",
    },
    {
      image: "images/aventus-banner.webp", fit: "photo", bg: "#4a3d36",
      eyebrow: "Creed Aventus",
      title: "Bold from the first spray",
      text: "The icon everyone asks about. Start with a 5 ml decant or go straight for the bottle.",
      link: "product.html?id=creed-aventus", linkText: "Explore",
    },
    {
      image: "images/chanel-bleu.jpg", fit: "bottle",
      eyebrow: "Bleu de Chanel",
      title: "Effortless, morning to night",
      text: "One scent for the office, the dinner and everything in between.",
      link: "product.html?id=chanel-bleu", linkText: "Explore",
    },
    {
      image: "images/versace-eros.jpg", fit: "bottle",
      eyebrow: "Versace Eros",
      title: "Made for after dark",
      text: "Sweet, loud and impossible to ignore.",
      link: "product.html?id=versace-eros", linkText: "Explore",
    },
  ],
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
