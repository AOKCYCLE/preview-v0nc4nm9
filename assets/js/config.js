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
export let PROCESSING_FEE = 5;     // AED per order, as the customer sees it (owner, 2026-11-29; settings store.processing_fee)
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
// Owner, 2026-11-29: only the UAE shows prices with VAT (and says so). GCC countries (vatAtCheckout) see prices without
// VAT and get it added at checkout as a percentage; other countries pay no VAT with us. Every order: + processing fee.
export const MARKETS = {
  AE: { name: 'United Arab Emirates', ar: 'الإمارات', cur: 'AED', rate: 1,       vat: 0.05, incl: true,  tax: 'VAT', ship: 0,   freeShip: 0,    eta: '3–7', tabby: true },
  SA: { name: 'Saudi Arabia',         ar: 'السعودية', cur: 'SAR', rate: 1.0365,  vat: 0.15, incl: false, vatAtCheckout: true,  tax: 'VAT', ship: 120, freeShip: 3000, eta: '5–11', tabby: true },
  KW: { name: 'Kuwait',               ar: 'الكويت',   cur: 'KWD', rate: 0.086003, vat: 0,    incl: false, vatAtCheckout: true,  tax: '',    ship: 150, freeShip: 3000, eta: '5–11', tabby: true },
  QA: { name: 'Qatar',                ar: 'قطر',      cur: 'QAR', rate: 1.0061, vat: 0,    incl: false, vatAtCheckout: true,  tax: '',    ship: 150, freeShip: 3000, eta: '5–11' },
  BH: { name: 'Bahrain',              ar: 'البحرين',  cur: 'BHD', rate: 0.10392, vat: 0.10, incl: false, vatAtCheckout: true,  tax: 'VAT', ship: 150, freeShip: 3000, eta: '5–11' },
  OM: { name: 'Oman',                 ar: 'عُمان',    cur: 'OMR', rate: 0.10627, vat: 0.05, incl: false, vatAtCheckout: true,  tax: 'VAT', ship: 150, freeShip: 3000, eta: '5–9' },
  EG: { name: 'Egypt',                ar: 'مصر',      cur: 'EGP', rate: 15.846,   vat: 0.14, incl: false,  tax: 'VAT', ship: 300, freeShip: 6000, eta: '5–13' },
  GB: { name: 'United Kingdom',       ar: 'المملكة المتحدة', cur: 'GBP', rate: 0.21621, vat: 0.20, incl: false, tax: 'VAT', ship: 450, freeShip: 8000, eta: '5–13' },
  US: { name: 'United States',        ar: 'الولايات المتحدة', cur: 'USD', rate: 0.27638, vat: 0, incl: false, tax: 'Sales tax', ship: 450, freeShip: 8000, eta: '5–13' },
  CA: { name: 'Canada',               ar: 'كندا',     cur: 'CAD', rate: 0.4001,  vat: 0,    incl: false, tax: 'GST/HST', ship: 500, freeShip: 8000, eta: '5–13' },
  AU: { name: 'Australia',            ar: 'أستراليا', cur: 'AUD', rate: 0.42357,  vat: 0.10, incl: false,  tax: 'GST', ship: 550, freeShip: 8000, eta: '5–13' },
  // Anywhere else in the world: priced in USD, import duties and taxes due on arrival (illustrative shipping).
  WW: { name: 'Rest of the world',    ar: 'باقي دول العالم', cur: 'USD', rate: 0.27638, vat: 0, incl: false, tax: 'Import duties', ship: 650, freeShip: 10000, eta: '5–13' },
  // Russia: high-end GPUs/CPUs are export-controlled (US/EU/UK). Keep disabled until legal sign-off.
  RU: { name: 'Russia',               ar: 'روسيا',    cur: 'RUB', rate: 21.78,   vat: 0.22, incl: true,  tax: 'VAT', ship: 600, freeShip: 0,    eta: '—', restricted: true },
};

export let DEFAULT_MARKET = 'AE';
// Country websites (owner, 2026-11-29, after microless.com): each market has its own address, uae.giltro.com,
// ksa.giltro.com, eg.giltro.com … (ui.js). serve.py reads these labels too: HTTPS certificates are issued only for them.
// Countries without an address use giltro.com, which still shows their currency.
export const COUNTRY_SITES = { domain: 'giltro.com', labels: { AE: 'uae', SA: 'ksa', KW: 'kw', QA: 'qa', BH: 'bh', OM: 'om', EG: 'eg',
  GB: 'uk', US: 'us', CA: 'ca', AU: 'au' } };   // no Russia: the shop cannot ship there (MARKETS.RU.restricted)

// ── Where we deliver ─────────────────────────────────────────────────────────────────────────────────────────────
// Every country in the world except these (the owner's list). Russia stays paused above until legal sign-off on
// export-controlled parts. Countries without their own market above are priced and taxed as 'WW'.
export const NO_SHIP = ['CF', 'IR', 'LY', 'ML', 'KP', 'PS', 'SO', 'SS', 'YE'];
// Delivery: every order takes 3–7 working days to prepare (it depends on the build — parts are checked and packed,
// PCs are assembled and burn-in tested), then the carrier's transit time for the destination. No same-day service.
export const SHIPPING = {
  carriers: ['Quiqup', 'DHL Express', 'FedEx', 'UPS', 'Aramex', 'SMSA Express', 'Emirates Post'],
  // The delivery company the buyer chooses at checkout (owner, 2026-11-30: Quiqup for deliveries inside the UAE, the
  // others abroad). where = countries, '*' = every country outside the UAE; track = the company's public tracking page
  // ({n} = tracking number). Same list as backend/carriers.py DEFAULTS; the owner edits it in Settings › Delivery.
  couriers: [
    { id: 'quiqup', name: 'Quiqup', track: 'https://track-parcel.quiqup.com/?quiqOrderId={n}', where: ['AE'], checkout: true },
    { id: 'dhl', name: 'DHL Express', track: 'https://www.dhl.com/ae-en/home/tracking.html?submit=1&tracking-id={n}', where: ['*'], checkout: true },
    { id: 'fedex', name: 'FedEx', track: 'https://www.fedex.com/fedextrack/?trknbr={n}', where: ['*'], checkout: true },
    { id: 'ups', name: 'UPS', track: 'https://www.ups.com/track?loc=en_AE&tracknum={n}', where: ['*'], checkout: true },
    { id: 'aramex', name: 'Aramex', track: 'https://www.aramex.com/ae/en/track/results?mode=0&ShipmentNumber={n}', where: ['*'], checkout: true },
    { id: 'smsa', name: 'SMSA Express', track: 'https://www.smsaexpress.com/ae/trackingdetails?tracknumbers={n}', where: ['SA', 'KW', 'BH', 'QA', 'OM', 'EG'], checkout: true },
    { id: 'emirates-post', name: 'Emirates Post', track: 'https://www.emiratespost.ae/all-services/track-a-package', where: ['*'], checkout: true },
  ],
  prepDays: '3–7',
  // transit = working days from dispatch; who = the carrier used for that lane
  lanes: [
    { id: 'uae',   where: ['AE'],                   transit: '',    who: 'Quiqup' },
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
  AED: 1, USD: 0.27638, EUR: 0.25919, GBP: 0.21621, SAR: 1.0365, KWD: 0.086003, QAR: 1.0061, BHD: 0.10392, OMR: 0.10627,
  EGP: 15.846, JOD: 0.19596, IQD: 437.61, MAD: 2.8467, TRY: 14.99, INR: 26.235, PKR: 79.83, BDT: 35.682, LKR: 96.043,
  CNY: 1.8717, HKD: 2.1652, JPY: 45.082, KRW: 370.23, SGD: 0.36301, MYR: 1.169, IDR: 5221.6, PHP: 18.075, THB: 9.5368,
  AUD: 0.42357, NZD: 0.51999, CAD: 0.4001, CHF: 0.2387, SEK: 2.9058, NOK: 2.7661, DKK: 1.9362, PLN: 1.1502,
  ZAR: 4.9198, NGN: 409.21, KES: 37.222, BRL: 1.6058, MXN: 5.5737,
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
  // Amun III again (the Amun series is back, 2026-12-01; ELIXIR is not in the gaming PC list)
  { key: 'pcs', product: 'amun-classic-3', stage: { accent: 'crimson', finish: 'obsidian' }, count: 'gaming-pcs', href: 'shop.html?cat=gaming-pcs', image: null,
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

// Home "Explore" cards (owner, 2026-11-28/29, after porsche.com): four square cards the size of the series cards, each a
// muted, looping film of our own (media/video/<film>-1080.mp4 + .jpg poster, rendered in 4K with GILTRO on the case)
// and an Explore link. The YouTube clips first used (IFR Extras 8lJpFNysd8U, YANGCOM Korea xKGUvi2RxvE, PC Elegance
// m7b_nqXqOHA, Goldgenie H3G55f0yz74) carried other companies' logos and watermarks, which may not be cropped or hidden;
// a card can still take `yt` (+ `ratio`, `start`, `end`, `credit`) to play a YouTube clip in YouTube's own player.
// Gaming and Customisation play stock clips (owner, 2026-11-29: "free stock clips") from mixkit.co under its Stock Video
// Free License (commercial use and edits allowed, no credit needed): #51624 "A hand moving a RGB gaming mouse" and #3673
// "Machinery of a very close watch". Each is cropped to 4:5 (the gaming clip's crop follows the hand and leaves out a
// blurred shop sign; the watch crop leaves out the movement's engraved lettering), graded, looped with a 0.7–0.8 s
// cross-fade and encoded small (reel-gaming / reel-custom). Mixkit #41656 was dropped: its keyboard and screen show the
// Corsair and Samsung names. Workstations plays Mixkit #41276 "Editing a video on an audiovisual workstation" (same
// licence): only its first 5 s, a square crop on the editor and the two screens, played forward then back (reel-work);
// the rest of that clip shows a Logitech mouse, a keyboard badge and an audio interface's maker, so it is not used.
// Mixkit and Coverr have no premium PC-building or water-cooling footage (Pexels and Pixabay disallow AI tools in
// robots.txt), so "Build the PC of your dreams" plays our own montage (reel-build, owner 2026-11-29: "make any other
// video as you think"): 4:5 close-ups of the pump, fans and GILTRO plate from the 4K 360° films of Amun X (red),
// Anubis IV (gold), Osiris III white and Osiris Apex (green), 10.8–13.8 s of each, cross-faded into a seamless loop.
// Owner, 2026-11-29: "replace this card with this video" — the card now plays the owner's own film of a white custom
// water-cooled build (reel-cooling: a 5:4 band through the middle of the portrait clip, cleaned of compression blocks,
// scaled to 1600 × 1280, sharpened and cross-faded into a loop). reel-build stays on disk.
// Owner, 2026-11-30: "change this card to this, cinematic, full quality" — reel-watercool: the yellow hard-tube build
// (a clip the owner supplied, 1080 × 1920, 7.7 s; confirm the right to publish it before going live). A square window per shot (the close-ups on the reservoir and the GPU block, then
// a slow eased tilt up the finished build), 0.2 s dissolves instead of hard cuts, the end dissolving into the start for a
// seamless 6.4 s loop, a light clean-up of compression noise, a filmic grade (soft S-curve, teal shadows / warm
// highlights, gentle vignette), Lanczos to 1440 × 1440, x264 CRF 20 (slower). reel-cooling stays on disk.
// Owner, 2026-11-30: the Workstations card plays reel-rog ("cinematic, more zoom in, crystal quality"): the owner's
// supplied clip of an RGB build orbiting on a desk (YouTube Shorts jTUKRoua-0I, 1080 × 1920, one 7.8 s shot; confirm
// the right to publish it before going live). A tighter square on the interior
// (radiator fans, GPU, reservoir), a slow 1.0 → 1.2 push-in, deblocked and denoised, Lanczos to 1440 × 1440, the same
// grade, the end dissolving into the start for a 7.2 s loop, x264 CRF 19. reel-work stays on disk.
// Owner, 2026-11-30: the Customisation card plays reel-gold ("very good quality"): a supplied concept clip of a gold
// folding phone (1080 × 1920, 24 s; confirm the right to publish it before going live). Only its first 14.5 s — the
// fold-open reveal and the home screen; the last shot is a full-screen Ferrari logo and is left out — in a 1000 px square
// on the phone that keeps the car's wheel badge and key fob out of frame, a slow 1.03 → 1.13 push-in, a 0.35 s dissolve
// at the cut, deblocked and denoised, Lanczos to 1440 × 1440, the same grade, a 13.6 s loop, x264 CRF 19. reel-custom stays on disk.
// Owner, 2026-11-30 (second pass): the Customisation card plays reel-gold2: the same gold-phone clip re-cut to open on
// its best scene (the lit home screen, 13.8–17.6 s, a 960 px square), then the fold-open reveal (0.6–2.9 s, an 820 px
// square), 0.4 s dissolves, the end dissolving into the start (5.3 s loop); the poster is the film's own first frame.
// The car's badges, the key fob and the closing logo shot stay out of frame. reel-gold stays on disk.
// Owner, 2026-11-30: the Gaming PCs card plays reel-room ("Dream Gaming Room Setup", a 720 × 1280 clip the owner
// supplied; confirm the right to publish it): the wide room first, then the shelves and the PC, the monitor and the desk,
// 720 px squares to 1080, 0.25 s dissolves, a 4.1 s loop. reel-gaming stays on disk.
// Owner, 2026-11-30 (third pass): the Gaming PCs card plays reel-rog5090, cut from the owner's "Ultimate Dream 4k Gaming
// PC Build" clip (1080 × 1920 at 60 fps, creator credit "Technical NG"; confirm the right to publish it): seven shots of
// the finished ASUS ROG / RTX 5090 build (pump screen, lit fans, the RTX 5090, inside, the frame turning, the lit build),
// slow motion from the real 60 fps frames, dissolves / dips to black / one zoom, a soft glow and the same grade, 1080 px
// squares to 1440, a 13.2 s loop like HYPERPC's home film (tools/media/make_rog5090.py). No shop name is added to the
// product. reel-room stays on disk.
// Owner, 2026-11-30 (fourth pass): "Make it yours" plays reel-gold3: the gold-phone clip as it is, its first 11 s (the
// fold-open, the gold ring, the screen coming on), a 1080 px square from y 220 to 1440, a 0.5 s dissolve back to the
// start (10.5 s loop); the poster is the owner's chosen frame at 0:19 (the plain gold phone). reel-gold2 stays on disk.
// The ELIXIR builds (elixir.html; owner, 2026-11-30, after hyperpc.ae/concept, named ELIXIR by the owner: "HYPERPC names this CONCEPT,
// you give them a name"): "5 builds black, 5
// white … with the specs; any dummy image, I will give you the product later"). The four Amun families are real products
// (specs, prices and photos from the catalogue); `preview` is a fifth slot with placeholder specs and a stand-in photo
// until the owner's build and photos arrive: then give it `id` (an Amun family) and drop `preview`.
// Photos: each family's black / white edition photo; to use the owner's own, set `photos: { black, white }` on an entry.
export const CONCEPT = [
  // black and white photos: each family's house photos (house-photos.json: the owner's builds, and their white editions);
  // prices: elixir-data.js
  { id: 'amun-1' },
  { id: 'amun-2' },
  { id: 'amun-3' },
  { id: 'amun-x' },
  { key: 'amun-v', preview: true, name: 'ELIXIR PRO MAX', href: 'contact.html?topic=elixir',
    // the owner's photo (2026-11-30: "make this the last build and the price 180K"); AED 180,000 / 185,500 in elixir-data.js
    tagline: ['cc.v.t2', 'Open-bench showcase with a twin-GPU hardline loop.'],
    photos: { black: 'media/products/cutout/AMUN-V-BLK.webp', white: 'media/products/cutout/AMUN-V-WHT.webp' },
    specs: { Graphics: '2 × ASUS ROG ASTRAL GeForce RTX 5090 32 GB', Processor: 'AMD Ryzen 9 9950X3D', Motherboard: 'ASUS ROG CROSSHAIR X870E HERO',
      Memory: '64 GB Corsair DOMINATOR Titanium RGB DDR5', Storage: '4 TB Samsung 990 PRO + 2 TB Samsung 9100 PRO', Cooling: 'Custom hardline loop · Level III · open bench' } },
];
export const REELS = [
  { key: 'cooling', film: 'reel-watercool', href: 'elixir.html',
    tag: ['reel.cooling.tag', 'Custom water cooling'], title: ['reel.cooling.t', 'Build the PC of your dreams'],
    text: ['reel.cooling.x2', 'Hard-tube loops and custom mods, built by our technicians.'] },
  { key: 'work', film: 'reel-rog', href: 'shop.html?cat=workstations',
    tag: ['reel.work.tag', 'Workstations'], title: ['reel.work.t', 'Made for the work that matters'],
    text: ['reel.work.x2', 'RTX PRO graphics and ECC memory for 3D, video, CAD and AI.'] },
  // Explore opens the five series with their builds (owner, 2026-12-03: "when customer clicks Explore he goes there
  // directly and finds these builds"); the page links on to every gaming PC
  { key: 'gaming', film: 'reel-rog5090', href: 'gaming-pcs.html',
    tag: ['reel.gaming.tag', 'Gaming PCs'], title: ['reel.gaming.t', 'Every frame, every game'],
    text: ['reel.gaming.x2', 'Hand-built from RTX 5060 to RTX 5090, burn-in tested.'] },
  // Explore opens the atelier phones directly (owner, 2026-12-02: "when we click Explore it goes directly inside").
  // 2026-12-03 (owner: "this banner remove it from here, add it instead of the card of the Ferrari, make the card more
  // premium and attractive"): the GILTRO Atelier film (the black wave phone, its side engraving removed, slow motion,
  // a 7.6 s forward-and-back loop) and the Atelier's own words, in the card's premium dress (setup.css .xc-custom)
  // 2026-12-04 (owner: "I told you just cut the magnetic cover part and leave the burgundy phone and the other one"): the
  // whole film minus the magnetic cover: the black wave phone, the gold-and-burgundy close-up (engraved GILTRO frame by
  // frame), the row of five burgundy phones shown in full; slow motion, faded from and to black so it loops (4.9 s)
  { key: 'custom', film: 'reel-atelier2', href: 'shop.html?cat=luxury-phones',
    tag: ['reel.custom.tag2', 'GILTRO Atelier'], title: ['reel.custom.t2', 'Made exclusively to your order'],
    text: ['reel.custom.x4', 'Numbered smartphones in gold, leather, enamel and meteorite, engraved GILTRO and finished by hand.'] },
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
    ASSEMBLY_FEE = s.store.assembly_fee ?? ASSEMBLY_FEE; PROCESSING_FEE = s.store.processing_fee ?? PROCESSING_FEE; TABBY = s.store.tabby ?? TABBY;
    if (s.store.default_market && MARKETS[s.store.default_market]) DEFAULT_MARKET = s.store.default_market;
  }
  swap(PAYMENTS, s.payments);
  swap(TRUST, s.trust);
}
// Hero banners: the owner's four slots (texts per language, picture or live 3D stage, order, schedule).
if (REMOTE?.banners_managed && REMOTE.banners?.length) HERO_BANNERS.splice(0, HERO_BANNERS.length, ...REMOTE.banners);   // all switched off → the defaults stay
// The hero, after HYPERPC (owner, 2026-11-30: "the hero banner exactly the same as HYPERPC, how it slides and all, even the
// sizes"; "first the picture, then the video"): three cards, the active one centred with its neighbours peeking. 1) the
// owner's Goku atelier banner (Downloads/ultra-high-resolution-8k.jpg, 1280 × 720, clean; a 4:5 crop of the case for
// phones), 5 s; 2) the "Ultimate Blackout 2026 Gaming PC Build" film (PC Elegance, owner-supplied; confirm the right to
// publish it), 13.2 s like HYPERPC's, played through then the next card; 3) "your time" (owner, 2026-11-30: "remove this
// [the upgrade centre] and add this banner, about the details we take care of, it's your time to change your PC":
// Downloads/clean-4k-resolution-banner.jpg, 1280 × 720, a 4:5 crop of the case for phones), 5 s. The upgrade-centre
// pictures stay in media/banners. home.js → hbPlace / FILMS. While this is set, the back office's banner slots wait (set HERO_HYPER to
// null to bring them back).
export const HERO_HYPER = [
  { key: 'atelier', hyper: true, count: 'gaming-pcs', ms: 5000, href: 'page.html?id=modding', alt: false,
    image: 'media/banners/goku-atelier.webp', imageMobile: 'media/banners/goku-atelier-m.webp',
    title: ['hb.atelier.title', 'GILTRO Atelier'], text: ['hb.atelier.text', 'One-of-a-kind builds, painted, sculpted and assembled by hand.'],
    cta: ['hb.atelier.cta', 'Commission a build'], tab: ['hb.atelier.tab', 'Atelier'] },
  { key: 'film', hyper: true, count: 'gaming-pcs', href: 'shop.html?cat=gaming-pcs',
    film: { desktop: 'media/video/hero-blackout-13-1080.mp4', mobile: 'media/video/hero-blackout-13-m.mp4',
      poster: 'media/video/hero-blackout-13.webp', posterMobile: 'media/video/hero-blackout-13-m.webp' },
    title: ['hb.film.title', 'Power, forged by hand.'], cta: ['hb.film.cta', 'Find your PC'], tab: ['hb.film.tab', 'Gaming PCs'] },
  { key: 'yourtime', hyper: true, count: 'gaming-pcs', ms: 5000, href: 'shop.html?cat=gaming-pcs', alt: false,
    image: 'media/banners/your-time.webp', imageMobile: 'media/banners/your-time-m.webp',
    title: ['hb.time.title', 'Every detail, taken care of.'], text: ['hb.time.text', 'Now it’s your time to change your PC.'],
    cta: ['hb.time.cta', 'Choose your new PC'], tab: ['hb.time.tab', 'Your new PC'] },
];
if (HERO_HYPER?.length) HERO_BANNERS.splice(0, HERO_BANNERS.length, ...HERO_HYPER);
// Sale campaigns (Black Friday, Eid …) from the back office: the bar and home banner load only while one is live
if (REMOTE?.campaigns?.length) import('./campaign.js?v=fa0ed293f0').then(m => m.start(REMOTE)).catch(e => console.warn('campaign', e));
