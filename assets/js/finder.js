// Home page: "Which GILTRO is right for you?" (series comparison), "Find your match" quiz, why-us numbers and
// secure-checkout payment chips. Everything is computed from the real builds — no invented FPS figures.
import { $, $$, t, esc, money, mediaHTML, hydrateMedia, refreshPrices, ICON, glyph, reduceMotion, swapMedia } from './ui.js?v=63a0d973d9';
import { PRODUCTS, SERIES, TIERS } from './catalog.js?v=63a0d973d9';
import { part, fullName } from './parts.js?v=63a0d973d9';
import { PAYMENTS, PAY_MARKS, BRAND, PARTNERS, PARTNER_ICONS } from './config.js?v=63a0d973d9';
import { ACCENT_HEX } from './art.js?v=63a0d973d9';

// Business numbers shown on the page — edit to match your operations.
export const PROMISE = { deliveryDays: '3–7' };   // working days to prepare an order (depends on the build), then transit

const FAMS = PRODUCTS.filter(p => p.family);
const rankOf = chip => { const c = String(chip || ''); return /PRO|Ada/.test(c) ? 7 : /5090/.test(c) ? 6 : /5080/.test(c) ? 5 : /5070 Ti|9070 XT/.test(c) ? 4 : /5070|9070/.test(c) ? 3 : /5060 Ti|9060/.test(c) ? 2 : 1; };
const short = s => String(s || '').replace(/[®™]/g, '').replace(/\s*\[.*?\]/g, '').replace(/\(F\)/, 'F').replace(/ Desktop Processor.*$/, '').replace(/^(NVIDIA|AMD|Intel)\s+/, '').replace(/\s+/g, ' ').trim();
const bestRange = (lo, hi) => { const a = bestFor(lo), b = bestFor(hi); return a === b ? a : `${a.split(' ')[0]} → ${b}`; };
const variants = fam => fam.family.variants.map(v => ({ fam, v, gpu: part('gpu', v.build.gpu), cpu: part('cpu', v.build.cpu), ram: part('ram', v.build.ram), ssd: part('storage', v.build.storage) }))
  .map(x => ({ ...x, rank: rankOf(x.gpu?.chip || x.gpu?.name), cores: x.cpu?.cores || 0 }));
const bestFor = r => (r >= 5 ? '4K gaming + creation' : r >= 3 ? '1440p gaming + streaming' : '1080p gaming');
const range = arr => { const u = [...new Set(arr.filter(Boolean))]; return u.length > 2 ? `${u[0]} – ${u.at(-1)}` : u.join(' or '); };

// ── Series comparison ─────────────────────────────────────────────────────
// The Colours row picks the colour for that series (owner, 2026-11-27): the column's picture, its "from" price and
// its Configure link all follow the dot, in place.
const PC_DOT = { black: ['#2b2b30', '#0b0b0d'], white: ['#f4f2ee', '#c9c6bf'] };
const colourWord = c => (c === 'white' ? t('pdp.white', 'White') : t('pdp.black', 'Black'));
let COLS = [];
function compareHTML() {
  const cols = ['anubis', 'osiris', 'amun', 'bastet'].map(k => {
    const fams = FAMS.filter(p => p.series === k); if (!fams.length) return null;
    const all = fams.flatMap(variants).sort((a, b) => a.v.price - b.v.price);
    const top = all.at(-1), low = all[0], S = SERIES[k];
    const colors = [...new Set(all.map(x => x.v.color))].sort((a, b) => (a === top.v.color ? -1 : b === top.v.color ? 1 : 0));
    return { k, S, fams, low, top, all, colors,
      gpu: range(all.map(x => x.gpu?.chip).sort((a, b) => rankOf(a) - rankOf(b))), cpu: range(all.map(x => short(x.cpu?.name)).sort()),
      ram: range([...new Set(all.map(x => x.ram?.capacity))].sort((a, b) => a - b).map(c => `${c} GB`)), ssd: range([...new Set(all.map(x => x.ssd?.capacity))].sort((a, b) => a - b).map(c => `${c} TB`)) };
  }).filter(Boolean);
  COLS = cols;
  const row = (label, ic, f) => `<div class="cmp-row"><span class="cmp-label">${ic ? glyph(ic, { size: 16 }) : ''}${label}</span>${cols.map(c => `<span>${f(c)}</span>`).join('')}</div>`;
  return `<div class="cmp" style="--n:${cols.length}">
    <div class="cmp-row cmp-head"><span></span>${cols.map(c => `<a class="cmp-col" href="shop.html?series=${c.k}" style="--ca:${ACCENT_HEX[c.S.accent]}" data-cmp-col="${c.k}">
      <span class="cmp-media" data-cmp-media>${mediaHTML(c.top.v.photo || c.top.v.media, { size: 360, alt: c.S.name })}</span><i class="cmp-bar"></i><b>${esc(c.S.name)}</b><small>${t('pan.from', 'From')} <span data-price="${c.low.v.price}" data-cmp-from>${money(c.low.v.price)}</span></small></a>`).join('')}</div>
    ${row(t('cmp.best', 'Best for'), '', c => esc(bestRange(Math.min(...c.all.map(x => x.rank)), Math.max(...c.all.map(x => x.rank)))))}
    ${row(t('cmp.gpu', 'Graphics'), 'eye', c => esc(c.gpu))}
    ${row(t('cmp.cpu', 'Processor'), 'djed', c => esc(c.cpu))}
    ${row(t('cmp.ram', 'Memory'), 'was', c => esc(c.ram))}
    ${row(t('cmp.ssd', 'Storage'), 'feather', c => esc(c.ssd))}
    ${row(t('cmp.colours', 'Colours'), '', c => `<span class="card-colors cmp-colors" role="radiogroup" aria-label="${esc(c.S.name)} · ${t('cmp.colours', 'Colours')}">${c.colors.map((cl, i) => `<button type="button" class="card-sw" role="radio" aria-checked="${i === 0}" data-cmp-sw="${c.k}:${cl}" aria-label="${esc(colourWord(cl))}" title="${esc(colourWord(cl))}" style="--c1:${PC_DOT[cl]?.[0] || '#555'};--c2:${PC_DOT[cl]?.[1] || '#222'}"><i></i></button>`).join('')}<span class="card-sw-name" data-cmp-name="${c.k}">${esc(colourWord(c.colors[0]))}</span></span>`)}
    <div class="cmp-row cmp-cta"><span></span>${cols.map(c => `<a class="cmp-btn" style="--ca:${ACCENT_HEX[c.S.accent]}" href="configure.html?preset=${c.fams[0].id}&color=${c.colors[0]}" data-cmp-cfg="${c.k}">${t('cmp.configure', 'Configure')}</a>`).join('')}</div>
  </div>`;
}

// ── Find your match ───────────────────────────────────────────────────────
const Q = { screen: '1440p', use: 'competitive', color: 'black' };
const NEED = { '1080p': 2, '1440p': 4, '4k': 5 };
function match() {
  const need = NEED[Q.screen] + (Q.use === 'open' && Q.screen !== '1080p' ? 0 : 0), cores = Q.use === 'create' ? 8 : 0;
  const pool = FAMS.flatMap(variants).filter(x => x.v.color === Q.color);
  const ok = pool.filter(x => x.rank >= need && x.cores >= cores).sort((a, b) => a.v.price - b.v.price);
  return ok[0] || pool.sort((a, b) => b.rank - a.rank)[0];
}
function quizHTML() {
  const opt = (k, v, label, sub = '') => `<button class="qz-opt" aria-pressed="${Q[k] === v}" data-q="${k}:${v}">${label}${sub ? `<small>${sub}</small>` : ''}</button>`;
  return `<div class="qz"><div class="qz-qs">
      <div class="qz-q"><span class="qz-n">1</span><b class="qz-h">${t('qz.screen', 'What screen do you play on?')}</b><div class="qz-row">${opt('screen', '1080p', '1080p')}${opt('screen', '1440p', '1440p')}${opt('screen', '4k', '4K')}</div></div>
      <div class="qz-q"><span class="qz-n">2</span><b class="qz-h">${t('qz.use', 'What do you mostly do?')}</b><div class="qz-row">${opt('use', 'competitive', t('qz.comp', 'Competitive games'), 'CS2, Valorant, Warzone')}${opt('use', 'open', t('qz.open', 'Big open worlds'), 'GTA, Forza, Cyberpunk')}${opt('use', 'create', t('qz.create', 'Streaming or creating'), 'OBS, editing, 3D')}</div></div>
      <div class="qz-q"><span class="qz-n">3</span><b class="qz-h">${t('qz.color', 'Dark or light?')}</b><div class="qz-row">${opt('color', 'black', `<span class="qz-sw" style="--c1:#2b2b30;--c2:#0b0b0d"></span>${t('pdp.black', 'Black')}`)}${opt('color', 'white', `<span class="qz-sw" style="--c1:#f4f2ee;--c2:#c9c6bf"></span>${t('pdp.white', 'White')}`)}</div></div>
    </div><div class="qz-result" data-qz-result aria-live="polite"></div></div>`;
}
function renderMatch() {
  const m = match(), box = $('[data-qz-result]'); if (!m || !box) return;
  const S = SERIES[m.fam.series], tier = m.v.tier === 'std' ? '' : ` ${TIERS[m.v.tier]}`;
  box.style.setProperty('--ca', ACCENT_HEX[S.accent]);
  box.innerHTML = `<div class="qz-top"><p class="eyebrow">${t('qz.yours', 'Your match')}</p><span class="qz-glyph">${glyph(S.glyph, { size: 18 })}</span></div>
    <h3>${esc(m.fam.name)}${esc(tier)}</h3>
    <p class="qz-for">${esc(bestFor(m.rank))}</p>
    <div class="qz-media">${mediaHTML(m.v.photo || m.v.media, { size: 620, alt: m.fam.name })}</div>
    <ul class="qz-specs">${[[t('ct.gpu', 'Graphics'), m.gpu?.chip], [t('ct.cpu', 'Processor'), short(m.cpu?.name)], [t('ct.ram', 'Memory'), m.ram?.capacity && `${m.ram.capacity} GB`]].filter(x => x[1]).map(([k, v]) => `<li><small>${k}</small><b>${esc(v)}</b></li>`).join('')}</ul>
    <div class="qz-buy"><p class="qz-price"><small>${t('pan.from', 'From')}</small> <b data-price="${m.v.price}">${money(m.v.price)}</b></p>
      <a class="cmp-btn" style="--ca:${ACCENT_HEX[S.accent]}" href="configure.html?preset=${m.fam.id}&tier=${m.v.tier}&color=${m.v.color}">${t('qz.cfg', 'Configure {name}', { name: esc(m.fam.name + tier) })} ${ICON.arrow}</a></div>
    <a class="qz-more" href="product.html?id=${m.fam.id}&tier=${m.v.tier}&color=${m.v.color}">${t('tc.details', 'Details')} ${ICON.arrow}</a>`;
  if (!reduceMotion) { box.classList.remove('pop'); void box.offsetWidth; box.classList.add('pop'); }
  hydrateMedia(box); refreshPrices(box);
}

// ── Partners + payments ───────────────────────────────────────────────────
// Payment cards open in place (aria-expanded) to show the details — no page jump.

// Card art: GILTRO's own illustrations (no third-party logos — see PAY_MARKS in config.js for official marks).
const PAY_ART = {
  card: `<svg viewBox="0 0 320 200" aria-hidden="true"><defs>
      <linearGradient id="pa-c1" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2A3038"/><stop offset=".55" stop-color="#14181D"/><stop offset="1" stop-color="#0A0C0F"/></linearGradient>
      <linearGradient id="pa-c2" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#3B424C"/><stop offset="1" stop-color="#1A1F25"/></linearGradient>
      <linearGradient id="pa-chip" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#E9E7E1"/><stop offset=".5" stop-color="#9DA1A7"/><stop offset="1" stop-color="#D9DADC"/></linearGradient></defs>
    <g transform="rotate(-9 200 90)"><rect x="96" y="22" width="196" height="124" rx="14" fill="url(#pa-c2)" stroke="rgba(242,240,234,.16)"/><path d="M96 54h196" stroke="rgba(0,0,0,.55)" stroke-width="18"/></g>
    <rect x="26" y="58" width="214" height="134" rx="15" fill="url(#pa-c1)" stroke="rgba(242,240,234,.22)"/>
    <path class="pa-sheen" d="M26 120 L240 70 L240 96 L26 146z" fill="rgba(242,240,234,.05)"/>
    <rect x="46" y="90" width="34" height="26" rx="5" fill="url(#pa-chip)"/><path d="M46 103h34M63 90v26M55 90v26M71 90v26" stroke="rgba(20,24,29,.45)" stroke-width="1"/>
    <g class="pa-acc" fill="none" stroke-width="2.2" stroke-linecap="round"><path d="M96 96a12 12 0 0 1 0 14"/><path d="M103 91a20 20 0 0 1 0 24"/><path d="M110 86a28 28 0 0 1 0 34"/></g>
    <text x="46" y="148" class="pa-num">•••• •••• •••• 2026</text><text x="46" y="174" class="pa-small">CREDIT · DEBIT</text><text x="222" y="174" text-anchor="end" class="pa-small">12/29</text>
    <text x="222" y="84" text-anchor="end" class="pa-mark">GILTRO</text></svg>`,
  bank: `<svg viewBox="0 0 320 200" aria-hidden="true"><defs><linearGradient id="pa-b1" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#23292F"/><stop offset="1" stop-color="#0C0F12"/></linearGradient></defs>
    <rect x="30" y="34" width="260" height="146" rx="16" fill="url(#pa-b1)" stroke="rgba(242,240,234,.2)"/>
    <g fill="none" stroke="rgba(242,240,234,.85)" stroke-width="2" stroke-linejoin="round"><path d="M56 82l26-14 26 14z"/><path d="M60 86h44M62 112h40M66 88v22M77 88v22M88 88v22M99 88v22"/></g>
    <text x="128" y="80" class="pa-small">IBAN</text><text x="128" y="98" class="pa-num">AE•• •••• •••• 2026</text>
    <text x="128" y="122" class="pa-small">SWIFT / BIC</text><text x="128" y="140" class="pa-num">•••• AE AD</text>
    <g class="pa-acc" fill="none" stroke-width="2.2" stroke-linecap="round"><path d="M56 156h150"/><path d="M196 148l10 8-10 8"/></g>
    <circle cx="232" cy="156" r="10" class="pa-dot"/><text x="254" y="160" class="pa-small">OK</text></svg>`,
  crypto: `<svg viewBox="0 0 320 200" aria-hidden="true"><defs><linearGradient id="pa-k1" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#20262D"/><stop offset="1" stop-color="#0A0C0F"/></linearGradient>
      <pattern id="pa-hex" width="28" height="24" patternUnits="userSpaceOnUse"><path d="M7 0h14l7 12-7 12H7L0 12z" fill="none" stroke="rgba(242,240,234,.06)"/></pattern></defs>
    <rect x="30" y="34" width="260" height="146" rx="16" fill="url(#pa-k1)" stroke="rgba(242,240,234,.2)"/><rect x="30" y="34" width="260" height="146" rx="16" fill="url(#pa-hex)"/>
    <g class="pa-coins" font-family="Manrope, system-ui, sans-serif" font-weight="700" text-anchor="middle">
      <circle cx="118" cy="104" r="40" fill="#14181D" stroke="rgba(242,240,234,.55)" stroke-width="2"/><text x="118" y="118" font-size="40" fill="#F2F0EA">₿</text>
      <circle cx="172" cy="114" r="36" fill="#171B20" stroke="rgba(242,240,234,.4)" stroke-width="2"/><text x="172" y="127" font-size="34" fill="#CFCDC7">Ξ</text>
      <circle cx="222" cy="104" r="32" fill="#1B2026" class="pa-coin" stroke-width="2"/><text x="222" y="116" font-size="32" class="pa-coin-t">₮</text></g>
    <text x="52" y="166" class="pa-small">ON-CHAIN · PRICE LOCKED</text></svg>`,
  apple: `<svg viewBox="0 0 320 200" aria-hidden="true"><defs><linearGradient id="pa-p1" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2B3139"/><stop offset="1" stop-color="#0B0D10"/></linearGradient></defs>
    <rect x="112" y="14" width="96" height="176" rx="20" fill="url(#pa-p1)" stroke="rgba(242,240,234,.3)" stroke-width="2"/><rect x="146" y="22" width="28" height="7" rx="3.5" fill="#050607"/>
    <path d="M210 54v26" stroke="rgba(242,240,234,.5)" stroke-width="3" stroke-linecap="round"/>
    <g class="pa-acc" fill="none" stroke-width="2" stroke-linecap="round"><path d="M220 58h10M220 66h14M220 74h10"/></g>
    <rect x="122" y="70" width="76" height="48" rx="7" fill="#1B2026" stroke="rgba(242,240,234,.25)"/><rect x="126" y="62" width="68" height="42" rx="7" fill="#262C33" stroke="rgba(242,240,234,.3)"/>
    <rect x="132" y="76" width="14" height="10" rx="2" fill="#C9CBCE"/>
    <g fill="none" stroke="rgba(242,240,234,.75)" stroke-width="2" stroke-linecap="round"><path d="M146 138h-6v6M174 138h6v6M146 166h-6v-6M174 166h6v-6"/></g>
    <circle cx="160" cy="152" r="5" class="pa-dot"/></svg>`,
  google: `<svg viewBox="0 0 320 200" aria-hidden="true"><defs><linearGradient id="pa-g1" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2B3139"/><stop offset="1" stop-color="#0B0D10"/></linearGradient></defs>
    <rect x="70" y="20" width="92" height="166" rx="18" fill="url(#pa-g1)" stroke="rgba(242,240,234,.3)" stroke-width="2" transform="rotate(-8 116 103)"/>
    <g transform="rotate(-8 116 103)"><circle cx="116" cy="34" r="3.5" fill="#050607"/><rect x="84" y="66" width="64" height="40" rx="7" fill="#262C33" stroke="rgba(242,240,234,.3)"/><rect x="90" y="78" width="13" height="9" rx="2" fill="#C9CBCE"/>
      <path d="M92 128h48M92 140h32" stroke="rgba(242,240,234,.3)" stroke-width="5" stroke-linecap="round"/></g>
    <g class="pa-acc" fill="none" stroke-width="2.4" stroke-linecap="round"><path d="M182 90a16 16 0 0 1 0 24"/><path d="M192 82a28 28 0 0 1 0 40"/><path d="M202 74a40 40 0 0 1 0 56"/></g>
    <rect x="222" y="66" width="64" height="86" rx="10" fill="#14181D" stroke="rgba(242,240,234,.25)"/><rect x="230" y="76" width="48" height="26" rx="4" fill="#0A0C0F" stroke="rgba(242,240,234,.15)"/>
    <path d="M232 116h12M250 116h12M268 116h8M232 130h12M250 130h12M268 130h8" stroke="rgba(242,240,234,.35)" stroke-width="4" stroke-linecap="round"/></svg>`,
};
const PAY_INFO = {
  card: { sub: ['pay.cardS', 'Visa · Mastercard · American Express'], when: ['pay.instant', 'Instant'], marks: ['visa', 'mastercard', 'amex'],
    pts: [['pay.card1', 'Credit or debit, charged in your local currency'], ['pay.card2', 'Verified with your bank by 3‑D Secure'], ['pay.card3', 'Your card number never touches our servers']] },
  bank: { sub: ['pay.bankS', 'Local & international · IBAN / SWIFT'], when: ['pay.cleared', 'When the transfer clears'], marks: [],
    pts: [['pay.bank1', 'Our bank details arrive with your order confirmation'], ['pay.bank2', 'Ideal for large, business and government orders'], ['pay.bank3', 'Your build starts the moment the funds arrive']] },
  crypto: { sub: ['pay.cryptoS', 'USDT · USDC · BTC · ETH'], when: ['pay.chain', 'After on-chain confirmation'], marks: [],
    pts: [['pay.crypto1', 'Through a licensed crypto payment provider'], ['pay.crypto2', 'The price is locked in your currency at checkout'], ['pay.crypto3', 'Pay from any wallet or exchange account']] },
  apple: { sub: ['pay.appleS', 'iPhone · iPad · Mac · Apple Watch'], when: ['pay.instant', 'Instant'], marks: ['applepay'],
    pts: [['pay.apple1', 'Confirm with Face ID, Touch ID or a double-click'], ['pay.apple2', 'Your card number is never shared with us'], ['pay.apple3', 'Works in Safari and on any device with Wallet']] },
  google: { sub: ['pay.googleS', 'Android · Chrome · Wear OS'], when: ['pay.instant', 'Instant'], marks: ['googlepay'],
    pts: [['pay.google1', 'Pay with the cards saved in your Google account'], ['pay.google2', 'Protected by your phone’s screen lock'], ['pay.google3', 'One tap in Chrome or on Android']] },
};
const tt = ([k, en], vars) => t(k, en, vars);
const plus = '<i class="xp-plus" aria-hidden="true"></i>';
const more = (id, body) => `<div class="xp-more" id="${id}" role="region"><div class="xp-in">${body}</div></div>`;
const list = pts => `<ul class="xp-list">${pts.map(p => `<li>${ICON.check}<span>${p}</span></li>`).join('')}</ul>`;

// "Our partners" — once on the home page, where the "Why GILTRO" numbers used to be (owner, 2026-11-27: those four facts
// already live in How it works, the service centre, shipping and the payment box below). Brands: config.js PARTNERS.
function partnersHTML() {
  const src = p => p.src || `${PARTNER_ICONS}${p.icon}.svg`;
  // a slow advertising ticker (owner, 2026-11-28): the marks drift past and loop seamlessly — the list is shown twice,
  // the copy hidden from screen readers — and stop while the pointer rests on them
  const marks = hidden => PARTNERS.map(p => `<li title="${esc(p.name)}"${hidden ? ' aria-hidden="true"' : ''}>
      <img src="${esc(src(p))}" alt="${hidden ? '' : esc(p.name)}" loading="lazy" decoding="async" class="${p.src ? '' : 'pt-mono'}${p.wide ? ' pt-wide' : ''}"></li>`).join('');
  return `<div class="pt-line"><p class="eyebrow">${t('pt.eyebrow', 'Our partners')}</p><div class="pt-marquee"><ul class="pt-row" role="list">${marks(false)}${marks(true)}</ul></div></div>`;
}

function payHTML() {
  const marks = keys => keys.filter(k => PAY_MARKS[k]).map(k => `<img src="${esc(PAY_MARKS[k])}" alt="${esc(k)}" loading="lazy">`).join('');
  const pays = PAYMENTS.map(p => { const I = PAY_INFO[p.key]; if (!I) return '';
    return `<article class="pay-card xp" data-xp id="pay-${p.key}" data-pay="${p.key}">
      <button class="xp-top" type="button" aria-expanded="false" aria-controls="pay-x-${p.key}">
        <span class="pay-art">${PAY_ART[p.key]}</span>
        <span class="pay-name">${t('pay.' + p.key, p.en)}</span><small class="pay-sub">${marks(I.marks) || tt(I.sub)}</small>${plus}</button>
      ${more('pay-x-' + p.key, `${list(I.pts.map(x => tt(x)))}<p class="pay-when"><span>${t('pay.when', 'Confirmed')}</span><b>${tt(I.when)}</b></p>`)}</article>`; }).join('');
  return `<div class="pay-box"><p class="eyebrow">${t('pay.secure', 'Secure checkout')}</p><h3>${t('pay.title', 'Pay the way that suits you.')}</h3>
      <p class="muted">${t('pay.text2', 'Five ways to pay, each confirmed before your build begins. Tap a card for the details.')}</p>
      <div class="pay-grid">${pays}</div></div>`;
}
function toggleXp(box, open = box.querySelector('.xp-top').getAttribute('aria-expanded') !== 'true') {
  box.classList.toggle('open', open); box.querySelector('.xp-top').setAttribute('aria-expanded', open);
}

export function mountFinder() {
  const first = $('[data-finder]'); if (!first) return;
  // "Which GILTRO" here; "Three questions", partners and payments in the section after the Explore cards (home page),
  // or right below it when a page has no second section
  const second = $('[data-finder-2]');
  const compare = `<header class="sec-head"><p class="eyebrow">${t('cmp.eyebrow', 'Compare')}</p><h2 class="h-1 ink">${t('cmp.title', 'Which {brand} is right for you?', { brand: BRAND.name })}</h2></header>
    <div class="cmp-scroll">${compareHTML()}</div>`;
  const rest = `<header class="sec-head"${second ? '' : ' style="margin-top:clamp(40px,5vw,72px)"'}><p class="eyebrow">${t('qz.eyebrow', 'Find your match')}</p><h2 class="h-1 ink">${t('qz.title', 'Three questions. One perfect build.')}</h2></header>
    ${quizHTML()}
    ${partnersHTML()}
    ${payHTML()}`;
  if (second) { first.innerHTML = `<div class="container">${compare}</div>`; second.innerHTML = `<div class="container">${rest}</div>`; }
  else first.innerHTML = `<div class="container">${compare}${rest}</div>`;
  const roots = [first, second].filter(Boolean);
  roots.forEach(r => { hydrateMedia(r); refreshPrices(r); });
  renderMatch();
  const root = document;   // the handlers below look across both sections
  roots.forEach(r => r.addEventListener('click', e => {
    const jump = e.target.closest('[data-open-pay]');
    if (jump) { e.preventDefault(); const c = $(`#pay-${jump.dataset.openPay}`, root); if (!c) return; toggleXp(c, true);
      c.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'center' }); return; }
    const x = e.target.closest('.xp-top'); if (x) return toggleXp(x.closest('[data-xp]'));
    const sw = e.target.closest('[data-cmp-sw]');
    if (sw) {
      e.preventDefault(); if (sw.getAttribute('aria-checked') === 'true') return;
      const [k, cl] = sw.dataset.cmpSw.split(':'), c = COLS.find(x => x.k === k); if (!c) return;
      const mine = c.all.filter(x => x.v.color === cl), top = mine.at(-1), low = mine[0]; if (!top) return;
      $$(`[data-cmp-sw^="${k}:"]`, root).forEach(b => b.setAttribute('aria-checked', b === sw));
      const name = $(`[data-cmp-name="${k}"]`, root); if (name) name.textContent = colourWord(cl);
      const col = $(`[data-cmp-col="${k}"]`, root), from = $('[data-cmp-from]', col);
      if (from) { from.dataset.price = low.v.price; from.textContent = money(low.v.price); }
      col.href = `shop.html?series=${k}`;
      const cfg = $(`[data-cmp-cfg="${k}"]`, root); if (cfg) cfg.href = `configure.html?preset=${top.fam.id}&tier=${top.v.tier}&color=${cl}`;
      swapMedia($('[data-cmp-media]', col), top.v.photo || top.v.media, { size: 360, alt: c.S.name });
      return;
    }
    const b = e.target.closest('[data-q]'); if (!b) return;
    const [k, v] = b.dataset.q.split(':'); Q[k] = v;
    $$(`[data-q^="${k}:"]`, root).forEach(x => x.setAttribute('aria-pressed', x === b)); renderMatch();
  }));
}
