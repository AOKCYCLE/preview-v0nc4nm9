// Customer pages served by the back office: the order page (status, items, how to pay), the satisfaction rating from
// helpdesk e-mails, and the contact form (becomes a helpdesk ticket). Each needs the API; a static copy explains that.
import { initPage, t, esc, toast } from './ui.js?v=d2414e9388';
import { API_BASE, REMOTE, BRAND } from './config.js?v=d2414e9388';

initPage();
const css = document.createElement('link'); css.rel = 'stylesheet'; css.href = new URL('../css/checkout.css', import.meta.url).href; document.head.append(css);
const box = document.querySelector('[data-page]');
const q = new URLSearchParams(location.search);
const STEPS = [['new', t('op.s1', 'Received')], ['paid', t('op.s2', 'Paid')], ['processing', t('op.s3', 'Being prepared')], ['shipped', t('op.s4', 'Shipped')], ['delivered', t('op.s5', 'Delivered')]];
const ORDER_OF = { new: 0, awaiting_payment: 0, on_hold: 0, paid: 1, processing: 2, ready: 2, shipped: 3, delivered: 4 };
const aed = x => `AED ${Number(x).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
const offline = () => { box.innerHTML = `<section class="op"><div class="op-card"><h1 class="h-2">${t('op.offline', 'This page needs the live shop')}</h1><p>${t('op.offlineText', 'Please write to us at {mail} with your order number.', { mail: esc(BRAND.email) })}</p></div></section>`; };

async function orderPage() {
  const n = q.get('n'), tok = q.get('t');
  if (!REMOTE) return offline();
  if (!n || !tok) { box.innerHTML = `<section class="op"><div class="op-card"><h1 class="h-2">${t('op.find', 'Your orders')}</h1>${myOrders() || `<p>${t('op.none', 'Open the link from your order confirmation to see your order.')}</p>`}</div></section>`; return; }
  const r = await fetch(`${API_BASE}store/orders/${encodeURIComponent(n)}?token=${encodeURIComponent(tok)}`, { credentials: 'same-origin' });
  if (!r.ok) { box.innerHTML = `<section class="op"><div class="op-card"><h1 class="h-2">${t('op.notFound', 'Order not found')}</h1><p>${t('op.notFoundText', 'Check the link from your confirmation e-mail.')}</p></div></section>`; return; }
  const o = await r.json(), step = ORDER_OF[o.status], closed = ['cancelled', 'refunded'].includes(o.status);
  box.innerHTML = `<section class="op">
    <div class="op-card"><p class="eyebrow">${t('op.order', 'Order')} ${esc(o.number)} · ${new Date(o.created_at).toLocaleDateString()}</p>
      <h1 class="h-2">${esc(o.status_label)}</h1>
      ${closed ? '' : `<div class="op-steps">${STEPS.map(([, l], i) => `<span class="${i <= step ? 'on' : ''}">${l}</span>`).join('')}</div>`}
      ${o.tracking ? `<p style="margin-top:14px">${t('op.tracking', 'Tracking')}: <b>${esc(o.carrier)} ${esc(o.tracking)}</b></p>` : ''}</div>
    <div class="op-card"><table>${o.items.map(i => `<tr><td>${i.qty} × ${esc(i.name)}${i.sub ? `<br><small class="muted">${esc(i.sub)}</small>` : ''}</td><td>${aed(i.line_total)}</td></tr>`).join('')}
      <tr><td>${t('cart.sub', 'Subtotal')}</td><td>${aed(o.subtotal)}</td></tr><tr><td>${t('cart.ship', 'Delivery')}</td><td>${aed(o.shipping)}</td></tr>
      ${o.tax ? `<tr><td>${t('op.tax', 'Tax')}</td><td>${aed(o.tax)}</td></tr>` : ''}<tr><td><b>${t('cart.total', 'Total')}</b></td><td><b>${aed(o.total)}</b></td></tr></table></div>
    ${['new', 'awaiting_payment', 'on_hold'].includes(o.status) ? `<div class="op-card"><h2 class="h-3">${t('op.pay', 'How to pay')}</h2><p>${t('op.payText', 'We confirm availability first, then send you a secure payment link or our bank details by e-mail and WhatsApp. Please quote your order number {n}.', { n: esc(o.number) })}</p>
      <p class="co-small">${t('op.contact', 'Questions: {mail} · {phone}', { mail: esc(BRAND.email), phone: esc(BRAND.phone) })}</p></div>` : ''}
    <p><a class="btn btn-ghost" href="contact.html?order=${encodeURIComponent(o.number)}">${t('op.help', 'Need help with this order?')}</a></p></section>`;
}
function myOrders() {
  try { const l = JSON.parse(localStorage.getItem('orders.v1') || '[]'); return l.length ? `<ul>${l.map(x => `<li><a href="order.html?n=${encodeURIComponent(x.n)}&t=${encodeURIComponent(x.t)}">${esc(x.n)}</a> · ${new Date(x.at).toLocaleDateString()}</li>`).join('')}</ul>` : ''; } catch { return ''; }
}

async function ratePage() {
  if (!REMOTE) return offline();
  const tok = q.get('t'); let choice = q.get('r') === 'bad' ? 'bad' : q.get('r') === 'good' ? 'good' : '';
  box.innerHTML = `<section class="op"><div class="op-card"><h1 class="h-2">${t('rate.title', 'How did we do?')}</h1><p>${t('rate.text', 'Your answer goes straight to our support team.')}</p>
    <div class="rate-btns"><button type="button" data-r="good" aria-pressed="${choice === 'good'}">👍 ${t('rate.good', 'Good, I\'m satisfied')}</button><button type="button" data-r="bad" aria-pressed="${choice === 'bad'}">👎 ${t('rate.bad', 'Bad, I\'m unsatisfied')}</button></div>
    <label class="co-wide" style="display:grid;gap:6px">${t('rate.comment', 'Anything to add? (optional)')}<textarea data-c rows="3" maxlength="1000" style="padding:12px;border-radius:10px;background:rgba(255,255,255,.03);border:1px solid rgba(242,240,234,.16);color:inherit"></textarea></label>
    <p style="margin-top:14px"><button class="btn btn-gold" data-send>${t('rate.send', 'Send my rating')}</button></p></div></section>`;
  box.querySelectorAll('[data-r]').forEach(b => b.onclick = () => { choice = b.dataset.r; box.querySelectorAll('[data-r]').forEach(x => x.setAttribute('aria-pressed', x === b)); });
  box.querySelector('[data-send]').onclick = async () => {
    if (!choice) return toast(t('rate.pick', 'Choose good or bad first.'));
    const r = await fetch(API_BASE + 'store/csat', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ t: tok, r: choice, comment: box.querySelector('[data-c]').value }) });
    const j = await r.json().catch(() => ({}));
    box.querySelector('.op-card').innerHTML = r.ok ? `<h1 class="h-2">${t('rate.thanks', 'Thank you!')}</h1><p>${t('rate.saved', 'Your rating was saved.')}</p>` : `<h1 class="h-2">${t('rate.oops', 'Sorry')}</h1><p>${esc(j.error || '')}</p>`;
  };
}

function contactPage() {
  if (!REMOTE) return offline();
  box.innerHTML = `<section class="op"><div class="op-card"><h1 class="h-2">${t('ct.title', 'Contact us')}</h1><p>${t('ct.text', 'Questions about a build, an order or a warranty? Write to us — we reply within one working day.')}</p>
    <form class="contact-form co" novalidate style="padding:0;margin-top:16px">
      <label>${t('co.name', 'Full name')}<input name="name" required maxlength="120"></label><label>${t('co.email', 'E-mail')}<input name="email" type="email" required></label>
      <label>${t('ct.subject', 'Subject')}<input name="subject" required maxlength="200"></label><label>${t('ct.order', 'Order number (optional)')}<input name="order" value="${esc(q.get('order') || '')}" maxlength="20"></label>
      <label class="co-wide">${t('ct.message', 'Your message')}<textarea name="message" rows="6" required maxlength="5000"></textarea></label>
      <input class="co-hp" name="website" tabindex="-1" autocomplete="off" aria-hidden="true">
      <p class="co-err" role="alert" hidden></p><p class="co-wide"><button class="btn btn-gold" type="submit">${t('ct.send', 'Send message')}</button></p></form>
    <p class="co-small">${t('ct.or', 'Or write to {mail} · call {phone}', { mail: esc(BRAND.email), phone: esc(BRAND.phone) })}</p></div></section>`;
  const f = box.querySelector('form'), err = box.querySelector('.co-err');
  f.onsubmit = async e => {
    e.preventDefault(); err.hidden = true;
    const d = Object.fromEntries(new FormData(f));
    const r = await fetch(API_BASE + 'store/contact', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(d) }).catch(() => null);
    const j = r ? await r.json().catch(() => ({})) : {};
    if (!r || !r.ok) { err.textContent = `${j.error || t('ct.fail', 'The message could not be sent.')} ${j.fields ? Object.values(j.fields).join(' · ') : ''}`; err.hidden = false; return; }
    box.querySelector('.op-card').innerHTML = `<h1 class="h-2">${t('ct.thanks', 'Message received')}</h1><p>${t('ct.ref', 'Your reference is #{n}. We reply by e-mail within one working day.', { n: j.ticket })}</p>`;
  };
}

const page = document.body.dataset.op;
Promise.resolve().then(page === "rate" ? ratePage : page === "contact" ? contactPage : orderPage).catch(e => { console.error(e); offline(); });
