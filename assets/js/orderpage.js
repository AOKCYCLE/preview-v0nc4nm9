// Customer pages served by the back office: the order page (status, items, how to pay), the satisfaction rating from
// helpdesk e-mails, and the contact form (becomes a helpdesk ticket). Each needs the API; a static copy explains that.
import { initPage, t, esc, toast } from './ui.js?v=ac1295c2f0';
import { API_BASE, REMOTE, BRAND } from './config.js?v=ac1295c2f0';
import { numLocale } from './i18n.js?v=ac1295c2f0';

initPage();
const css = document.createElement('link'); css.rel = 'stylesheet'; css.href = new URL('../css/checkout.css', import.meta.url).href; document.head.append(css);
const box = document.querySelector('[data-page]');
const q = new URLSearchParams(location.search);
const STEPS = [['new', t('op.s1', 'Received')], ['paid', t('op.s2', 'Paid')], ['processing', t('op.s3', 'Being prepared')], ['shipped', t('op.s4', 'Shipped')], ['delivered', t('op.s5', 'Delivered')]];
const ORDER_OF = { new: 0, awaiting_payment: 0, on_hold: 0, paid: 1, processing: 2, ready: 2, shipped: 3, delivered: 4 };
const aed = x => `AED ${Number(x).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
const offline = () => { box.innerHTML = `<section class="op"><div class="op-card"><h1 class="h-2">${t('op.offline', 'This page needs the live shop')}</h1><p>${t('op.offlineText', 'Please write to us at {mail} with your order number.', { mail: esc(BRAND.email) })}</p></div></section>`; };

let pollsLeft = 20;
async function orderPage() {
  const n = q.get('n'), tok = q.get('t');
  if (!REMOTE) return offline();
  if (!n || !tok) { box.innerHTML = `<section class="op"><div class="op-card"><h1 class="h-2">${t('op.find', 'Your orders')}</h1>${myOrders() || `<p>${t('op.none', 'Open the link from your order confirmation to see your order.')}</p>`}</div></section>`; return; }
  const r = await fetch(`${API_BASE}store/orders/${encodeURIComponent(n)}?token=${encodeURIComponent(tok)}`, { credentials: 'same-origin' });
  if (!r.ok) { box.innerHTML = `<section class="op"><div class="op-card"><h1 class="h-2">${t('op.notFound', 'Order not found')}</h1><p>${t('op.notFoundText', 'Check the link from your confirmation e-mail.')}</p></div></section>`; return; }
  const o = await r.json(), step = ORDER_OF[o.status], closed = ['cancelled', 'refunded'].includes(o.status);
  box.innerHTML = `<section class="op">
    <div class="op-card"><p class="eyebrow">${t('op.order', 'Order')} ${esc(o.number)} · ${new Date(o.created_at).toLocaleDateString()}</p>
      ${o.status === 'cancelled' ? `<p class="op-cancelled" role="status">${t('op.cancelled', 'Cancelled')}</p>` : ''}
      <h1 class="h-2">${esc(o.step ? t(`op.st.${o.step.step}`, o.step.title) : o.status_label)}</h1>
      ${o.step?.text ? `<p class="op-lead">${esc(o.step.text)}</p>` : ''}
      ${closed ? '' : `<div class="op-steps">${STEPS.map(([, l], i) => `<span class="${i <= step ? 'on' : ''}">${l}</span>`).join('')}</div>`}
      ${o.tracking ? `<p style="margin-top:14px">${t('op.tracking', 'Tracking')}: <b>${esc(o.carrier)} ${esc(o.tracking)}</b>${o.tracking_url ? ` · <a href="${esc(o.tracking_url)}" target="_blank" rel="noopener noreferrer">${t('op.trackOn', 'Track it on {c}', { c: esc(o.carrier) })} ↗</a>` : ''}</p>`
        : o.carrier && !closed ? `<p style="margin-top:14px">${t('op.carrier', 'Delivery company: {c}. The tracking number appears here once it ships.', { c: `<b>${esc(o.carrier)}</b>` })}</p>` : ''}
      ${o.expected_delivery && !closed && o.status !== 'delivered' ? `<p>${t('op.eta', 'Expected delivery')}: <b>${esc(etaText(o.expected_delivery))}</b></p>` : ''}</div>
    ${o.timeline?.length ? `<div class="op-card op-journey"><h2 class="h-3">${t('op.journey', 'Your order, step by step')}</h2>
      <ol>${o.timeline.map(s => `<li><b>${esc(t(`op.st.${s.step}`, s.title))}</b><time datetime="${esc(s.at)}">${esc(new Date(s.at).toLocaleString(numLocale(), { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }))}</time></li>`).join('')}</ol>
      <p class="co-small">${t('op.weMail', 'We e-mail you at every step, so you always know where your order is.')}</p></div>` : ''}
    <div class="op-card"><table>${o.items.map(i => `<tr><td>${i.qty} × ${esc(i.name)}${i.sub ? `<br><small class="muted">${esc(i.sub)}</small>` : ''}</td><td>${aed(i.line_total)}</td></tr>`).join('')}
      <tr><td>${t('cart.sub', 'Subtotal')}</td><td>${aed(o.subtotal)}</td></tr>${o.discount ? `<tr class="disc"><td>${t('co.discount', 'Discount ({code})', { code: esc(o.coupon || '') })}</td><td>−${aed(o.discount)}</td></tr>` : ''}<tr><td>${t('cart.ship', 'Delivery')}</td><td>${aed(o.shipping)}</td></tr>
      ${o.tax ? `<tr><td>${t('op.tax', 'Tax')}</td><td>${aed(o.tax)}</td></tr>` : ''}<tr><td><b>${t('cart.total', 'Total')}</b></td><td><b>${aed(o.total)}</b></td></tr></table></div>
    ${q.get('paid') === '1' && q.get('success') !== 'false' && o.payment_status !== 'paid' ? `<div class="op-card op-pay"><h2 class="h-3">${t('op.payCheck', 'Checking your payment')}</h2><p>${t('op.payCheckText', 'Thank you. We are waiting for the bank to confirm the payment; this page updates by itself. Nothing is charged twice.')}</p></div>` : ''}
    ${(q.get('paid') === '0' || q.get('success') === 'false') && o.payment_status !== 'paid' ? `<div class="op-card"><p>${t('op.payCancel', 'The payment was not completed. Your order is saved: you can pay below, or choose another way with our team.')}</p></div>` : ''}
    ${o.pay_online ? `<div class="op-card op-pay"><h2 class="h-3">${t('op.payOnline', 'Pay online')}</h2><p>${t('op.payOnlineText', 'Pay by card, Apple Pay or Google Pay on our payment partner\'s secure page. Your card details never reach our website.')}</p>
      <p><button type="button" class="btn btn-gold" data-pay-now>${t('co.payNow', 'Pay now')} · ${aed(o.total - (o.paid || 0))}</button></p><p class="co-err" data-pay-err hidden></p></div>` : ''}
    ${['new', 'awaiting_payment', 'on_hold'].includes(o.status) ? `<div class="op-card"><h2 class="h-3">${t('op.pay', 'How to pay')}</h2><p>${t('op.payText', 'We confirm availability first, then send you a secure payment link or our bank details by e-mail and WhatsApp. Please quote your order number {n}.', { n: esc(o.number) })}</p>
      <p class="co-small">${t('op.contact', 'Questions: {mail} · {phone}', { mail: esc(BRAND.email), phone: esc(BRAND.phone) })}</p></div>` : ''}
    <div data-after></div>
    <p class="op-help"><a class="btn btn-ghost" href="contact.html?order=${encodeURIComponent(o.number)}">${t('op.help', 'Need help with this order?')}</a>
      ${waDigits() ? `<a class="btn btn-ghost" href="https://wa.me/${waDigits()}?text=${encodeURIComponent(t('op.waText', 'Hello {brand}, about my order {n}', { brand: BRAND.name || 'GILTRO', n: o.number }))}" target="_blank" rel="noopener noreferrer">${t('op.wa', 'WhatsApp us about this order')}</a>` : ''}</p></section>`;
  // online payment (backend/payments.py): the provider's page; the order turns paid only when the provider confirms it
  box.querySelector('[data-pay-now]')?.addEventListener('click', async ev => {
    const b = ev.currentTarget, err = box.querySelector('[data-pay-err]'); b.disabled = true; err.hidden = true;
    try {
      const r = await fetch(`${API_BASE}store/pay/${encodeURIComponent(n)}`, { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ token: tok }) });
      const j = await r.json().catch(() => ({}));
      if (r.ok && j.url) { location.href = j.url; return; }
      err.textContent = j.error || t('co.payFail', 'The payment page could not open.'); err.hidden = false;
    } catch { err.textContent = t('co.offline', 'We could not reach the shop. Check your connection and try again.'); err.hidden = false; }
    b.disabled = false;
  });
  // back from the payment page: look again every few seconds until the bank's answer arrives (about a minute)
  if (q.get('paid') === '1' && q.get('success') !== 'false' && o.payment_status !== 'paid' && (pollsLeft -= 1) > 0) setTimeout(orderPage, 3000);
  afterSales(n, tok, box.querySelector('[data-after]'));
}

// After the purchase (backend/journey.py, owner 2026-11-30: "the journey close circle"): the invoice, a return or warranty
// request straight from the order, how each request is going, and a review of what was bought.
const RMA_TYPES = [['return', 'op.rt.return', 'Return for a refund'], ['exchange', 'op.rt.exchange', 'Exchange for another item'], ['warranty', 'op.rt.warranty', 'Warranty claim (repair or replace)']];
async function afterSales(n, tok, host) {
  if (!host) return;
  let a;
  try { const r = await fetch(`${API_BASE}store/orders/${encodeURIComponent(n)}/aftersales?token=${encodeURIComponent(tok)}`, { credentials: 'same-origin' }); if (!r.ok) return; a = await r.json(); } catch { return; }
  const inv = `${API_BASE}store/orders/${encodeURIComponent(n)}/invoice?token=${encodeURIComponent(tok)}`;
  const types = RMA_TYPES.filter(([k]) => (k === 'warranty' ? a.can_warranty : a.can_return));
  const typeName = k => { const x = RMA_TYPES.find(([key]) => key === k); return x ? t(x[1], x[2]) : k; };
  const day = s => { const d = new Date(s); return isNaN(d) ? s : d.toLocaleDateString(numLocale(), { day: 'numeric', month: 'short', year: 'numeric' }); };
  host.innerHTML = `${a.invoice ? `<div class="op-card"><h2 class="h-3">${t('op.invoice', 'Invoice')}</h2><p>${a.tax_invoice ? t('op.invTax', 'Your tax invoice for this order.') : t('op.invPro', 'A proforma invoice now; the tax invoice is ready here once the order is paid.')}</p>
      <p><a class="btn btn-ghost" href="${esc(inv)}" target="_blank" rel="noopener">${a.tax_invoice ? t('op.invGet', 'Download the invoice') : t('op.invProGet', 'Download the proforma invoice')} ↗</a></p></div>` : ''}
    ${a.returns.length ? `<div class="op-card"><h2 class="h-3">${t('op.reqs', 'Your requests')}</h2><ul class="op-reqs" style="margin:0 0 8px;padding-left:18px;display:grid;gap:8px">${a.returns.map(r => `<li><b>${esc(r.number)}</b> · ${esc(typeName(r.type))} · ${esc(r.items.join(', '))}<br><span class="${r.open ? '' : 'muted'}">${esc(t(`op.rs.${r.status}`, r.label))}</span> · <small>${esc(day(r.created_at))}</small></li>`).join('')}</ul>
      <p class="co-small">${t('op.reqsMail', 'We e-mail you at each step of a request.')}</p></div>` : ''}
    ${types.length ? `<div class="op-card"><h2 class="h-3">${t('op.after', 'Something not right?')}</h2>
      <p>${a.can_return ? t('op.afterText', 'You can return items within {d} days of delivery (until {until}), or claim the warranty at any time.', { d: a.return_days, until: esc(day(a.return_until)) }) : t('op.afterWarranty', 'The return period has ended, but your warranty still covers faults: tell us what happened and we repair or replace it.')}</p>
      <p><button type="button" class="btn btn-ghost" data-rma-open>${t('op.afterBtn', 'Request a return or warranty repair')}</button></p>
      <form data-rma hidden novalidate style="display:grid;gap:12px;margin-top:8px">
        <fieldset style="border:0;padding:0;display:grid;gap:6px"><legend class="co-small">${t('op.rmaType', 'What would you like?')}</legend>${types.map(([k, key, en], i) => `<label><input type="radio" name="type" value="${k}" ${i ? '' : 'checked'}> ${t(key, en)}</label>`).join('')}</fieldset>
        <fieldset style="border:0;padding:0;display:grid;gap:6px"><legend class="co-small">${t('op.rmaItems', 'Which items?')}</legend>${a.items.map(i => `<label style="display:flex;gap:8px;align-items:center"><input type="checkbox" data-ri="${i.id}" ${a.items.length === 1 ? 'checked' : ''}> <span style="flex:1">${esc(i.name)}</span>${i.qty > 1 ? `<input type="number" min="1" max="${i.qty}" value="${i.qty}" data-rq="${i.id}" aria-label="${t('op.qty', 'Quantity')}" style="width:64px">` : ''}</label>`).join('')}</fieldset>
        <label style="display:grid;gap:6px">${t('op.rmaReason', 'Reason')}<select name="reason">${a.reasons.map(r => `<option value="${esc(r)}">${esc(t(`op.rr.${r}`, r))}</option>`).join('')}</select></label>
        <label style="display:grid;gap:6px">${t('op.rmaDetails', 'What happened? (serial number if you have it)')}<textarea name="details" rows="4" maxlength="3000" required></textarea></label>
        <p class="co-err" data-rma-err hidden></p>
        <p><button class="btn btn-gold" data-rma-send>${t('op.rmaSend', 'Send my request')}</button></p></form></div>` : ''}
    ${a.review.length ? `<div class="op-card"><h2 class="h-3">${t('op.review', 'How do you like it?')}</h2><p>${t('op.reviewText', 'A short review helps other buyers choose. It takes a minute.')}</p>
      <ul class="op-reqs" style="margin:0 0 8px;padding-left:18px;display:grid;gap:8px">${a.review.map(p => `<li><a href="product.html?id=${encodeURIComponent(p.product_id)}#reviews">★ ${t('op.reviewOne', 'Review {p}', { p: esc(p.name) })}</a></li>`).join('')}</ul></div>` : ''}`;
  const f = host.querySelector('[data-rma]');
  host.querySelector('[data-rma-open]')?.addEventListener('click', ev => { f.hidden = false; ev.currentTarget.hidden = true; f.querySelector('input,select,textarea')?.focus(); });
  f?.addEventListener('submit', async ev => {
    ev.preventDefault();
    const err = f.querySelector('[data-rma-err]'), b = f.querySelector('[data-rma-send]');
    const items = [...f.querySelectorAll('[data-ri]')].filter(x => x.checked).map(x => ({ id: +x.dataset.ri, qty: +(f.querySelector(`[data-rq="${x.dataset.ri}"]`)?.value || 1) }));
    const show = m => { err.textContent = m; err.hidden = false; };
    if (!items.length) return show(t('op.rmaNoItem', 'Choose at least one item.'));
    if (f.details.value.trim().length < 10) return show(t('op.rmaNoDetails', 'Tell us a little more about what happened (at least 10 characters).'));
    err.hidden = true; b.disabled = true;
    try {
      const r = await fetch(`${API_BASE}store/orders/${encodeURIComponent(n)}/return`, { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token: tok, type: f.type.value, reason: f.reason.value, details: f.details.value.trim(), items }) });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) { show(`${j.error || t('op.rmaFail', 'The request could not be sent.')}`); b.disabled = false; return; }
      toast(t('op.rmaDone', 'Request {n} sent. We reply within one working day.', { n: j.number }));
      afterSales(n, tok, host);
    } catch { show(t('co.offline', 'We could not reach the shop. Check your connection and try again.')); b.disabled = false; }
  });
}
// the shop's WhatsApp number (Settings › Brand) for the buyer's "WhatsApp us" button (free: it opens their own WhatsApp)
const waDigits = () => String(BRAND.whatsapp || '').replace(/\D/g, '').replace(/^00/, '');
// "07-12-2026 – 15-12-2026" (the order's estimate) in the reader's language
const etaText = s => String(s || '').replace(/(\d{2})-(\d{2})-(\d{4})/g, (_, dd, mm, yy) => new Date(Date.UTC(+yy, +mm - 1, +dd)).toLocaleDateString(numLocale(), { timeZone: 'UTC', weekday: 'short', day: 'numeric', month: 'short' }));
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
      <p class="co-err" role="alert" hidden></p><p class="co-wide small muted">${t('ct.privacy', 'We use your details only to answer you.')} <a href="page.html?id=privacy">${t('foot.privacy', 'Privacy Policy')}</a></p><p class="co-wide"><button class="btn btn-gold" type="submit">${t('ct.send', 'Send message')}</button></p></form>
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
