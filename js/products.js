// ===== Product list =====
// SAMPLE DATA: replace the prices and add your real stock.
//
// Fields:
//   id       unique short text, no spaces
//   name     perfume name
//   brand    house / brand
//   gender   "men", "women" or "unisex"
//   notes    a few key notes, shown on the card
//   image    optional, e.g. "images/sauvage.jpg" (leave "" for a plain placeholder)
//   options  sizes you sell. type is "bottle" or "decant". Remove any you don't stock.
//   soldOut  true to show "Sold out" and disable ordering
//   details  optional extra info for the perfume's own page (see Creed Aventus for the format)
window.PRODUCTS = [
  {
    id: "dior-sauvage",
    name: "Sauvage EDT",
    brand: "Dior",
    gender: "men",
    notes: "Bergamot, pepper, ambroxan",
    image: "",
    options: [
      { label: "5 ml decant", type: "decant", price: 2500 },
      { label: "10 ml decant", type: "decant", price: 4500 },
      { label: "100 ml bottle", type: "bottle", price: 42000 },
    ],
  },
  {
    id: "chanel-bleu",
    name: "Bleu de Chanel EDP",
    brand: "Chanel",
    gender: "men",
    notes: "Citrus, incense, cedar",
    image: "",
    options: [
      { label: "5 ml decant", type: "decant", price: 3000 },
      { label: "10 ml decant", type: "decant", price: 5500 },
      { label: "100 ml bottle", type: "bottle", price: 48000 },
    ],
  },
  {
    id: "creed-aventus",
    name: "Aventus",
    brand: "Creed",
    gender: "men",
    notes: "Pineapple, birch, musk",
    image: "",
    // Full details shown on the perfume's own page.
    // VERIFY: written from general knowledge, not yet checked against Fragrantica.
    details: {
      year: 2010,
      description:
        "A bright, confident scent that opens with juicy pineapple and citrus, then settles into smoky birch and a warm, musky base. Fresh enough for daytime, distinctive enough to be remembered.",
      pyramid: {
        top: ["Pineapple", "Bergamot", "Black currant", "Apple"],
        heart: ["Birch", "Patchouli", "Jasmine", "Rose"],
        base: ["Musk", "Oakmoss", "Ambergris", "Vanilla"],
      },
      seasons: ["spring", "summer", "fall"], // any of: spring, summer, fall, winter
      time: ["day"], // any of: day, night
      longevity: 4, // 1 very weak · 2 weak · 3 moderate · 4 long lasting · 5 eternal
      sillage: 3, // 1 intimate · 2 moderate · 3 strong · 4 enormous
    },
    options: [
      { label: "5 ml decant", type: "decant", price: 6000 },
      { label: "10 ml decant", type: "decant", price: 11000 },
      { label: "100 ml bottle", type: "bottle", price: 120000 },
    ],
  },
  {
    id: "ysl-libre",
    name: "Libre EDP",
    brand: "Yves Saint Laurent",
    gender: "women",
    notes: "Lavender, orange blossom, vanilla",
    image: "",
    options: [
      { label: "5 ml decant", type: "decant", price: 2800 },
      { label: "10 ml decant", type: "decant", price: 5000 },
      { label: "90 ml bottle", type: "bottle", price: 45000 },
    ],
  },
  {
    id: "lancome-lveb",
    name: "La Vie Est Belle EDP",
    brand: "Lancôme",
    gender: "women",
    notes: "Iris, praline, vanilla",
    image: "",
    options: [
      { label: "5 ml decant", type: "decant", price: 2500 },
      { label: "10 ml decant", type: "decant", price: 4500 },
      { label: "100 ml bottle", type: "bottle", price: 40000 },
    ],
  },
  {
    id: "tf-oud-wood",
    name: "Oud Wood",
    brand: "Tom Ford",
    gender: "unisex",
    notes: "Oud, sandalwood, vetiver",
    image: "",
    options: [
      { label: "5 ml decant", type: "decant", price: 5500 },
      { label: "10 ml decant", type: "decant", price: 10000 },
      { label: "50 ml bottle", type: "bottle", price: 85000 },
    ],
  },
  {
    id: "versace-eros",
    name: "Eros EDT",
    brand: "Versace",
    gender: "men",
    notes: "Mint, green apple, tonka bean",
    image: "",
    options: [
      { label: "5 ml decant", type: "decant", price: 1800 },
      { label: "10 ml decant", type: "decant", price: 3200 },
      { label: "100 ml bottle", type: "bottle", price: 28000 },
    ],
  },
  {
    id: "mfk-br540",
    name: "Baccarat Rouge 540 EDP",
    brand: "Maison Francis Kurkdjian",
    gender: "unisex",
    notes: "Saffron, jasmine, amberwood",
    image: "",
    soldOut: true,
    options: [
      { label: "5 ml decant", type: "decant", price: 7000 },
      { label: "10 ml decant", type: "decant", price: 13000 },
    ],
  },
];
