// ─────────────────────────────────────────────────────────────────────────────
// Single source of truth for brand + market settings.
// Everything here is PLACEHOLDER business data — confirm every value before launch.
// ─────────────────────────────────────────────────────────────────────────────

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
export const WARRANTY_YEARS = 3;     // confirm with operations

// rate = units of local currency per 1 AED (illustrative — wire to a live FX feed in production).
// AED is pegged at 3.6725 per USD.
// vat = rate applied at checkout. incl = whether shelf prices include tax in that market.
// ship / freeShip are AED net. eta = business days.
export const MARKETS = {
  AE: { name: 'United Arab Emirates', ar: 'الإمارات', cur: 'AED', rate: 1,       vat: 0.05, incl: true,  tax: 'VAT', ship: 0,   freeShip: 0,    eta: '1–2', tabby: true },
  SA: { name: 'Saudi Arabia',         ar: 'السعودية', cur: 'SAR', rate: 1.0211,  vat: 0.15, incl: true,  tax: 'VAT', ship: 120, freeShip: 3000, eta: '3–5', tabby: true },
  KW: { name: 'Kuwait',               ar: 'الكويت',   cur: 'KWD', rate: 0.08359, vat: 0,    incl: true,  tax: '',    ship: 150, freeShip: 3000, eta: '3–5', tabby: true },
  QA: { name: 'Qatar',                ar: 'قطر',      cur: 'QAR', rate: 0.99115, vat: 0,    incl: true,  tax: '',    ship: 150, freeShip: 3000, eta: '3–5' },
  BH: { name: 'Bahrain',              ar: 'البحرين',  cur: 'BHD', rate: 0.10238, vat: 0.10, incl: true,  tax: 'VAT', ship: 150, freeShip: 3000, eta: '3–5' },
  OM: { name: 'Oman',                 ar: 'عُمان',    cur: 'OMR', rate: 0.10470, vat: 0.05, incl: true,  tax: 'VAT', ship: 150, freeShip: 3000, eta: '3–5' },
  EG: { name: 'Egypt',                ar: 'مصر',      cur: 'EGP', rate: 12.93,   vat: 0.14, incl: true,  tax: 'VAT', ship: 300, freeShip: 6000, eta: '5–8' },
  GB: { name: 'United Kingdom',       ar: 'المملكة المتحدة', cur: 'GBP', rate: 0.2069, vat: 0.20, incl: true, tax: 'VAT', ship: 450, freeShip: 8000, eta: '5–8' },
  US: { name: 'United States',        ar: 'الولايات المتحدة', cur: 'USD', rate: 0.27229, vat: 0, incl: false, tax: 'Sales tax', ship: 450, freeShip: 8000, eta: '5–8' },
  CA: { name: 'Canada',               ar: 'كندا',     cur: 'CAD', rate: 0.3812,  vat: 0,    incl: false, tax: 'GST/HST', ship: 500, freeShip: 8000, eta: '6–9' },
  AU: { name: 'Australia',            ar: 'أستراليا', cur: 'AUD', rate: 0.4166,  vat: 0.10, incl: true,  tax: 'GST', ship: 550, freeShip: 8000, eta: '6–9' },
  // Russia: high-end GPUs/CPUs are export-controlled (US/EU/UK). Keep disabled until legal sign-off.
  RU: { name: 'Russia',               ar: 'روسيا',    cur: 'RUB', rate: 21.78,   vat: 0.22, incl: true,  tax: 'VAT', ship: 600, freeShip: 0,    eta: '—', restricted: true },
};

export const DEFAULT_MARKET = 'AE';

// Trust points shown site-wide (confirm each one is true for the business before launch).
export const TRUST = [
  { key: 'trust.assembly', en: 'Hand-assembled & burn-in tested' },
  { key: 'trust.warranty', en: `Up to ${WARRANTY_YEARS}-year warranty` },
  { key: 'trust.tabby',    en: 'Split in 4 with Tabby' },
  { key: 'trust.ship',     en: 'Insured delivery to 11 countries' },
];

export const PAYMENTS = ['Visa', 'Mastercard', 'Apple Pay', 'Google Pay', 'Tabby', 'PayPal', 'Stripe'];
