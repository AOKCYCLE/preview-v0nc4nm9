// Secure checkout: the cart becomes a real order in the back office (POST /api/v1/store/orders). The server re-prices
// every line, checks stock, computes delivery and tax for the delivery country and returns the order number.
// No card is charged here: the buyer chooses how to pay and GILTRO confirms (no payment gateway is connected).
import { API_BASE, PAYMENTS, BRAND, NO_SHIP, SHIPPING } from './config.js?v=568f46d1bb';
import { cart, cartItems, totals, market, money, esc, t, toast, stockLabel, orderEta, USA_DAYS, countries, flagHTML } from './ui.js?v=568f46d1bb';
import { numLocale } from './i18n.js?v=568f46d1bb';
import { byId } from './catalog.js?v=568f46d1bb';
import { track } from './track.js?v=568f46d1bb';
import { state as shopper, api as accApi, init as shopperInit } from './shopper.js?v=568f46d1bb';

const css = document.createElement('link'); css.rel = 'stylesheet'; css.href = new URL('../css/checkout.css', import.meta.url).href; document.head.append(css);
const ICON_X = '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>';
const PAY_NOTE = {
  card: 'We confirm availability and send you a secure card payment link.',
  bank: 'We confirm availability and e-mail our bank details with your order number.',
  crypto: 'Paid through a licensed crypto payment provider; we send the payment link.',
  apple: 'We send a secure payment link that opens Apple Pay.',
  google: 'We send a secure payment link that opens Google Pay.',
};

// The delivery company the buyer chooses (owner, 2026-11-30: Quiqup inside the UAE; DHL Express, FedEx, UPS, Aramex,
// SMSA Express, Emirates Post abroad — Settings › Delivery). The delivery fee is the market's, whichever company carries
// it; staff add the tracking number in the order and the order page links to the company's tracking page.
const couriersFor = cc => (SHIPPING.couriers || []).filter(c => c.checkout && ((c.where || []).includes(cc) || ((c.where || []).includes('*') && cc !== 'AE')));
const laneFor = (carrier, cc) => (SHIPPING.lanes || []).find(l => carrier && l.who === carrier && span(l.transit) && ((l.where || []).includes(cc) || ((l.where || []).includes('*') && cc !== 'AE')));
const courierNote = (c, cc) => {
  const lane = laneFor(c.name, cc);
  if (lane) return t('co.shipDays', '{d} working days after dispatch · tracked', { d: lane.transit });
  return cc === 'AE' ? t('co.shipUae', 'Door to door across the UAE · tracked') : t('co.shipTracked', 'Tracked door to door');
};

// Estimated delivery date (owner, 2026-11-30: shown on the final checkout page, after the order rules): preparation
// (SHIPPING.prepDays working days, it depends on the build) + the chosen company's transit days (its lane; without one,
// the market's door-to-door days minus the preparation) + USA_DAYS when an item ships from the USA. Working days are
// Monday–Friday, counted from today in Dubai. backend/carriers.py estimate() is the same and saves it on the order.
const span = s => { const n = (String(s ?? '').match(/\d+/g) || []).map(Number); return n.length ? [n[0], n[1] ?? n[0]] : null; };
function etaWindow(m, carrier, usa) {
  const prep = span(SHIPPING.prepDays) || [3, 7], lane = laneFor(carrier, m.country), eta = span(m.eta);
  const tr = lane ? span(lane.transit) : eta ? [Math.max(0, eta[0] - prep[0]), Math.max(0, eta[1] - prep[1])] : [0, 0];
  const now = new Date(Date.now() + 4 * 3600e3), start = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
  const after = n => { const d = new Date(start); while (n > 0) { d.setUTCDate(d.getUTCDate() + 1); if (d.getUTCDay() % 6) n--; } if (usa) d.setUTCDate(d.getUTCDate() + USA_DAYS); return d; };
  return { prep, tr, first: after(prep[0] + tr[0]), last: after(prep[1] + tr[1]) };
}
const day = d => d.toLocaleDateString(numLocale(), { timeZone: 'UTC', weekday: 'short', day: 'numeric', month: 'short' });
const range = ([lo, hi]) => (lo === hi ? `${lo}` : `${lo}–${hi}`);
function etaHtml(m, carrier) {
  const usa = cart.items.some(i => byId(i.id)?.stock === 'usa'), w = etaWindow(m, carrier, usa);
  const when = +w.first === +w.last ? day(w.first) : `${day(w.first)} – ${day(w.last)}`;
  const how = [w.tr[1] || !carrier ? t('co.etaPrep', '{d} working days to prepare', { d: range(w.prep) }) : t('co.etaLocal', '{d} working days to prepare, then {c} delivers', { d: range(w.prep), c: carrier }),
    w.tr[1] ? t('co.etaShip', '{d} working days with {c}', { d: range(w.tr), c: carrier || t('co.etaCarrier', 'the carrier') }) : '',
    usa ? t('co.etaUsa', '{d} days for the items from the USA', { d: USA_DAYS }) : ''].filter(Boolean).join(' + ');
  return `<div class="co-eta" data-co-eta role="status"><span>${t('co.eta', 'Estimated delivery')}</span><b>${esc(when)}</b><small>${esc(how)}</small></div>`;
}
// the saved estimate ("07-12-2026 – 15-12-2026") in the reader's language, for the thank-you screen
const etaText = s => String(s || '').replace(/(\d{2})-(\d{2})-(\d{4})/g, (_, dd, mm, yy) => day(new Date(Date.UTC(+yy, +mm - 1, +dd))));

function dialog() {
  let d = document.getElementById('checkout');
  if (!d) { d = document.createElement('dialog'); d.id = 'checkout'; d.className = 'modal co-modal'; d.setAttribute('aria-labelledby', 'co-h'); document.body.append(d); }
  return d;
}

// Retail audit 2026-11-30: one order per checkout (a one-time key the server remembers), a discount code checked on the
// server, a billing address when it differs, a signed-in customer's saved addresses, and — once a payment provider is
// connected (backend/payments.py) — the provider's own payment page for cards, Apple Pay and Google Pay.
const checkoutKey = () => { let k = ''; try { k = sessionStorage.getItem('co.key') || ''; } catch { /* private mode */ }
  if (!/^[A-Za-z0-9_-]{16,64}$/.test(k)) { k = (crypto.randomUUID?.() || `${Date.now()}-${Math.random()}`).replace(/[^A-Za-z0-9]/g, '').slice(0, 40).padEnd(20, '0'); try { sessionStorage.setItem('co.key', k); } catch { /* ignore */ } }
  return k; };
// which ways to pay can be used now (backend/payments.py public()): with "no order without payment" on, card / Apple Pay /
// Google Pay are offered only while a payment provider is connected, and then the buyer pays at once on its page
let PAYCFG = null;
const payCfg = fetch(API_BASE + 'store/pay/config', { credentials: 'same-origin' }).then(r => r.json()).then(j => (PAYCFG = j)).catch(() => null);
const ONLINE = ['card', 'apple', 'google'];
function applyPayCfg(d) {
  const c = PAYCFG; if (!c || !d.isConnected) return;
  const box = d.querySelector('.co-pay:not(.co-ship)'); if (!box) return;
  let hidden = 0;
  box.querySelectorAll('input[name=payment_method]').forEach(inp => {
    const opt = inp.closest('.co-opt'), online = ONLINE.includes(inp.value);
    if (online && c.require_payment && (!c.online || !c.methods.includes(inp.value))) { opt.hidden = true; inp.disabled = true; hidden++; if (inp.checked) inp.checked = false; }
    else if (online && c.online) opt.querySelector('small').textContent = t('co.payNowNote', 'You pay now on the secure payment page; your order is confirmed once the payment goes through.');
  });
  if (!box.querySelector('input[name=payment_method]:checked')) box.querySelector('input[name=payment_method]:not(:disabled)')?.click();
  if (hidden && !box.querySelector('[data-co-soon]')) box.insertAdjacentHTML('beforeend', `<p class="co-small muted" data-co-soon>${t('co.cardSoon', 'Card, Apple Pay and Google Pay open soon. Until then, choose bank transfer: we e-mail our bank details with your order number.')}</p>`);
}
const countrySelect = (name, sel, auto = 'billing country') => { const c = countries(), opt = x => `<option value="${x.code}" ${x.code === sel ? 'selected' : ''}>${esc(x.name)}</option>`;
  return `<select name="${name}" ${auto ? `autocomplete="${auto}"` : ''}>${c.gcc.filter(Boolean).map(opt).join('')}${c.world.map(opt).join('')}</select>`; };

// ── Bank transfer: the account the buyer pays from (owner, 2026-11-30) ─────────────────────────────────────────────
// "Only proceed if the customer puts the IBAN and bank details — from which country — and the amount he will pay; if it
// is lower than the order amount, don't go ahead; a small red note: international transfers pay all the fees, any bank
// deduction is not our problem." The server checks the same (backend/bankpay.py, the same IBAN lengths) and saves it on
// the order for the team. The amount is in AED, the currency of the shop's bank account.
const IBAN_LEN = { AD: 24, AE: 23, AL: 28, AT: 20, AZ: 28, BA: 20, BE: 16, BG: 22, BH: 22, BI: 27, BR: 29, BY: 28, CH: 21, CR: 22, CY: 28, CZ: 24,
  DE: 22, DJ: 27, DK: 18, DO: 28, EE: 20, EG: 29, ES: 24, FI: 18, FK: 18, FO: 18, FR: 27, GB: 22, GE: 22, GI: 23, GL: 18, GR: 27, GT: 28, HN: 28,
  HR: 21, HU: 28, IE: 22, IL: 23, IQ: 23, IS: 26, IT: 27, JO: 30, KW: 30, KZ: 20, LB: 28, LC: 32, LI: 21, LT: 20, LU: 20, LV: 21, LY: 25, MC: 27,
  MD: 24, ME: 22, MK: 19, MN: 20, MR: 27, MT: 31, MU: 30, NI: 28, NL: 18, NO: 15, OM: 23, PK: 24, PL: 28, PS: 29, PT: 25, QA: 29, RO: 24, RS: 22,
  RU: 33, SA: 24, SC: 31, SD: 18, SE: 24, SI: 19, SK: 24, SM: 27, SO: 23, ST: 25, SV: 28, TL: 23, TN: 24, TR: 26, UA: 29, VA: 22, VG: 24, XK: 20 };
const BANK_HOME = 'AE';
const clean = s => String(s || '').replace(/[\s-]+/g, '').toUpperCase();
function ibanWhy(v, cc) {
  const s = clean(v);
  if (!/^[A-Z]{2}\d{2}[A-Z0-9]+$/.test(s)) return t('co.ibanForm', 'An IBAN starts with 2 letters and 2 digits, e.g. AE07 0331 2345 6789 0123 456.');
  if (s.slice(0, 2) !== cc) return t('co.ibanCc', 'An IBAN from a bank in this country starts with {cc}.', { cc });
  if (s.length !== IBAN_LEN[cc]) return t('co.ibanLen', 'An IBAN from {cc} has {n} characters; this one has {m}.', { cc, n: IBAN_LEN[cc], m: s.length });
  let r = 0; for (const ch of s.slice(4) + s.slice(0, 4)) { for (const dg of String(parseInt(ch, 36))) r = (r * 10 + +dg) % 97; }
  return r === 1 ? '' : t('co.ibanSum', 'This IBAN is not valid: please check it on your bank statement or app.');
}
const aed = n => `AED ${Number(n).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
function bankHTML(m, name) {
  return `<div class="co-bank" data-co-bank hidden>
    <p class="co-bank-t">${t('co.bankT', 'The bank account you will pay from')}</p>
    <label>${t('co.bankCountry', 'Country of your bank')}${countrySelect('bank_country', m.country, '')}</label>
    <label>${t('co.bankName', 'Bank name')}<input name="bank_name" maxlength="120" autocomplete="off" data-bank></label>
    <label>${t('co.bankHolder', 'Account holder name')}<input name="bank_holder" maxlength="120" value="${esc(name || '')}" data-bank></label>
    <label data-co-ibanlab><span data-co-ibant>IBAN</span><input name="bank_iban" maxlength="42" autocomplete="off" spellcheck="false" data-bank placeholder="AE07 0331 2345 6789 0123 456"></label>
    <label>${t('co.bankSwift', 'SWIFT / BIC code')} <small data-co-swiftopt>${t('co.optional', '(optional)')}</small><input name="bank_swift" maxlength="11" autocomplete="off" spellcheck="false" placeholder="EBILAEAD"></label>
    <label>${t('co.bankAmount', 'Amount you will transfer (AED)')}<input name="bank_amount" inputmode="decimal" autocomplete="off" data-bank data-co-amount></label>
    <p class="co-small" data-co-amt-hint></p>
    <p class="co-red" data-co-intl hidden role="note">${t('co.bankIntl', 'International transfer: choose “OUR” so you pay all bank and transfer fees. Any amount your bank or a correspondent bank deducts is not covered by GILTRO — the full order total must reach our account before we prepare your order.')}</p>
    <p class="co-small muted">${t('co.bankAfter', 'Right after you place the order we e-mail our bank details with your order number to use as the reference.')}</p>
  </div>`;
}

// Owner, 2026-11-30: "customer can't place order without registration". Checkout asks to sign in or create an account
// first (the cart stays as it is) and comes back by itself afterwards (shopper.js "co.reopen"); the server refuses an
// order without an account too (api_store.create_order).
function signInGate() {
  const d = dialog(), next = encodeURIComponent((location.pathname.split('/').pop() || 'index.html') + location.search);
  d.innerHTML = `<header><h3 id="co-h">${t('co.title', 'Checkout')}</h3><button class="icon-btn" data-co-close aria-label="${t('a11y.close', 'Close')}">${ICON_X}</button></header>
    <div class="co-done co-gate"><p class="co-num">${t('co.gateT', 'Sign in to place your order')}</p>
      <p>${t('co.gateS', 'Orders are placed from your GILTRO account, so you can follow every order, its payment and its delivery in one place. It takes a minute, and your cart stays as it is.')}</p>
      <div class="co-actions"><a class="btn btn-gold" href="account.html?next=${next}#register" data-co-go>${t('co.gateNew', 'Create an account')}</a>
        <a class="btn btn-ghost" href="account.html?next=${next}" data-co-go>${t('co.gateIn', 'Sign in')}</a></div></div>`;
  if (!d.open) d.showModal();
  d.querySelectorAll('[data-co-close]').forEach(b => { b.onclick = () => d.close(); });
  d.querySelectorAll('[data-co-go]').forEach(a => a.addEventListener('click', () => { try { sessionStorage.setItem('co.reopen', '1'); } catch { /* private mode */ } }));
}

// Two steps, like the big UAE shops (owner, 2026-11-30, after a walk through Microless): 1 · your details and the delivery
// address; 2 · the delivery company with its arrival date and price, then how to pay. The delivery price is not shown
// before step 2 (the free-delivery line there invites a bigger order), and the payment options are the delivery
// country's (MARKETS[cc].payments when the owner sets one, every way to pay otherwise).
export function openCheckout(step = 1) {
  if (!cart.items.length) return;
  if (!shopper.loaded) { shopperInit().then(() => { if (shopper.loaded) openCheckout(step); }); return; }
  if (shopper.rules?.require_account !== false && !shopper.account) return signInGate();
  const m = market(), tt = totals(cart.subtotal(), m, { checkout: true }), d = dialog();
  const save = (() => { try { return JSON.parse(localStorage.getItem('checkout.v1') || '{}'); } catch { return {}; } })();
  const cs = couriersFor(m.country), pick = cs.some(c => c.name === save.carrier) ? save.carrier : cs[0]?.name;
  // a signed-in customer: their details and saved delivery address for this country come first
  const acct = shopper.account, addrs = (shopper.me?.addresses || []).filter(a => a.country === m.country);
  const home = addrs.find(a => a.is_shipping) || addrs[0];
  if (acct) Object.assign(save, { name: home?.name || acct.name || save.name, email: acct.email, phone: home?.phone || acct.phone || save.phone,
    company: home?.company || save.company || '', city: home?.city || save.city, address: home?.address || save.address });
  const pays = PAYMENTS.filter(p => !Array.isArray(m.payments) || m.payments.includes(p.key));
  const usa = cart.items.some(i => byId(i.id)?.stock === 'usa');
  const shipPrice = tt.ship ? money(tt.ship) : t('cart.freeShort', 'Free');
  const left = m.freeShip ? Math.max(0, m.freeShip - tt.sub) : 0;
  let coupon = null;                                  // the code the server accepted: { code, label, discount }
  d.innerHTML = `<header><h3 id="co-h">${t('co.title', 'Checkout')}</h3><button class="icon-btn" data-co-close aria-label="${t('a11y.close', 'Close')}">${ICON_X}</button></header>
    <ol class="co-stepbar" aria-label="${t('co.stepsLabel', 'Checkout steps')}"><li data-co-tab="1" aria-current="step"><b>1</b>${t('co.step1', 'Your details & address')}</li><li data-co-tab="2"><b>2</b>${t('co.step2', 'Delivery & payment')}</li></ol>
    <form class="co" novalidate data-co-at="1">
      <div class="co-main">
        <section class="co-step" data-co-step="1">
        <p class="co-acct">${acct ? t('co.signedIn', 'Signed in as {email} · {link}', { email: `<b>${esc(acct.email)}</b>`, link: `<a href="account.html#addresses">${t('acc.addresses', 'Addresses')}</a>` })
          : t('co.guestHint', 'Ordering as a guest. {link} to use saved addresses and follow every order in one place.', { link: `<a href="account.html">${t('co.signinLink', 'Sign in or create an account')}</a>` })}</p>
        <fieldset><legend>${t('co.contact', 'Your details')}</legend>
          <label>${t('co.name', 'Full name')}<input name="name" autocomplete="name" required maxlength="120" value="${esc(save.name || '')}"></label>
          <label>${t('co.email', 'E-mail')}<input name="email" type="email" autocomplete="email" required value="${esc(save.email || '')}"></label>
          <label>${t('co.phone', 'Phone (WhatsApp if possible)')}<input name="phone" type="tel" autocomplete="tel" required value="${esc(save.phone || '')}"></label>
          <label>${t('co.company', 'Company (optional)')}<input name="company" autocomplete="organization" value="${esc(save.company || '')}"></label>
        </fieldset>
        <fieldset><legend>${t('co.delivery', 'Delivery address')}</legend>
          <p class="co-country">${flagHTML(m.country, { cls: 'flag-xs' })} ${t('co.to', 'Deliver to')} <b>${esc(m.countryName)}</b> · <button type="button" class="co-link" data-open-locale>${t('co.change', 'change')}</button></p>
          ${addrs.length > 1 ? `<label class="co-wide co-saved">${t('co.saved', 'Saved address')}<select data-co-addr>${addrs.map(a => `<option value="${a.id}" ${a === home ? 'selected' : ''}>${esc(a.label || a.name)} · ${esc(a.city)}, ${esc(a.address.slice(0, 40))}</option>`).join('')}</select></label>` : ''}
          <label>${t('co.city', 'City')}<input name="city" autocomplete="address-level2" required value="${esc(save.city || '')}"></label>
          <label class="co-wide">${t('co.address', 'Address (street, building, apartment)')}<textarea name="address" autocomplete="street-address" rows="2" required>${esc(save.address || '')}</textarea></label>
          ${acct && !addrs.length ? `<label class="co-check co-wide"><input type="checkbox" name="save_addr" checked> <span>${t('co.saveAddr', 'Save this address to my account')}</span></label>` : ''}
          <label class="co-check co-wide"><input type="checkbox" name="same_billing" checked data-co-same> <span>${t('co.sameBilling', 'The billing address is the same as the delivery address')}</span></label>
        </fieldset>
        <fieldset class="co-billing" data-co-billing hidden><legend>${t('co.billing', 'Billing address')}</legend>
          <label>${t('co.name', 'Full name')}<input name="b_name" autocomplete="billing name" maxlength="120" data-breq></label>
          <label>${t('co.company', 'Company (optional)')}<input name="b_company" autocomplete="billing organization" maxlength="120"></label>
          <label>${t('co.taxId', 'Tax / VAT number (optional)')}<input name="b_tax_id" maxlength="40"></label>
          <label>${t('acc.country', 'Country')}${countrySelect('b_country', m.country)}</label>
          <label>${t('co.city', 'City')}<input name="b_city" autocomplete="billing address-level2" maxlength="80" data-breq></label>
          <label class="co-wide">${t('co.address', 'Address (street, building, apartment)')}<textarea name="b_address" autocomplete="billing street-address" rows="2" maxlength="400" data-breq></textarea></label>
        </fieldset>
        </section>
        <section class="co-step" data-co-step="2" hidden>
        <p class="co-shipto"><span data-co-shipto></span> · <button type="button" class="co-link" data-co-back>${t('co.edit', 'Edit')}</button></p>
        ${cs.length ? `<fieldset><legend>${t('co.carrier', 'Delivery company')}</legend>
          <div class="co-pay co-ship">${cs.map(c => { const w = etaWindow(m, c.name, usa), when = +w.first === +w.last ? day(w.first) : `${day(w.first)} – ${day(w.last)}`;
            return `<label class="co-opt"><input type="radio" name="carrier" value="${esc(c.name)}" ${c.name === pick ? 'checked' : ''}>
            <span><b>${esc(c.name)}</b><small class="co-when">${t('co.arrives', 'Arrives {when}', { when: esc(when) })}</small><small>${esc(courierNote(c, m.country))}</small></span><em class="co-price">${shipPrice}</em></label>`; }).join('')}</div>
        </fieldset>` : ''}
        ${left ? `<p class="co-nudge">${t('co.nudge', 'Add {x} more to your order and delivery is free.', { x: `<b>${money(left)}</b>` })} <a href="shop.html" data-co-more>${t('co.keepShopping', 'Keep shopping')}</a></p>` : ''}
        <fieldset><legend>${t('co.pay', 'How would you like to pay?')}</legend>
          <div class="co-pay">${pays.map((p, i) => `<label class="co-opt"><input type="radio" name="payment_method" value="${esc(p.key)}" ${(save.pay ? save.pay === p.key : !i) ? 'checked' : ''}>
            <span><b>${t('pay.' + p.key, p.en)}</b><small>${t('co.payNote.' + p.key, PAY_NOTE[p.key] || '')}</small></span></label>`).join('')}</div>
          ${bankHTML(m, save.name)}
        </fieldset>
        <label class="co-wide">${t('co.note', 'Anything we should know? (optional)')}<textarea name="note" rows="2" maxlength="1000"></textarea></label>
        <input class="co-hp" name="website" tabindex="-1" autocomplete="off" aria-hidden="true">
        <label class="co-check"><input type="checkbox" name="agree" required> <span>${t('co.agree', 'I agree to the terms, the delivery and returns policy, and to GILTRO contacting me about this order.')}</span></label>
        <p class="co-links small muted"><a href="shipping.html" target="_blank" rel="noopener">${t('foot.payDelivery', 'Payment & delivery')}</a> · <a href="page.html?id=returns" target="_blank" rel="noopener">${t('foot.returns', 'Returns & exchange')}</a> · <a href="page.html?id=warranty" target="_blank" rel="noopener">${t('foot.warrantyOnly', 'Warranty')}</a> · <a href="page.html?id=terms" target="_blank" rel="noopener">${t('foot.terms', 'Terms of sale')}</a> · <a href="page.html?id=privacy" target="_blank" rel="noopener">${t('foot.privacy', 'Privacy Policy')}</a></p>
        </section>
        <p class="co-err" role="alert" hidden></p>
      </div>
      <aside class="co-sum">
        <h4>${t('co.summary', 'Your order')}</h4>
        <ul>${cart.items.map(i => `<li><span>${i.qty} × ${esc(i.name)}${i.sub ? `<small>${esc(i.sub)}</small>` : ''}${byId(i.id)?.stock === 'usa' ? `<small class="stock stock-usa">${stockLabel('usa')}</small>` : ''}</span><b>${money(i.price * i.qty)}</b></li>`).join('')}</ul>
        <div data-co-only="2" hidden><div class="co-coupon"><input name="coupon" placeholder="${t('co.code', 'Discount code')}" aria-label="${t('co.code', 'Discount code')}" autocomplete="off" maxlength="32" value=""><button type="button" class="btn btn-ghost btn-sm" data-co-apply>${t('co.apply', 'Apply')}</button></div>
        <p class="co-coupon-msg" data-co-cmsg role="status" hidden></p></div>
        <dl data-co-totals></dl>
        <div data-co-only="2" hidden>${etaHtml(m, pick)}</div>
        ${orderEta(cart.items, m)?.html || `<p class="co-small">${t('co.prep', 'Prepared in 3–7 working days, then shipped tracked and insured. You pay only after we confirm your order.')}</p>`}
        <button class="btn btn-gold btn-block" type="button" data-co-next>${t('co.next1', 'Continue to delivery & payment')}</button>
        <button class="btn btn-gold btn-block" type="submit" data-co-submit hidden>${t('co.place', 'Place order')}</button>
      </aside>
    </form>`;
  if (!d.open) d.showModal();
  applyPayCfg(d); payCfg.then(() => { applyPayCfg(d); bankShow(); });
  track('begin_checkout', { items: cartItems(), value: +tt.total.toFixed(2) });
  d.querySelector('[data-co-close]').onclick = () => d.close();
  const f = d.querySelector('form'), err = d.querySelector('.co-err'), btn = d.querySelector('[data-co-submit]');
  const showErr = text => { err.textContent = text; err.hidden = !text; if (text) err.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); };
  // GA4 steps (owner, 2026-11-29: analytics built in): the delivery details once step 1 is done, the way to pay once one
  // is chosen — or both at "Place order", when the saved details and the default way to pay were kept as they were
  let shipSent = false, paySent = false;
  const sendShip = () => { if (shipSent) return; shipSent = true; track('add_shipping_info', { items: cartItems(), value: +tt.total.toFixed(2), shipping_tier: new FormData(f).get('carrier') || m.country }); };
  const sendPay = type => { if (paySent) return; paySent = true; track('add_payment_info', { items: cartItems(), value: +tt.total.toFixed(2), payment_type: type }); };
  // the two steps
  let at = 1;
  const showTotals = () => { d.querySelector('[data-co-totals]').innerHTML = at === 1 ? totalsStep1(tt) : totalsHTML(m, tt, coupon); bankAmount(); };
  const setStep = n => {
    at = n; f.dataset.coAt = n;
    f.querySelectorAll('[data-co-step]').forEach(s => { s.hidden = +s.dataset.coStep !== n; });
    f.querySelectorAll('[data-co-only]').forEach(s => { s.hidden = +s.dataset.coOnly !== n; });
    d.querySelectorAll('[data-co-tab]').forEach(li => { li.classList.toggle('done', +li.dataset.coTab < n); if (+li.dataset.coTab === n) li.setAttribute('aria-current', 'step'); else li.removeAttribute('aria-current'); });
    d.querySelector('[data-co-next]').hidden = n !== 1; btn.hidden = n !== 2;
    if (n === 2) {
      const fd = new FormData(f);
      d.querySelector('[data-co-shipto]').innerHTML = t('co.shipTo', 'Deliver to {who}, {where}', { who: `<b>${esc(fd.get('name'))}</b>`, where: esc([fd.get('address'), fd.get('city'), m.countryName].map(s => String(s || '').replace(/\s+/g, ' ').trim()).filter(Boolean).join(', ')) });
    }
    showErr(''); showTotals();
    d.querySelector('.co-main').scrollTop = 0; d.scrollTop = 0;
  };
  const required = scope => [...scope.querySelectorAll('[required]')].filter(x => !x.closest('[hidden]') && ((x.type === 'checkbox' ? !x.checked : !x.value.trim()) || (x.type === 'email' && !/^[^@\s]+@[^@\s]+\.[a-z]{2,}$/i.test(x.value))));
  const mark = bad => { bad.forEach(x => x.closest('label')?.classList.add('co-bad')); bad[0]?.focus(); };
  d.querySelector('[data-co-next]').onclick = () => {
    f.querySelectorAll('.co-bad').forEach(x => x.classList.remove('co-bad'));
    const bad = required(f.querySelector('[data-co-step="1"]'));
    if (bad.length) { mark(bad); return showErr(t('co.fill', 'Please fill in the highlighted fields.')); }
    if (NO_SHIP.includes(m.country) || m.restricted) return showErr(t('co.noship', 'We cannot deliver to this country yet.'));
    stash(); sendShip(); setStep(2);
  };
  d.querySelectorAll('[data-co-back]').forEach(b => { b.onclick = () => setStep(1); });
  d.querySelector('[data-co-more]')?.addEventListener('click', () => { stash(); d.close(); });   // the cart stays: back to the shop
  // saved addresses, the billing address and the discount code
  const fill = a => { if (!a) return; for (const [k, v] of Object.entries({ name: a.name, phone: a.phone, company: a.company, city: a.city, address: a.address })) { const el = f.elements[k]; if (el && v) el.value = v; } };
  d.querySelector('[data-co-addr]')?.addEventListener('change', e => fill(addrs.find(a => String(a.id) === e.target.value)));
  const bill = d.querySelector('[data-co-billing]');
  d.querySelector('[data-co-same]').addEventListener('change', e => { bill.hidden = e.target.checked; bill.querySelectorAll('[data-breq]').forEach(x => (x.required = !e.target.checked)); });
  const cmsg = d.querySelector('[data-co-cmsg]'), applyBtn = d.querySelector('[data-co-apply]');
  const couponMsg = (text, ok) => { cmsg.textContent = text; cmsg.className = `co-coupon-msg ${ok ? 'ok' : 'err'}`; cmsg.hidden = !text; };
  applyBtn.onclick = async () => {
    const code = f.elements.coupon.value.trim();
    if (coupon && (!code || code.toUpperCase() === coupon.code)) { coupon = null; f.elements.coupon.value = ''; applyBtn.textContent = t('co.apply', 'Apply'); couponMsg('', true); return showTotals(); }
    if (!code) return couponMsg(t('co.codeEnter', 'Type your code first.'), false);
    applyBtn.disabled = true;
    try {
      const r = await fetch(API_BASE + 'store/coupon', { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code, items: lineItems(), country: m.country, market: m.code, currency: m.cur, email: f.elements.email.value.trim() }) });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) { coupon = null; couponMsg(j.fields?.coupon || j.error || t('co.codeBad', 'This code is not valid.'), false); }
      else { coupon = j; f.elements.coupon.value = j.code; applyBtn.textContent = t('co.remove', 'Remove'); couponMsg(t('co.codeOk', 'Code {code}: {label}', { code: j.code, label: j.label }), true); }
    } catch { couponMsg(t('co.offline', 'We could not reach the shop. Check your connection and try again.'), false); }
    finally { applyBtn.disabled = false; showTotals(); }
  };
  f.elements.coupon.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); applyBtn.click(); } });
  // bank transfer: the account the buyer pays from, checked as they type (the server checks again)
  const bank = d.querySelector('[data-co-bank]'), amt = f.elements.bank_amount;
  let amtTouched = false;
  const due = () => grandTotal(m, tt, coupon);
  function bankAmount() {
    if (!amt) return;
    if (!amtTouched) amt.value = due().toFixed(2);
    d.querySelector('[data-co-amt-hint]').textContent = t('co.bankDue', 'Your order total is {aed}{local}. You can transfer more, never less.', { aed: aed(due()), local: m.cur !== 'AED' ? ` (≈ ${money(due(), { tax: false })})` : '' });
  }
  function bankCountry() {
    const cc = f.elements.bank_country.value, iban = !!IBAN_LEN[cc];
    d.querySelector('[data-co-ibant]').textContent = iban ? t('co.bankIban', 'IBAN') : t('co.bankAccount', 'Account number');
    f.elements.bank_iban.placeholder = iban ? `${cc}00 …` : '';
    d.querySelector('[data-co-swiftopt]').hidden = cc !== BANK_HOME;
    d.querySelector('[data-co-intl]').hidden = cc === BANK_HOME;
  }
  function bankShow() {
    const on = (new FormData(f).get('payment_method')) === 'bank';
    bank.hidden = !on; bank.querySelectorAll('[data-bank]').forEach(x => (x.required = on));
    if (on) { bankCountry(); bankAmount(); }
  }
  amt.addEventListener('input', () => { amtTouched = true; });
  f.elements.bank_country.addEventListener('change', bankCountry);
  bankShow();
  function bankProblems() {
    const out = [];
    if ((new FormData(f).get('payment_method')) !== 'bank') return out;
    const cc = f.elements.bank_country.value, why = IBAN_LEN[cc] ? ibanWhy(f.elements.bank_iban.value, cc)
      : (/^[A-Z0-9]{5,34}$/.test(clean(f.elements.bank_iban.value)) ? '' : t('co.bankAccountBad', 'Type your bank account number.'));
    if (why) out.push([f.elements.bank_iban, why]);
    const sw = clean(f.elements.bank_swift.value);
    if (sw && !/^[A-Z]{4}[A-Z]{2}[A-Z0-9]{2}([A-Z0-9]{3})?$/.test(sw)) out.push([f.elements.bank_swift, t('co.swiftBad', 'A SWIFT / BIC code has 8 or 11 letters and digits, e.g. EBILAEAD.')]);
    else if (!sw && cc !== BANK_HOME) out.push([f.elements.bank_swift, t('co.swiftNeed', 'Type your bank’s SWIFT / BIC code (needed for an international transfer).')]);
    const n = parseFloat(String(amt.value).replace(/[^\d.]/g, ''));
    if (!(n > 0)) out.push([amt, t('co.amountNeed', 'Type the amount you will transfer.')]);
    else if (n + 0.05 < due()) out.push([amt, t('co.amountLow', 'The amount must be at least {aed}, the total of your order.', { aed: aed(due()) })]);   // 5 fils: rounding only
    return out;
  }
  const stash = () => { const fd = Object.fromEntries(new FormData(f)); try { localStorage.setItem('checkout.v1', JSON.stringify({ name: fd.name, email: fd.email, phone: fd.phone, company: fd.company, city: fd.city, address: fd.address, pay: fd.payment_method || save.pay, carrier: fd.carrier || save.carrier })); } catch { /* ignore */ } };
  f.addEventListener('change', e => {
    if (e.target.name === 'payment_method') { sendPay(e.target.value); bankShow(); }
    if (e.target.name === 'carrier') d.querySelector('[data-co-eta]').outerHTML = etaHtml(m, e.target.value);   // a slower company, a later date
  });
  showTotals();
  if (step === 2 && !required(f.querySelector('[data-co-step="1"]')).length) setStep(2);
  // the server's answer, field by field: back to step 1 for the address, the bank box for the bank details
  const FIELD = { name: 'name', email: 'email', phone: 'phone', city: 'city', address: 'address', country: 'city', agree: 'agree', carrier: 'carrier',
    payment_method: 'payment_method', bank_country: 'bank_country', bank_name: 'bank_name', bank_holder: 'bank_holder', bank_iban: 'bank_iban', bank_swift: 'bank_swift', bank_amount: 'bank_amount' };
  f.onsubmit = async e => {
    e.preventDefault(); showErr('');
    if (at !== 2) return d.querySelector('[data-co-next]').click();
    f.querySelectorAll('.co-bad').forEach(x => x.classList.remove('co-bad'));
    const bad = required(f.querySelector('[data-co-step="2"]'));
    if (bad.length) { mark(bad); return showErr(t('co.fill', 'Please fill in the highlighted fields.')); }
    const bp = bankProblems();
    if (bp.length) { mark(bp.map(([el]) => el)); return showErr(bp.map(([, msg]) => msg).join(' ')); }
    if (NO_SHIP.includes(m.country) || m.restricted) return showErr(t('co.noship', 'We cannot deliver to this country yet.'));
    const fd = Object.fromEntries(new FormData(f));
    sendShip(); sendPay(fd.payment_method);
    const bought = cartItems();
    stash();
    if (btn.disabled) return;                          // one click, one order
    btn.disabled = true; btn.textContent = t('co.placing', 'Placing your order…');
    const billing = fd.same_billing ? null : { name: fd.b_name, company: fd.b_company, tax_id: fd.b_tax_id, country: fd.b_country, city: fd.b_city, address: fd.b_address };
    const bankPayer = fd.payment_method === 'bank' ? { country: fd.bank_country, bank: fd.bank_name, holder: fd.bank_holder,
      [IBAN_LEN[fd.bank_country] ? 'iban' : 'account']: clean(fd.bank_iban), swift: clean(fd.bank_swift), amount: parseFloat(String(fd.bank_amount).replace(/[^\d.]/g, '')) } : null;
    try {
      const r = await fetch(API_BASE + 'store/orders', { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ customer: { name: fd.name, email: fd.email, phone: fd.phone, company: fd.company, country: m.country, city: fd.city, address: fd.address, note: fd.note },
          items: lineItems(), checkout_key: checkoutKey(), coupon: coupon?.code || '', billing, agree: fd.agree === 'on', bank_payer: bankPayer,
          payment_method: fd.payment_method, carrier: fd.carrier || '', market: m.code, currency: m.cur, fx_rate: m.rate, website: fd.website, attribution: (() => { try { return JSON.parse(sessionStorage.getItem('sk.src') || '{}'); } catch { return {}; } })() }) });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) {
        if (r.status === 401 && j.fields?.signin) { signInGate(); return; }          // signed out meanwhile: sign in, then come back
        if (j.fields?.coupon) { coupon = null; showTotals(); couponMsg(j.fields.coupon, false); applyBtn.textContent = t('co.apply', 'Apply'); }
        const flds = Object.entries(j.fields || {}).filter(([k]) => k !== 'coupon');
        const els = flds.map(([k]) => f.elements[FIELD[k] || k]).filter(el => el && el.closest);
        if (els.some(el => el.closest('[data-co-step="1"]'))) setStep(1);
        mark(els.filter(el => !el.closest('[hidden]')));
        showErr([j.error || t('co.fail', 'The order could not be placed.'), ...flds.map(([, v]) => v).filter(v => v !== j.error)].join(' '));
        return;
      }
      try { sessionStorage.removeItem('co.key'); } catch { /* ignore */ }
      if (fd.save_addr && shopper.account) accApi('account/addresses', { method: 'POST', body: { name: fd.name, phone: fd.phone, company: fd.company, country: m.country, city: fd.city, address: fd.address, label: t('acc.home', 'Home') } }).catch(() => {});
      if (!j.replayed) track('purchase', { transaction_id: j.number, value: j.total, items: bought });
      done(d, j, bankPayer);
    } catch {
      showErr(t('co.offline', 'We could not reach the shop. Check your connection and try again.'));
    } finally { btn.disabled = false; btn.textContent = t('co.place', 'Place order'); }
  };
}
// another delivery country while the checkout is open: it is drawn again for that country (its payment options, dates
// and delivery price), with what the buyer typed kept
let reopenOnMarket = false;
document.addEventListener('click', e => {             // "change" in the checkout: remember what was typed, come back after
  const b = e.target.closest?.('#checkout [data-open-locale]'); if (!b) return;
  const f = document.querySelector('#checkout form.co'); reopenOnMarket = true;
  if (f) { const fd = Object.fromEntries(new FormData(f)); try { localStorage.setItem('checkout.v1', JSON.stringify({ ...JSON.parse(localStorage.getItem('checkout.v1') || '{}'), name: fd.name, email: fd.email, phone: fd.phone, company: fd.company, city: fd.city, address: fd.address })); } catch { /* ignore */ } }
}, true);
document.addEventListener('market:change', () => {
  const d = document.getElementById('checkout');
  if (reopenOnMarket || (d?.open && d.querySelector('form.co'))) { reopenOnMarket = false; openCheckout(1); }
});

// the order lines as the server needs them (it prices each one itself)
const lineItems = () => cart.items.map(i => ({ key: i.key, id: i.id, sku: i.sku, name: i.name, sub: i.sub, qty: i.qty, price: i.price, href: i.href }));
// the summary's totals; with a discount code, the discount comes off the goods before VAT, as on the server (coupons.py)
function totalsHTML(m, tt, coupon) {
  const { disc, tax, total } = grand(m, tt, coupon);
  return `<dt>${t('cart.sub', 'Subtotal')}</dt><dd>${money(tt.sub)}</dd><dt>${t('cart.ship', 'Delivery')}</dt><dd>${tt.ship ? money(tt.ship) : t('cart.freeShort', 'Free')}</dd>
    ${tt.fee ? `<dt>${t('cart.fee', 'Processing fee')}</dt><dd>${money(tt.fee)}</dd>` : ''}
    ${disc ? `<dt class="disc">${t('co.discount', 'Discount ({code})', { code: esc(coupon.code) })}</dt><dd class="disc">−${money(disc)}</dd>` : ''}
    ${m.incl && m.vat ? `<dt>${t('co.vatIncl', 'Includes {tax}', { tax: `${Math.round(m.vat * 100)}% ${m.tax}` })}</dt><dd>${money(tax, { tax: false })}</dd>` : tax ? `<dt>${t('cart.vatAdd', 'VAT ({rate}%)', { rate: Math.round(m.vat * 100) })}</dt><dd>${money(tax, { tax: false })}</dd>` : ''}
    <dt class="grand">${t('cart.total', 'Total')}</dt><dd class="grand">${money(total, { tax: false })}</dd>`;
}
// the order total in AED (the shop's bank account currency) — what a bank transfer must cover
function grand(m, tt, coupon) {
  const rate = m.incl || m.vatAtCheckout ? (+m.vat || 0) : 0, disc = coupon ? Math.min(coupon.discount, tt.sub + tt.ship) : 0;
  const tax = disc ? Math.max(0, tt.sub + tt.fee + tt.ship - disc) * rate : tt.tax, total = disc ? Math.max(0, tt.sub + tt.fee + tt.ship - disc) + tax : tt.total;
  return { disc, tax, total };
}
const grandTotal = (m, tt, coupon) => Math.round(grand(m, tt, coupon).total * 100) / 100;
// step 1: the goods only — the delivery price and the total come in step 2, right before paying
const totalsStep1 = tt => `<dt>${t('cart.sub', 'Subtotal')}</dt><dd>${money(tt.sub)}</dd><dt>${t('cart.ship', 'Delivery')}</dt><dd class="muted">${t('co.shipNext', 'Next step')}</dd>
  <dd class="co-later">${t('co.totalLater', 'Delivery options, dates and your total come in the next step, before you pay.')}</dd>`;
// the provider's payment page (backend/payments.py), only when the shop has one connected and the price is confirmed
async function payOnline(o, note) {
  note.innerHTML = `<b>${t('co.payGo', 'Taking you to the secure payment page…')}</b>`;
  try {
    const r = await fetch(API_BASE + `store/pay/${encodeURIComponent(o.number)}`, { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ token: o.token }) });
    const j = await r.json().catch(() => ({}));
    if (r.ok && j.url) { location.href = j.url; return; }
    note.innerHTML = `<span>${esc(j.error || t('co.payFail', 'The payment page could not open.'))}</span><button type="button" class="btn btn-gold" data-co-pay>${t('co.payNow', 'Pay now')}</button>`;
  } catch { note.innerHTML = `<span>${t('co.offline', 'We could not reach the shop. Check your connection and try again.')}</span><button type="button" class="btn btn-gold" data-co-pay>${t('co.payNow', 'Pay now')}</button>`; }
  note.querySelector('[data-co-pay]')?.addEventListener('click', () => payOnline(o, note));
}

function done(d, o, payer) {
  const link = `order.html?n=${encodeURIComponent(o.number)}&t=${encodeURIComponent(o.token)}`;
  const intl = payer && payer.country !== BANK_HOME;
  const bankTo = (o.bank_to || []).length ? `<div class="co-banktodo"><p>${t('co.bankTodo', 'To complete your order, transfer {aed} to our account and write {n} as the reference:', { aed: `<b>${aed(o.total)}</b>`, n: `<b>${esc(o.number)}</b>` })}</p>
      <dl>${o.bank_to.map(r => `<dt>${esc(t('co.bankRow.' + r.label, r.label))}</dt><dd>${esc(r.value)}</dd>`).join('')}</dl>
      ${intl ? `<p class="co-red">${t('co.bankIntl2', 'International transfer: choose “OUR” so you pay all bank fees. Deductions by your bank or a correspondent bank are not covered by GILTRO; the full amount must reach us.')}</p>` : ''}
      <p class="co-small">${t('co.bankMail', 'We have e-mailed these details to you as well. We prepare your order as soon as the payment arrives.')}</p></div>`
    : payer ? `<p class="co-small">${t('co.bankSoon', 'We e-mail our bank details with your order number; transfer {aed} with your order number as the reference.', { aed: aed(o.total) })}</p>` : '';
  try { const list = JSON.parse(localStorage.getItem('orders.v1') || '[]'); list.unshift({ n: o.number, t: o.token, at: Date.now() }); localStorage.setItem('orders.v1', JSON.stringify(list.slice(0, 20))); } catch { /* ignore */ }
  cart.clear();
  d.innerHTML = `<header><h3 id="co-h">${t('co.thanks', 'Thank you — your order is in')}</h3><button class="icon-btn" data-co-close aria-label="${t('a11y.close', 'Close')}">${ICON_X}</button></header>
    <div class="co-done"><p class="co-num">${t('co.number', 'Order number')} <b>${esc(o.number)}</b></p>
      ${payer ? bankTo : `<p>${t('co.next', 'We check availability and confirm within one working day. Then we send you how to pay ({pay}) by e-mail and WhatsApp.', { pay: esc(o.payment) })}</p>`}
      ${o.pay_online ? `<div class="co-paynow" data-co-paynote></div>` : ''}
      <dl>${o.discount ? `<dt class="disc">${t('co.discount', 'Discount ({code})', { code: esc(o.coupon || '') })}</dt><dd class="disc">−AED ${Number(o.discount * (market().incl ? 1 + (+market().vat || 0) : 1)).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</dd>` : ''}<dt>${t('cart.total', 'Total')}</dt><dd>AED ${Number(o.total).toLocaleString('en-US', { minimumFractionDigits: 2 })}</dd>
        ${o.carrier ? `<dt>${t('co.carrier', 'Delivery company')}</dt><dd>${esc(o.carrier)}</dd>` : ''}
        ${o.expected_delivery ? `<dt>${t('co.eta', 'Estimated delivery')}</dt><dd>${esc(etaText(o.expected_delivery))}</dd>` : ''}</dl>
      ${o.price_verified ? '' : `<p class="co-small">${t('co.verify', 'Your order includes a custom configuration: our team confirms its final price before you pay.')}</p>`}
      <div class="co-actions"><a class="btn btn-gold" href="${link}">${t('co.track', 'See your order')}</a><button class="btn btn-ghost" data-co-close>${t('co.continue', 'Continue shopping')}</button></div>
      <p class="co-small">${t('co.questions', 'Questions? Write to {mail} with your order number.', { mail: esc(BRAND.email) })}</p></div>`;
  d.querySelectorAll('[data-co-close]').forEach(b => { b.onclick = () => d.close(); });
  toast(t('co.placed', 'Order {n} placed', { n: o.number }));
  const note = d.querySelector('[data-co-paynote]'); if (note) payOnline(o, note);
}
