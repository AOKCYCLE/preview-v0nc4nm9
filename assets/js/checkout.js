// Secure checkout: the cart becomes a real order in the back office (POST /api/v1/store/orders). The server re-prices
// every line, checks stock, computes delivery and tax for the delivery country and returns the order number.
// No card is charged here: the buyer chooses how to pay and SEKHEM confirms (no payment gateway is connected).
import { API_BASE, PAYMENTS, BRAND, NO_SHIP } from './config.js?v=b78e433ea0';
import { cart, totals, market, money, esc, t, toast } from './ui.js?v=b78e433ea0';
import { track } from './track.js?v=b78e433ea0';

const css = document.createElement('link'); css.rel = 'stylesheet'; css.href = new URL('../css/checkout.css', import.meta.url).href; document.head.append(css);
const ICON_X = '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>';
const PAY_NOTE = {
  card: 'We confirm availability and send you a secure card payment link.',
  bank: 'We confirm availability and e-mail our bank details with your order number.',
  crypto: 'Paid through a licensed crypto payment provider; we send the payment link.',
  apple: 'We send a secure payment link that opens Apple Pay.',
  google: 'We send a secure payment link that opens Google Pay.',
};

function dialog() {
  let d = document.getElementById('checkout');
  if (!d) { d = document.createElement('dialog'); d.id = 'checkout'; d.className = 'modal co-modal'; d.setAttribute('aria-labelledby', 'co-h'); document.body.append(d); }
  return d;
}

export function openCheckout() {
  if (!cart.items.length) return;
  const m = market(), tt = totals(cart.subtotal()), d = dialog();
  const save = (() => { try { return JSON.parse(localStorage.getItem('checkout.v1') || '{}'); } catch { return {}; } })();
  d.innerHTML = `<header><h3 id="co-h">${t('co.title', 'Checkout')}</h3><button class="icon-btn" data-co-close aria-label="${t('a11y.close', 'Close')}">${ICON_X}</button></header>
    <form class="co" novalidate>
      <div class="co-main">
        <fieldset><legend>${t('co.contact', 'Your details')}</legend>
          <label>${t('co.name', 'Full name')}<input name="name" autocomplete="name" required maxlength="120" value="${esc(save.name || '')}"></label>
          <label>${t('co.email', 'E-mail')}<input name="email" type="email" autocomplete="email" required value="${esc(save.email || '')}"></label>
          <label>${t('co.phone', 'Phone (WhatsApp if possible)')}<input name="phone" type="tel" autocomplete="tel" required value="${esc(save.phone || '')}"></label>
          <label>${t('co.company', 'Company (optional)')}<input name="company" autocomplete="organization" value="${esc(save.company || '')}"></label>
        </fieldset>
        <fieldset><legend>${t('co.delivery', 'Delivery')}</legend>
          <p class="co-country">${t('co.to', 'Deliver to')} <b>${esc(m.countryName)}</b> · <button type="button" class="co-link" data-open-locale>${t('co.change', 'change')}</button></p>
          <label>${t('co.city', 'City')}<input name="city" autocomplete="address-level2" required value="${esc(save.city || '')}"></label>
          <label class="co-wide">${t('co.address', 'Address (street, building, apartment)')}<textarea name="address" autocomplete="street-address" rows="2" required>${esc(save.address || '')}</textarea></label>
        </fieldset>
        <fieldset><legend>${t('co.pay', 'How would you like to pay?')}</legend>
          <div class="co-pay">${PAYMENTS.map((p, i) => `<label class="co-opt"><input type="radio" name="payment_method" value="${esc(p.key)}" ${(save.pay ? save.pay === p.key : !i) ? 'checked' : ''}>
            <span><b>${t('pay.' + p.key, p.en)}</b><small>${t('co.payNote.' + p.key, PAY_NOTE[p.key] || '')}</small></span></label>`).join('')}</div>
        </fieldset>
        <label class="co-wide">${t('co.note', 'Anything we should know? (optional)')}<textarea name="note" rows="2" maxlength="1000"></textarea></label>
        <input class="co-hp" name="website" tabindex="-1" autocomplete="off" aria-hidden="true">
        <label class="co-check"><input type="checkbox" name="agree" required> <span>${t('co.agree', 'I agree to the terms, the delivery and returns policy, and to SEKHEM contacting me about this order.')}</span></label>
        <p class="co-err" role="alert" hidden></p>
      </div>
      <aside class="co-sum">
        <h4>${t('co.summary', 'Your order')}</h4>
        <ul>${cart.items.map(i => `<li><span>${i.qty} × ${esc(i.name)}${i.sub ? `<small>${esc(i.sub)}</small>` : ''}</span><b>${money(i.price * i.qty)}</b></li>`).join('')}</ul>
        <dl><dt>${t('cart.sub', 'Subtotal')}</dt><dd>${money(tt.sub)}</dd><dt>${t('cart.ship', 'Delivery')}</dt><dd>${tt.ship ? money(tt.ship) : t('cart.freeShort', 'Free')}</dd>
          ${m.incl && m.vat ? `<dt>${t('co.vatIncl', 'Includes {tax}', { tax: m.tax })}</dt><dd>${money(tt.tax, { tax: false })}</dd>` : !m.incl ? `<dt>${esc(m.tax)}</dt><dd>${t('cart.atCheckout', 'On arrival')}</dd>` : ''}
          <dt class="grand">${t('cart.total', 'Total')}</dt><dd class="grand">${money(tt.total, { tax: false })}</dd></dl>
        <p class="co-small">${t('co.prep', 'Prepared in 3–7 working days, then shipped tracked and insured. You pay only after we confirm your order.')}</p>
        <button class="btn btn-gold btn-block" type="submit" data-co-submit>${t('co.place', 'Place order')}</button>
      </aside>
    </form>`;
  d.showModal();
  track('checkout_start', { value: tt.total });
  d.querySelector('[data-co-close]').onclick = () => d.close();
  const f = d.querySelector('form'), err = d.querySelector('.co-err'), btn = d.querySelector('[data-co-submit]');
  f.onsubmit = async e => {
    e.preventDefault(); err.hidden = true;
    f.querySelectorAll('.co-bad').forEach(x => x.classList.remove('co-bad'));
    const bad = [...f.querySelectorAll('[required]')].filter(x => (x.type === 'checkbox' ? !x.checked : !x.value.trim()) || (x.type === 'email' && !/^[^@\s]+@[^@\s]+\.[a-z]{2,}$/i.test(x.value)));
    if (bad.length) { bad.forEach(x => x.closest('label')?.classList.add('co-bad')); err.textContent = t('co.fill', 'Please fill in the highlighted fields.'); err.hidden = false; bad[0].focus(); return; }
    if (NO_SHIP.includes(m.country) || m.restricted) { err.textContent = t('co.noship', 'We cannot deliver to this country yet.'); err.hidden = false; return; }
    const fd = Object.fromEntries(new FormData(f));
    try { localStorage.setItem('checkout.v1', JSON.stringify({ name: fd.name, email: fd.email, phone: fd.phone, company: fd.company, city: fd.city, address: fd.address, pay: fd.payment_method })); } catch { /* ignore */ }
    btn.disabled = true; btn.textContent = t('co.placing', 'Placing your order…');
    try {
      const r = await fetch(API_BASE + 'store/orders', { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ customer: { name: fd.name, email: fd.email, phone: fd.phone, company: fd.company, country: m.country, city: fd.city, address: fd.address, note: fd.note },
          items: cart.items.map(i => ({ key: i.key, id: i.id, sku: i.sku, name: i.name, sub: i.sub, qty: i.qty, price: i.price, href: i.href })),
          payment_method: fd.payment_method, market: m.code, currency: m.cur, fx_rate: m.rate, website: fd.website, attribution: (() => { try { return JSON.parse(sessionStorage.getItem('sk.src') || '{}'); } catch { return {}; } })() }) });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) {
        const fields = j.fields ? Object.entries(j.fields).map(([k, v]) => `${k}: ${v}`).join(' · ') : '';
        err.textContent = `${j.error || t('co.fail', 'The order could not be placed.')} ${fields}`; err.hidden = false; return;
      }
      track('order', { value: j.total });
      done(d, j);
    } catch {
      err.textContent = t('co.offline', 'We could not reach the shop. Check your connection and try again.'); err.hidden = false;
    } finally { btn.disabled = false; btn.textContent = t('co.place', 'Place order'); }
  };
}

function done(d, o) {
  const link = `order.html?n=${encodeURIComponent(o.number)}&t=${encodeURIComponent(o.token)}`;
  try { const list = JSON.parse(localStorage.getItem('orders.v1') || '[]'); list.unshift({ n: o.number, t: o.token, at: Date.now() }); localStorage.setItem('orders.v1', JSON.stringify(list.slice(0, 20))); } catch { /* ignore */ }
  [...cart.items].forEach(i => cart.remove(i.key));
  d.innerHTML = `<header><h3 id="co-h">${t('co.thanks', 'Thank you — your order is in')}</h3><button class="icon-btn" data-co-close aria-label="${t('a11y.close', 'Close')}">${ICON_X}</button></header>
    <div class="co-done"><p class="co-num">${t('co.number', 'Order number')} <b>${esc(o.number)}</b></p>
      <p>${t('co.next', 'We check availability and confirm within one working day. Then we send you how to pay ({pay}) by e-mail and WhatsApp.', { pay: esc(o.payment) })}</p>
      <dl><dt>${t('cart.total', 'Total')}</dt><dd>AED ${Number(o.total).toLocaleString('en-US', { minimumFractionDigits: 2 })}</dd></dl>
      ${o.price_verified ? '' : `<p class="co-small">${t('co.verify', 'Your order includes a custom configuration: our team confirms its final price before you pay.')}</p>`}
      <div class="co-actions"><a class="btn btn-gold" href="${link}">${t('co.track', 'See your order')}</a><button class="btn btn-ghost" data-co-close>${t('co.continue', 'Continue shopping')}</button></div>
      <p class="co-small">${t('co.questions', 'Questions? Write to {mail} with your order number.', { mail: esc(BRAND.email) })}</p></div>`;
  d.querySelectorAll('[data-co-close]').forEach(b => { b.onclick = () => d.close(); });
  toast(t('co.placed', 'Order {n} placed', { n: o.number }));
}
