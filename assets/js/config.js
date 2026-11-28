// ─────────────────────────────────────────────────────────────────────────────
// Single source of truth for brand + market settings.
// Everything here is PLACEHOLDER business data — confirm every value before launch.
// ─────────────────────────────────────────────────────────────────────────────

// Official chip-maker badges for the PC spec tiles. They need partner-program approval (NVIDIA Partner Network,
// AMD Arena, Intel Partner Alliance). Save each as assets/img/brands/<name>.svg and add its name here, e.g.
// ['nvidia', 'amd', 'intel']; until then the tiles use original icons in the maker's colour.
export const BADGES = ['nvidia', 'amd', 'intel'];   // the makers' marks on the PC spec tiles (owner, 2026-11-28)

// "Our partners" — shown once, on the home page (finder.js). Marks come from Simple Icons, pinned to one version so they
// never change under the site. To use a partner's own logo file, save it as assets/img/brands/<icon>.svg and add
// `src: 'assets/img/brands/<icon>.svg'` to its entry. Only list brands you hold a partner or authorised-reseller
// agreement with: a logo here tells customers you do.
export const PARTNER_ICONS = 'https://cdn.jsdelivr.net/npm/simple-icons@16.38.1/icons/';
// `wide`: the mark is a wordmark (letters), shown wider than a symbol so both read at the same weight.
// Premium partners only, shown as one quiet line of marks (owner, 2026-11-28: "only premium … one line, no card blocks")
export const PARTNERS = [
  { name: 'NVIDIA', icon: 'nvidia' }, { name: 'AMD', icon: 'amd', wide: true }, { name: 'Intel', icon: 'intel', wide: true },
  { name: 'ASUS', icon: 'asus', wide: true }, { name: 'MSI', icon: 'msi' }, { name: 'Samsung', icon: 'samsung', wide: true },
  { name: 'CORSAIR', icon: 'corsair' }, { name: 'Kingston', icon: 'kingstontechnology' },
];

export const BRAND = {
  name: 'GILTRO',            // the shop's name (owner, 2026-11-29: rebranded from SEKHEM). Rename here only.
  nameAr: 'جيلترو',
  tagline: 'Power, forged by hand.',
  taglineAr: 'قوّة تُصنع باليد.',
  city: 'Dubai',
  phone: '+971 4 000 0000',
  email: 'hello@example.com',
};

// Prices in the catalog are stored in AED, excluding VAT.
export const BASE_CURRENCY = 'AED';
export let ASSEMBLY_FEE = 349;     // AED net — assembly, cable management, burn-in test
export let WARRANTY_YEARS = 1;     // standard warranty on GILTRO systems, parts & labour (confirm with operations)
// Extended warranty, offered on every electronic product over WARRANTY_MIN_PRICE: the first year is free; 2 years adds
// 6 % and 3 years adds 12 % of the product's price (a PC build: its full price, extras included).
export const WARRANTY_EXTEND = [{ years: 2, rate: 0.06 }, { years: 3, rate: 0.12 }];
export let WARRANTY_MIN_PRICE = 500;   // AED, catalogue price before VAT
// Not electronic, or priced by quote — no warranty choice on these categories.
export const WARRANTY_SKIP = ['gaming-chairs', 'cases', 'thermal-paste', 'accessories', 'servers'];
// Tabby instalments: off — the payment methods are cards, bank transfer, crypto, Apple Pay and Google Pay.
// Set to true (with a Tabby merchant account) and the "4 interest-free payments" lines return in the GCC markets.
export let TABBY = false;

// rate = units of local currency per 1 AED: the market rate + a safety margin, refreshed every 6 h by backend/fx.py
// (these are the last values copied for the static preview; the live site reads them from the back office).
// AED is pegged at 3.6725 per USD.
// vat = rate applied at checkout. incl = whether shelf prices include tax in that market.
// ship / freeShip are AED net. eta = working days from order to door: 3–7 to prepare (depends on the build) plus
// the carrier's transit time for that market (SHIPPING below).
export const MARKETS = {
  AE: { name: 'United Arab Emirates', ar: 'الإمارات', cur: 'AED', rate: 1,       vat: 0.05, incl: true,  tax: 'VAT', ship: 0,   freeShip: 0,    eta: '3–7', tabby: true },
  SA: { name: 'Saudi Arabia',         ar: 'السعودية', cur: 'SAR', rate: 1.0365,  vat: 0.15, incl: true,  tax: 'VAT', ship: 120, freeShip: 3000, eta: '5–11', tabby: true },
  KW: { name: 'Kuwait',               ar: 'الكويت',   cur: 'KWD', rate: 0.086317, vat: 0,    incl: true,  tax: '',    ship: 150, freeShip: 3000, eta: '5–11', tabby: true },
  QA: { name: 'Qatar',                ar: 'قطر',      cur: 'QAR', rate: 1.0061, vat: 0,    incl: true,  tax: '',    ship: 150, freeShip: 3000, eta: '5–11' },
  BH: { name: 'Bahrain',              ar: 'البحرين',  cur: 'BHD', rate: 0.10392, vat: 0.10, incl: true,  tax: 'VAT', ship: 150, freeShip: 3000, eta: '5–11' },
  OM: { name: 'Oman',                 ar: 'عُمان',    cur: 'OMR', rate: 0.10627, vat: 0.05, incl: true,  tax: 'VAT', ship: 150, freeShip: 3000, eta: '5–9' },
  EG: { name: 'Egypt',                ar: 'مصر',      cur: 'EGP', rate: 16.122,   vat: 0.14, incl: true,  tax: 'VAT', ship: 300, freeShip: 6000, eta: '5–13' },
  GB: { name: 'United Kingdom',       ar: 'المملكة المتحدة', cur: 'GBP', rate: 0.21401, vat: 0.20, incl: true, tax: 'VAT', ship: 450, freeShip: 8000, eta: '5–13' },
  US: { name: 'United States',        ar: 'الولايات المتحدة', cur: 'USD', rate: 0.27638, vat: 0, incl: false, tax: 'Sales tax', ship: 450, freeShip: 8000, eta: '5–13' },
  CA: { name: 'Canada',               ar: 'كندا',     cur: 'CAD', rate: 0.39949,  vat: 0,    incl: false, tax: 'GST/HST', ship: 500, freeShip: 8000, eta: '5–13' },
  AU: { name: 'Australia',            ar: 'أستراليا', cur: 'AUD', rate: 0.42178,  vat: 0.10, incl: true,  tax: 'GST', ship: 550, freeShip: 8000, eta: '5–13' },
  // Anywhere else in the world: priced in USD, import duties and taxes due on arrival (illustrative shipping).
  WW: { name: 'Rest of the world',    ar: 'باقي دول العالم', cur: 'USD', rate: 0.27638, vat: 0, incl: false, tax: 'Import duties', ship: 650, freeShip: 10000, eta: '5–13' },
  // Russia: high-end GPUs/CPUs are export-controlled (US/EU/UK). Keep disabled until legal sign-off.
  RU: { name: 'Russia',               ar: 'روسيا',    cur: 'RUB', rate: 21.78,   vat: 0.22, incl: true,  tax: 'VAT', ship: 600, freeShip: 0,    eta: '—', restricted: true },
};

export let DEFAULT_MARKET = 'AE';

// ── Where we deliver ─────────────────────────────────────────────────────────────────────────────────────────────
// Every country in the world except these (the owner's list). Russia stays paused above until legal sign-off on
// export-controlled parts. Countries without their own market above are priced and taxed as 'WW'.
export const NO_SHIP = ['CF', 'IR', 'LY', 'ML', 'KP', 'PS', 'SO', 'SS', 'YE'];
// Delivery: every order takes 3–7 working days to prepare (it depends on the build — parts are checked and packed,
// PCs are assembled and burn-in tested), then the carrier's transit time for the destination. No same-day service.
export const SHIPPING = {
  carriers: ['DHL Express', 'FedEx', 'UPS', 'Aramex', 'SMSA Express', 'Emirates Post'],
  prepDays: '3–7',
  // transit = working days from dispatch; who = the carrier used for that lane
  lanes: [
    { id: 'uae',   where: ['AE'],                   transit: '',    who: 'GILTRO courier' },
    { id: 'oman',  where: ['OM'],                   transit: '2',   who: 'Express road freight' },
    { id: 'gcc-x', where: ['SA', 'KW', 'BH', 'QA'], transit: '2–4', who: 'DHL Express', speed: 'express' },
    { id: 'gcc-e', where: ['SA', 'KW', 'BH', 'QA'], transit: '4–8', who: 'SMSA Express', speed: 'economy' },
    { id: 'world', where: ['*'],                    transit: '2–6', who: 'DHL Express', speed: 'express' },
  ],
};

// ── Display currencies ───────────────────────────────────────────────────────────────────────────────────────────
// Prices are shown in any of these; tax and delivery still follow the delivery country. rate = units per 1 AED
// (illustrative — wire to a live FX feed in production). Names come from the browser in the reader's language.
export const CURRENCIES = {
  AED: 1, USD: 0.27638, EUR: 0.25624, GBP: 0.21401, SAR: 1.0365, KWD: 0.086317, QAR: 1.0061, BHD: 0.10392, OMR: 0.10627,
  EGP: 16.122, JOD: 0.19596, IQD: 436.97, MAD: 2.8109, TRY: 14.932, INR: 26.203, PKR: 79.841, BDT: 35.84, LKR: 95.969,
  CNY: 1.871, HKD: 2.1638, JPY: 44.74, KRW: 374.45, SGD: 0.36192, MYR: 1.1559, IDR: 5188.6, PHP: 17.976, THB: 9.5684,
  AUD: 0.42178, NZD: 0.51288, CAD: 0.39949, CHF: 0.23445, SEK: 2.8741, NOK: 2.7447, DKK: 1.9125, PLN: 1.1445,
  ZAR: 4.9161, NGN: 407.73, KES: 37.228, BRL: 1.5966, MXN: 5.5587,
};
// The currency a country starts in (anything not listed starts in US dollars).
const EURO = 'AT BE CY DE EE ES FI FR GR HR IE IT LT LU LV MT NL PT SI SK AD MC SM VA ME XK';
export const COUNTRY_CURRENCY = {
  ...Object.fromEntries(EURO.split(' ').map(c => [c, 'EUR'])),
  AE: 'AED', SA: 'SAR', KW: 'KWD', QA: 'QAR', BH: 'BHD', OM: 'OMR', EG: 'EGP', JO: 'JOD', IQ: 'IQD', MA: 'MAD', TR: 'TRY',
  IN: 'INR', PK: 'PKR', BD: 'BDT', LK: 'LKR', CN: 'CNY', HK: 'HKD', JP: 'JPY', KR: 'KRW', SG: 'SGD', MY: 'MYR', ID: 'IDR',
  PH: 'PHP', TH: 'THB', AU: 'AUD', NZ: 'NZD', CA: 'CAD', CH: 'CHF', LI: 'CHF', SE: 'SEK', NO: 'NOK', DK: 'DKK', PL: 'PLN',
  GB: 'GBP', IM: 'GBP', JE: 'GBP', GG: 'GBP', ZA: 'ZAR', NG: 'NGN', KE: 'KES', BR: 'BRL', MX: 'MXN',
};

// Trust points shown site-wide (confirm each one is true for the business before launch).
// ── Home hero banner: four slides (home.js → mountHero) ──────────────────────────────────────────────────────────────
// Slide 1 is the live graphics card. The other three are banner slots: to use your own banner, save the picture as
// media/banners/<file> (about 1600 × 800, product on the right half) and set `image: 'media/banners/<file>'`; until then
// the slot shows one of our product renders (`product`). Text uses {n} for a live product count of `count`'s category.
export const HERO_BANNERS = [
  { key: 'gpu', live: 'gpu', count: 'graphics-cards', href: 'shop.html?cat=graphics-cards',
    eyebrow: ['hb.gpu.eyebrow', 'Graphics cards'], title: ['hb.gpu.title', 'GeForce RTX 50. <em class="gold-ink">In every class.</em>'],
    text: ['hb.gpu.text', '{n} graphics cards from ASUS, MSI, GIGABYTE and more, from RTX 5060 to RTX 5090, ready to ship or fitted in your build.'],
    cta: ['hb.gpu.cta', 'Shop graphics cards'], tab: ['hb.gpu.tab', 'Graphics cards'] },
  { key: 'pcs', product: 'amun-3', stage: { accent: 'crimson', finish: 'obsidian' }, count: 'gaming-pcs', href: 'shop.html?cat=gaming-pcs', image: null,
    eyebrow: ['hb.pcs.eyebrow', 'Gaming PCs'], title: ['hb.pcs.title', 'Hand-built gaming PCs. <em class="gold-ink">Yours to the last screw.</em>'],
    text: ['hb.pcs.text', 'Four series, black or white, 360 mm liquid cooling as standard. Assembled by one technician and burn-in tested.'],
    cta: ['hb.pcs.cta', 'Shop gaming PCs'], tab: ['hb.pcs.tab', 'Gaming PCs'] },
  { key: 'work', product: 'thoth-pro', stage: { accent: 'lapis', finish: 'alabaster' }, count: 'workstations', href: 'shop.html?cat=workstations', image: null,
    eyebrow: ['hb.work.eyebrow', 'Workstations & servers'], title: ['hb.work.title', 'Built for 3D, video, CAD <em class="gold-ink">and AI.</em>'],
    text: ['hb.work.text', 'Workstations up to RTX PRO 6000 and GPU servers with up to eight cards, configured with our engineers.'],
    cta: ['hb.work.cta', 'Explore workstations'], tab: ['hb.work.tab', 'Workstations'] },
  { key: 'parts', product: 'osiris-3', stage: { accent: 'emerald', finish: 'obsidian', open: true }, media: { kind: 'ram', sticks: 2 }, count: 'components', href: 'shop.html?cat=components', image: null,
    eyebrow: ['hb.parts.eyebrow', 'Components & accessories'], title: ['hb.parts.title', 'Every part. <em class="gold-ink">Every brand we trust.</em>'],
    text: ['hb.parts.text', 'Processors, memory, storage, cooling, cases, monitors, chairs and more, from the makers we partner with.'],
    cta: ['hb.parts.cta', 'Browse the catalogue'], tab: ['hb.parts.tab', 'Components'] },
];

// Home "Explore" cards (owner, 2026-11-28, after porsche.com): four cards the size of the series cards, each a muted,
// looping film and an Explore link. A YouTube clip plays in YouTube's own player (youtube-nocookie.com), credited to its
// channel; `start`/`end` cut a part of a long video; `ratio` is the clip's width / height (Shorts are 9 / 16).
// `film` is one of our own GILTRO films (media/video/<film>-1080.mp4 + .jpg poster).
// The workstation clip (YANGCOM Korea, a PC builder) and the phone clip (Goldgenie, whose name is engraved on the phone)
// show other companies' names; the owner chose them (2026-11-28: "I see only 2 videos … try again"). Delete a card's
// `yt` to show our own `film` instead.
export const REELS = [
  { key: 'cooling', yt: '8lJpFNysd8U', ratio: 9 / 16, credit: 'IFR Extras', href: 'configure.html',
    tag: ['reel.cooling.tag', 'Custom water cooling'], title: ['reel.cooling.t', 'Build the PC of your dreams'],
    text: ['reel.cooling.x', 'Hard-tube loops, custom colours and mods, planned and built by our technicians.'] },
  { key: 'work', yt: 'xKGUvi2RxvE', ratio: 9 / 16, credit: 'YANGCOM Korea', film: 'thoth-pro-build', href: 'shop.html?cat=workstations',
    tag: ['reel.work.tag', 'Workstations'], title: ['reel.work.t', 'Made for the work that matters'],
    text: ['reel.work.x', 'RTX PRO graphics, ECC memory and quiet cooling for 3D, video, CAD and AI.'] },
  { key: 'gaming', yt: 'm7b_nqXqOHA', start: 642, end: 672, ratio: 16 / 9, credit: 'PC Elegance', href: 'shop.html?cat=gaming-pcs',
    tag: ['reel.gaming.tag', 'Gaming PCs'], title: ['reel.gaming.t', 'Every frame, every game'],
    text: ['reel.gaming.x', 'Hand-built gaming PCs from RTX 5060 to RTX 5090, burn-in tested before they ship.'] },
  { key: 'custom', yt: 'H3G55f0yz74', ratio: 16 / 9, credit: 'Goldgenie', film: 'anubis-ember-build', href: 'page.html?id=services#customisation',
    tag: ['reel.custom.tag', 'Customisation'], title: ['reel.custom.t', 'Make it yours'],
    text: ['reel.custom.x', 'Phone, headset, watch or PC: finishes, engraving and colours chosen by you.'] },
];

export const TRUST = [
  { key: 'trust.assembly', en: 'Hand-assembled & burn-in tested' },
  { key: 'trust.warranty', en: '1-year warranty, extendable to 3' },
  { key: 'trust.pay',      en: 'Card, bank transfer, crypto, Apple Pay & Google Pay' },
  { key: 'trust.ship',     en: 'Ready in 3–7 working days · delivered worldwide' },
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
// until then the cards use GILTRO's own illustrations with the names set in type.
export const PAY_MARKS = {};
// Operating-system logos in the PC builder. The Windows and Ubuntu logos are trademarks: Microsoft licenses the
// Windows logo to system builders through their OEM / distributor agreement, Canonical under its trademark policy.
// With permission, put the official files in media/os/ and list them here, e.g. { 'win11-pro': 'media/os/windows-11.svg' };
// until then the builder shows GILTRO's own marks in each brand's colours.
export const OS_LOGOS = {};

// ── Live settings from the back office (backend/, /api/v1/store/bootstrap) ────────────────────────────────────────────
// The values above are the defaults the site ships with. When the shop runs with its back office, the owner's saved
// settings, hero banners, categories and changes to the site's own products arrive here before any page module runs
// (top-level await), and are merged into the exports above. On a static copy (GitHub Pages) there is no API: the request
// fails fast and the defaults stay. `REMOTE` carries the rest for catalog.js.
export const API_BASE = new URL('../../api/v1/', import.meta.url).href;
export const REMOTE = await (async () => {
  if (globalThis.SEKHEM_SNAPSHOT || !/^https?:$/.test(globalThis.location?.protocol || '')) return null;
  if (globalThis.document?.querySelector('meta[name="sekhem-static"]')) return null;   // published static copy (build_public.py)
  try {
    const ctl = new AbortController(), timer = setTimeout(() => ctl.abort(), 2500);
    const r = await fetch(API_BASE + 'store/bootstrap', { signal: ctl.signal, credentials: 'same-origin' });
    clearTimeout(timer);
    return r.ok && /json/.test(r.headers.get('content-type') || '') ? await r.json() : null;
  } catch { return null; }
})();
if (REMOTE?.settings) {
  const s = REMOTE.settings, swap = (arr, next) => { if (Array.isArray(next)) arr.splice(0, arr.length, ...next); };
  if (s.brand) Object.assign(BRAND, s.brand);
  if (s.markets) { for (const k of Object.keys(MARKETS)) if (!(k in s.markets)) delete MARKETS[k]; Object.assign(MARKETS, s.markets); }
  if (s.currencies) Object.assign(CURRENCIES, s.currencies);
  swap(NO_SHIP, s.no_ship);
  if (s.shipping) Object.assign(SHIPPING, s.shipping);
  if (s.warranty) {
    WARRANTY_YEARS = s.warranty.years ?? WARRANTY_YEARS; WARRANTY_MIN_PRICE = s.warranty.min_price ?? WARRANTY_MIN_PRICE;
    swap(WARRANTY_EXTEND, s.warranty.extend); swap(WARRANTY_SKIP, s.warranty.skip);
  }
  if (s.store) {
    ASSEMBLY_FEE = s.store.assembly_fee ?? ASSEMBLY_FEE; TABBY = s.store.tabby ?? TABBY;
    if (s.store.default_market && MARKETS[s.store.default_market]) DEFAULT_MARKET = s.store.default_market;
  }
  swap(PAYMENTS, s.payments);
  swap(TRUST, s.trust);
}
// Hero banners: the owner's four slots (texts per language, picture or live 3D stage, order, schedule).
if (REMOTE?.banners_managed && REMOTE.banners?.length) HERO_BANNERS.splice(0, HERO_BANNERS.length, ...REMOTE.banners);   // all switched off → the defaults stay
