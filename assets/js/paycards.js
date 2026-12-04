// The five ways to pay as cards that open in place to show the details (aria-expanded, no page jump). They lived on the
// home page under "Secure checkout"; the owner moved them into the Shipping & delivery page's "Ways to pay"
// (2026-12-02: "remove this from the main page and move it to Ways to pay inside shipping.html").
import { t, esc, ICON } from './ui.js?v=e3ae331418';
import { PAYMENTS, PAY_MARKS } from './config.js?v=e3ae331418';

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

// The lead line and the grid of cards, for a page section that already has its own "Ways to pay" heading
export function payCardsHTML() {
  const marks = keys => keys.filter(k => PAY_MARKS[k]).map(k => `<img src="${esc(PAY_MARKS[k])}" alt="${esc(k)}" loading="lazy">`).join('');
  const pays = PAYMENTS.map(p => { const I = PAY_INFO[p.key]; if (!I) return '';
    return `<article class="pay-card xp" data-xp id="pay-${p.key}" data-pay="${p.key}">
      <button class="xp-top" type="button" aria-expanded="false" aria-controls="pay-x-${p.key}">
        <span class="pay-art">${PAY_ART[p.key]}</span>
        <span class="pay-name">${t('pay.' + p.key, p.en)}</span><small class="pay-sub">${marks(I.marks) || tt(I.sub)}</small>${plus}</button>
      ${more('pay-x-' + p.key, `${list(I.pts.map(x => tt(x)))}<p class="pay-when"><span>${t('pay.when', 'Confirmed')}</span><b>${tt(I.when)}</b></p>`)}</article>`; }).join('');
  return `<p class="pg-text pay-lead">${t('pay.text2', 'Five ways to pay, each confirmed before your build begins. Tap a card for the details.')}</p>
    <div class="pay-grid">${pays}</div>`;
}

export function toggleXp(box, open = box.querySelector('.xp-top').getAttribute('aria-expanded') !== 'true') {
  box.classList.toggle('open', open); box.querySelector('.xp-top').setAttribute('aria-expanded', open);
}

// open / close a card on click, inside `root`
export function wirePayCards(root) {
  root.addEventListener('click', e => { const x = e.target.closest('.pay-card .xp-top'); if (x) toggleXp(x.closest('[data-xp]')); });
}
