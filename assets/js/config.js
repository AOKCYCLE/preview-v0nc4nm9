// ─────────────────────────────────────────────────────────────────────────────
// Single source of truth for brand + market settings.
// Everything here is PLACEHOLDER business data — confirm every value before launch.
// ─────────────────────────────────────────────────────────────────────────────

// Official chip-maker badges for the PC spec tiles. They need partner-program approval (NVIDIA Partner Network,
// AMD Arena, Intel Partner Alliance). Save each as assets/img/brands/<name>.svg and add its name here, e.g.
// ['nvidia', 'amd', 'intel']; until then the tiles use original icons in the maker's colour.
export const BADGES = [];

export const BRAND = {
  name: 'SEKHEM',            // working name (Ancient Egyptian "power / might"). Rename here only.
  nameAr: 'سِخِم',
  tagline: 'Power, forged by hand.',
  taglineAr: 'قوّة تُصنع باليد.',
  city: 'Dubai',
  phone: '+971 4 000 0000',
  email: 'hello@example.com',
};

// Prices in the catalog are stored in AED, excluding VAT.
export const BASE_CURRENCY = 'AED';
export const ASSEMBLY_FEE = 349;     // AED net — assembly, cable management, burn-in test
export const WARRANTY_YEARS = 1;     // standard warranty on SEKHEM systems, parts & labour (confirm with operations)
// Extended warranty, offered on every electronic product over WARRANTY_MIN_PRICE: the first year is free; 2 years adds
// 6 % and 3 years adds 12 % of the product's price (a PC build: its full price, extras included).
export const WARRANTY_EXTEND = [{ years: 2, rate: 0.06 }, { years: 3, rate: 0.12 }];
export const WARRANTY_MIN_PRICE = 500;   // AED, catalogue price before VAT
// Not electronic, or priced by quote — no warranty choice on these categories.
export const WARRANTY_SKIP = ['gaming-chairs', 'cases', 'thermal-paste', 'accessories', 'servers'];
// Tabby instalments: off — the payment methods are cards, bank transfer, crypto, Apple Pay and Google Pay.
// Set to true (with a Tabby merchant account) and the "4 interest-free payments" lines return in the GCC markets.
export const TABBY = false;

// rate = units of local currency per 1 AED (illustrative — wire to a live FX feed in production).
// AED is pegged at 3.6725 per USD.
// vat = rate applied at checkout. incl = whether shelf prices include tax in that market.
// ship / freeShip are AED net. eta = working days from order to door.
export const MARKETS = {
  AE: { name: 'United Arab Emirates', ar: 'الإمارات', cur: 'AED', rate: 1,       vat: 0.05, incl: true,  tax: 'VAT', ship: 0,   freeShip: 0,    eta: '5–7', tabby: true },
  SA: { name: 'Saudi Arabia',         ar: 'السعودية', cur: 'SAR', rate: 1.0211,  vat: 0.15, incl: true,  tax: 'VAT', ship: 120, freeShip: 3000, eta: '5–7', tabby: true },
  KW: { name: 'Kuwait',               ar: 'الكويت',   cur: 'KWD', rate: 0.08359, vat: 0,    incl: true,  tax: '',    ship: 150, freeShip: 3000, eta: '5–7', tabby: true },
  QA: { name: 'Qatar',                ar: 'قطر',      cur: 'QAR', rate: 0.99115, vat: 0,    incl: true,  tax: '',    ship: 150, freeShip: 3000, eta: '5–7' },
  BH: { name: 'Bahrain',              ar: 'البحرين',  cur: 'BHD', rate: 0.10238, vat: 0.10, incl: true,  tax: 'VAT', ship: 150, freeShip: 3000, eta: '5–7' },
  OM: { name: 'Oman',                 ar: 'عُمان',    cur: 'OMR', rate: 0.10470, vat: 0.05, incl: true,  tax: 'VAT', ship: 150, freeShip: 3000, eta: '5–7' },
  EG: { name: 'Egypt',                ar: 'مصر',      cur: 'EGP', rate: 12.93,   vat: 0.14, incl: true,  tax: 'VAT', ship: 300, freeShip: 6000, eta: '5–7' },
  GB: { name: 'United Kingdom',       ar: 'المملكة المتحدة', cur: 'GBP', rate: 0.2069, vat: 0.20, incl: true, tax: 'VAT', ship: 450, freeShip: 8000, eta: '5–7' },
  US: { name: 'United States',        ar: 'الولايات المتحدة', cur: 'USD', rate: 0.27229, vat: 0, incl: false, tax: 'Sales tax', ship: 450, freeShip: 8000, eta: '5–7' },
  CA: { name: 'Canada',               ar: 'كندا',     cur: 'CAD', rate: 0.3812,  vat: 0,    incl: false, tax: 'GST/HST', ship: 500, freeShip: 8000, eta: '5–7' },
  AU: { name: 'Australia',            ar: 'أستراليا', cur: 'AUD', rate: 0.4166,  vat: 0.10, incl: true,  tax: 'GST', ship: 550, freeShip: 8000, eta: '5–7' },
  // Anywhere else in the world: priced in USD, import duties and taxes due on arrival (illustrative shipping).
  WW: { name: 'Rest of the world',    ar: 'باقي دول العالم', cur: 'USD', rate: 0.27229, vat: 0, incl: false, tax: 'Import duties', ship: 650, freeShip: 10000, eta: '5–7' },
  // Russia: high-end GPUs/CPUs are export-controlled (US/EU/UK). Keep disabled until legal sign-off.
  RU: { name: 'Russia',               ar: 'روسيا',    cur: 'RUB', rate: 21.78,   vat: 0.22, incl: true,  tax: 'VAT', ship: 600, freeShip: 0,    eta: '—', restricted: true },
};

export const DEFAULT_MARKET = 'AE';

// Trust points shown site-wide (confirm each one is true for the business before launch).
export const TRUST = [
  { key: 'trust.assembly', en: 'Hand-assembled & burn-in tested' },
  { key: 'trust.warranty', en: '1-year warranty, extendable to 3' },
  { key: 'trust.pay',      en: 'Card, bank transfer, crypto, Apple Pay & Google Pay' },
  { key: 'trust.ship',     en: 'Delivered in 5–7 working days · GCC & worldwide' },
];

// Payment methods shown on the home page cards, the footer and the FAQ (key → i18n 'pay.<key>').
export const PAYMENTS = [
  { key: 'card',   en: 'Credit & debit card' },
  { key: 'bank',   en: 'Bank transfer' },
  { key: 'crypto', en: 'Crypto' },
  { key: 'apple',  en: 'Apple Pay' },
  { key: 'google', en: 'Google Pay' },
];
// Official acceptance marks (Visa, Mastercard, Apple Pay, Google Pay …) come from each brand's merchant kit,
// used under its guidelines. Drop the files in media/pay/ and list them here, e.g. { visa: 'media/pay/visa.svg' };
// until then the cards use SEKHEM's own illustrations with the names set in type.
export const PAY_MARKS = {};
