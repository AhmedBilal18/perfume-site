// ===== Product list =====
// SAMPLE DATA: replace the prices and add your real stock.
//
// Fields:
//   id       unique short text, no spaces
//   name     perfume name
//   brand    house / brand
//   gender   "men", "women" or "unisex"
//   notes    a few key notes, shown on the card
//   concentration  EDT, EDP, Parfum or Extrait (used by the filter)
//   family   scent families for the filter, e.g. ["Woody", "Fresh"]
//            use any of: Fresh, Citrus, Floral, Fruity, Woody, Amber, Gourmand, Spicy, Aromatic, Oud
//   image    optional, e.g. "images/sauvage.jpg" (leave "" for a plain placeholder)
//   options  sizes you sell. type is "bottle" or "decant". Remove any you don't stock.
//   labels   optional tags on the photo, e.g. ["New"], ["Bestseller"], ["Limited Edition", "New"]
//            products labelled "Bestseller" are shown in the Bestsellers row on the home page
//   soldOut  true to show "Sold out" and disable ordering
//   details  optional extra info for the perfume's own page (see Creed Aventus for the format)
//
// Decant sets (shown under Shop > Decant sets): add an entry with kind: "set".
//   brand    "Decant set"
//   gender   optional: "men", "women" or "unisex" also lists the set on that page; leave it out otherwise
//   contains the decants in the set: { id: "<perfume id from this list>", size: "10 ml" }
//            or, for a perfume not in this list, { name: "Brand Perfume name", size: "10 ml" }
//   options  usually one: { label: "4 × 10 ml", type: "set", price: ... }
//   details  optional: { description: "...", seasons: ["summer"] } (seasons are used by the filter)
//   The card's notes line is filled in automatically with the perfumes in the set.
window.PRODUCTS = [
  {
    id: "dior-sauvage",
    name: "Sauvage EDT",
    brand: "Dior",
    gender: "men",
    notes: "Bergamot, pepper, ambroxan",
    concentration: "EDT", // EDT, EDP, Parfum or Extrait
    family: ["Fresh", "Spicy"], // VERIFY: scent families used by the shop filter
    image: "images/dior-sauvage.jpg",
    labels: ["Bestseller"], // SAMPLE: shown on the photo. Bestsellers also appear on the home page.
    // VERIFY: drafted from general knowledge, not yet checked against Fragrantica.
    details: {
      year: 2015,
      description:
        "Fresh and spicy with a clean, mineral edge. Juicy bergamot and pepper up front, settling into a smooth ambroxan and woody base. An easy everyday crowd-pleaser.",
      pyramid: {
        top: ["Bergamot", "Pepper"],
        heart: ["Sichuan pepper", "Lavender", "Pink pepper", "Vetiver", "Patchouli", "Geranium", "Elemi"],
        base: ["Ambroxan", "Cedar", "Labdanum"],
      },
      seasons: ["spring", "summer", "fall"],
      time: ["day", "night"],
      longevity: 4,
      sillage: 3,
    },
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
    concentration: "EDP", // EDT, EDP, Parfum or Extrait
    family: ["Woody", "Citrus"], // VERIFY: scent families used by the shop filter
    image: "images/chanel-bleu.jpg",
    labels: ["Bestseller"], // SAMPLE: shown on the photo. Bestsellers also appear on the home page.
    // VERIFY: drafted from general knowledge, not yet checked against Fragrantica.
    details: {
      year: 2014,
      description:
        "A polished woody-aromatic scent: bright citrus and mint at first, then a smooth heart of ginger and nutmeg over warm incense and sandalwood. Smart and versatile, from office to evening.",
      pyramid: {
        top: ["Grapefruit", "Lemon", "Mint", "Pink pepper", "Bergamot"],
        heart: ["Ginger", "Nutmeg", "Jasmine"],
        base: ["Incense", "Cedar", "Sandalwood", "Amber", "Patchouli"],
      },
      seasons: ["spring", "fall", "winter"],
      time: ["day", "night"],
      longevity: 4,
      sillage: 2,
    },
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
    concentration: "EDP", // EDT, EDP, Parfum or Extrait
    family: ["Fruity", "Woody"], // VERIFY: scent families used by the shop filter
    image: "images/creed-aventus.jpg",
    labels: ["Bestseller"], // SAMPLE: shown on the photo. Bestsellers also appear on the home page.
    // Full details shown on the perfume's own page.
    // VERIFY: drafted from general knowledge, not yet checked against Fragrantica.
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
    concentration: "EDP", // EDT, EDP, Parfum or Extrait
    family: ["Floral", "Aromatic"], // VERIFY: scent families used by the shop filter
    image: "",
    labels: ["New"], // SAMPLE: shown on the photo. Bestsellers also appear on the home page.
    // VERIFY: drafted from general knowledge, not yet checked against Fragrantica.
    details: {
      year: 2019,
      description:
        "A modern floral built on a contrast: crisp lavender against warm orange blossom, finished with creamy vanilla. Elegant and confident, with a soft, cosy trail.",
      pyramid: {
        top: ["Lavender", "Mandarin", "Black currant", "Petitgrain"],
        heart: ["Lavender", "Orange blossom", "Jasmine"],
        base: ["Vanilla", "Musk", "Cedar", "Ambergris"],
      },
      seasons: ["spring", "fall", "winter"],
      time: ["day", "night"],
      longevity: 4,
      sillage: 3,
    },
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
    concentration: "EDP", // EDT, EDP, Parfum or Extrait
    family: ["Gourmand", "Floral"], // VERIFY: scent families used by the shop filter
    image: "",
    labels: ["Bestseller"], // SAMPLE: shown on the photo. Bestsellers also appear on the home page.
    // VERIFY: drafted from general knowledge, not yet checked against Fragrantica.
    details: {
      year: 2012,
      description:
        "A sweet, joyful gourmand: fruity pear and black currant over a heart of iris, drying down to rich praline and vanilla. Warm, feminine and long-wearing.",
      pyramid: {
        top: ["Black currant", "Pear"],
        heart: ["Iris", "Jasmine", "Orange blossom"],
        base: ["Praline", "Vanilla", "Patchouli", "Tonka bean"],
      },
      seasons: ["fall", "winter"],
      time: ["day", "night"],
      longevity: 4,
      sillage: 3,
    },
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
    concentration: "EDP", // EDT, EDP, Parfum or Extrait
    family: ["Woody", "Oud"], // VERIFY: scent families used by the shop filter
    image: "",
    labels: ["New"], // SAMPLE: shown on the photo. Bestsellers also appear on the home page.
    // VERIFY: drafted from general knowledge, not yet checked against Fragrantica.
    details: {
      year: 2007,
      description:
        "A smooth, refined take on oud: dry woods and soft spice, warmed with tonka and amber. Smoky but never harsh, it sits close and feels quietly luxurious.",
      pyramid: {
        top: ["Rosewood", "Cardamom", "Chinese pepper"],
        heart: ["Oud", "Sandalwood", "Vetiver"],
        base: ["Tonka bean", "Vanilla", "Amber"],
      },
      seasons: ["fall", "winter"],
      time: ["day", "night"],
      longevity: 3,
      sillage: 2,
    },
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
    concentration: "EDT", // EDT, EDP, Parfum or Extrait
    family: ["Aromatic", "Gourmand"], // VERIFY: scent families used by the shop filter
    image: "images/versace-eros.jpg",
    // VERIFY: drafted from general knowledge, not yet checked against Fragrantica.
    details: {
      year: 2012,
      description:
        "Bold and sweet: cool mint and green apple open into vanilla and tonka over woods. Loud, youthful and made for evenings out.",
      pyramid: {
        top: ["Mint", "Green apple", "Lemon"],
        heart: ["Tonka bean", "Ambroxan", "Geranium"],
        base: ["Vanilla", "Cedar", "Vetiver", "Oakmoss"],
      },
      seasons: ["spring", "fall", "winter"],
      time: ["night"],
      longevity: 4,
      sillage: 3,
    },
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
    concentration: "EDP", // EDT, EDP, Parfum or Extrait
    family: ["Amber", "Woody"], // VERIFY: scent families used by the shop filter
    image: "",
    // VERIFY: drafted from general knowledge, not yet checked against Fragrantica.
    details: {
      year: 2015,
      description:
        "An airy, glowing amber-woody scent with saffron and jasmine over a sweet, mineral amberwood. Instantly recognisable and very long lasting.",
      pyramid: {
        top: ["Saffron", "Jasmine"],
        heart: ["Amberwood", "Ambergris"],
        base: ["Fir resin", "Cedar"],
      },
      seasons: ["spring", "fall", "winter"],
      time: ["day", "night"],
      longevity: 5,
      sillage: 3,
    },
    soldOut: true,
    options: [
      { label: "5 ml decant", type: "decant", price: 7000 },
      { label: "10 ml decant", type: "decant", price: 13000 },
    ],
  },
  // SAMPLE decant set: rename, change the contents and price, or copy it to make more
  // (e.g. a "Summer Set" with { id, size: "10 ml" } for four summer scents).
  {
    id: "set-discovery-him",
    kind: "set",
    name: "Discovery Set for Him",
    brand: "Decant set",
    gender: "men",
    image: "",
    labels: ["New"], // SAMPLE
    contains: [
      { id: "dior-sauvage", size: "10 ml" },
      { id: "chanel-bleu", size: "10 ml" },
      { id: "creed-aventus", size: "10 ml" },
      { id: "versace-eros", size: "10 ml" },
    ],
    details: {
      description: "Four popular men's scents in 10 ml decants, so you can try each one for a week or two before choosing a full bottle.",
    },
    options: [{ label: "4 × 10 ml", type: "set", price: 22000 }], // SAMPLE price
  },
];
