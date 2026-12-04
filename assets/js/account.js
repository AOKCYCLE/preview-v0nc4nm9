// The customer's account (account.html, retail audit 2026-11-30). Signed out: sign in, create an account, forgot
// password, and the links from e-mails (?verify=… confirms the e-mail, ?reset=… sets a new password). Signed in: an
// overview, orders with tracking, the wishlist, saved delivery / billing addresses, and profile & security (name, phone,
// news by e-mail, password change, sign out, close the account). Guest checkout stays: nobody must sign up to buy.
// The API is backend/accounts.py; shopper.js keeps the session, the wishlist and the synced cart.
import { initPage, t, esc, toast, ICON, countries, countryName, byId, productCard, hydrateMedia, market } from './ui.js?v=568f46d1bb';
import { REMOTE, BRAND } from './config.js?v=568f46d1bb';
import { api, state, setMe, init as initShopper } from './shopper.js?v=568f46d1bb';

initPage();
for (const f of ['checkout.css', 'retail.css']) if (!document.querySelector(`link[href*="${f}"]`)) document.head.append(Object.assign(document.createElement('link'), { rel: 'stylesheet', href: new URL(`../css/${f}`, import.meta.url).href }));
const box = document.querySelector('[data-page]');
const aed = x => `AED ${Number(x || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
const day = s => { try { return new Date(s).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' }); } catch { return s; } };
const TABS = [['overview', t('acc.overview', 'Overview')], ['orders', t('acc.orders', 'Orders')], ['wishlist', t('wish.title', 'Wishlist')],
  ['addresses', t('acc.addresses', 'Addresses')], ['profile', t('acc.profile', 'Profile & security')]];
const DONE = ['shipped', 'delivered'];

// ── helpers: forms that post JSON and show the server's field messages next to the fields ─────────────────────────
function fieldErrors(form, fields = {}) {
  form.querySelectorAll('.bad').forEach(x => x.classList.remove('bad'));
  form.querySelectorAll('.field-err').forEach(x => x.remove());
  for (const [k, msg] of Object.entries(fields)) {
    const input = form.querySelector(`[name="${CSS.escape(k)}"]`); const lab = input?.closest('label'); if (!lab) continue;
    lab.classList.add('bad'); lab.insertAdjacentHTML('beforeend', `<span class="field-err">${esc(msg)}</span>`);
  }
}
function say(form, msg, ok = false) {
  let el = form.querySelector('.acc-msg'); if (!el) { el = document.createElement('p'); el.setAttribute('role', ok ? 'status' : 'alert'); form.append(el); }
  el.className = `acc-msg ${ok ? 'ok' : 'err'}`; el.textContent = msg;
}
async function submit(form, run) {
  const btn = form.querySelector('[type=submit]'); if (btn?.disabled) return;
  fieldErrors(form); form.querySelector('.acc-msg')?.remove();
  if (btn) btn.disabled = true;
  try { await run(Object.fromEntries(new FormData(form))); }
  catch (e) { fieldErrors(form, e.fields); say(form, e.message); }
  finally { if (btn) btn.disabled = false; }
}
const countryOptions = sel => { const c = countries(), opt = x => `<option value="${x.code}" ${x.code === sel ? 'selected' : ''}>${esc(x.name)}</option>`;
  return `<optgroup label="${t('loc.gcc', 'Gulf')}">${c.gcc.filter(Boolean).map(opt).join('')}</optgroup><optgroup label="${t('loc.world', 'Worldwide')}">${c.world.map(opt).join('')}</optgroup>`; };
const pwField = (name = 'password', label = t('acc.password', 'Password'), auto = 'current-password') =>
  `<label>${label}<input name="${name}" type="password" autocomplete="${auto}" required minlength="${auto === 'new-password' ? 8 : 1}" maxlength="200"></label>`;

// ── signed out ───────────────────────────────────────────────────────────────────────────────────────────────────
function authView(mode = 'signin', note = '') {
  const perks = [t('acc.perk1', 'Follow every order and its tracking in one place'), t('acc.perk2', 'Save delivery and billing addresses for a faster checkout'),
    t('acc.perk3', 'Keep a wishlist on every device'), t('acc.perk4', 'Your cart follows you from phone to computer')];
  const forms = {
    signin: `<h1 class="h-2">${t('acc.signinT', 'Sign in')}</h1><p class="muted">${t('acc.signinS', 'Welcome back to {brand}.', { brand: esc(BRAND.name) })}</p>
      <form data-f="signin" novalidate><label>${t('co.email', 'E-mail')}<input name="email" type="email" autocomplete="email" required></label>${pwField()}
        <button class="btn btn-gold" type="submit">${t('acc.signinB', 'Sign in')}</button>
        <div class="acc-links"><button type="button" data-mode="forgot">${t('acc.forgot', 'Forgot your password?')}</button><button type="button" data-mode="register">${t('acc.new', 'New here? Create an account')}</button></div></form>`,
    register: `<h1 class="h-2">${t('acc.registerT', 'Create your account')}</h1><p class="muted">${state.rules?.require_account === false ? t('acc.registerS', 'It takes a minute. You can still buy as a guest any time.') : t('acc.registerS2', 'It takes a minute, and you need it to place an order.')}</p>
      <form data-f="register" novalidate><label>${t('co.name', 'Full name')}<input name="name" autocomplete="name" required maxlength="120"></label>
        <label>${t('co.email', 'E-mail')}<input name="email" type="email" autocomplete="email" required></label>
        <label>${t('acc.phoneOpt', 'Phone (optional)')}<input name="phone" type="tel" autocomplete="tel"></label>
        ${pwField('password', t('acc.newPw', 'Password (8+ characters)'), 'new-password')}
        <label class="acc-check"><input type="checkbox" name="marketing" value="1"> <span>${t('acc.news', 'Send me new arrivals and offers by e-mail (you can stop any time).')}</span></label>
        <input class="acc-hp" name="website" tabindex="-1" autocomplete="off" aria-hidden="true">
        <p class="small muted">${t('acc.terms', 'By creating an account you agree to our {terms} and {privacy}.', { terms: `<a href="page.html?id=terms">${t('foot.terms', 'Terms of sale')}</a>`, privacy: `<a href="page.html?id=privacy">${t('foot.privacy', 'Privacy Policy')}</a>` })}</p>
        <button class="btn btn-gold" type="submit">${t('acc.registerB', 'Create account')}</button>
        <div class="acc-links"><button type="button" data-mode="signin">${t('acc.have', 'Already have an account? Sign in')}</button></div></form>`,
    forgot: `<h1 class="h-2">${t('acc.forgotT', 'Reset your password')}</h1><p class="muted">${t('acc.forgotS', 'Enter your e-mail and we send you a link to choose a new password.')}</p>
      <form data-f="forgot" novalidate><label>${t('co.email', 'E-mail')}<input name="email" type="email" autocomplete="email" required></label>
        <button class="btn btn-gold" type="submit">${t('acc.forgotB', 'Send the link')}</button>
        <div class="acc-links"><button type="button" data-mode="signin">${t('acc.back', 'Back to sign in')}</button></div></form>`,
  };
  box.innerHTML = `<section class="acc"><div class="acc-auth">
    <div class="acc-card">${note ? `<p class="acc-msg ok" role="status">${esc(note)}</p>` : ''}${forms[mode] || forms.signin}</div>
    <div class="acc-card"><h2 class="h-3">${t('acc.why', 'Why an account?')}</h2><ul class="acc-perks">${perks.map(x => `<li>${esc(x)}</li>`).join('')}</ul>
      <p class="small muted" style="margin-top:16px">${state.rules?.require_account === false ? t('acc.guest', 'No account needed to order: checkout works as a guest too.') : t('acc.needed', 'Orders are placed from your account: it keeps every order, its payment and its delivery in one place.')}</p></div></div></section>`;
  box.querySelectorAll('[data-mode]').forEach(b => b.onclick = () => { history.replaceState(null, '', `account.html#${b.dataset.mode}`); authView(b.dataset.mode); });
  const f = box.querySelector('form'); f.querySelector('input')?.focus();
  f.addEventListener('submit', e => { e.preventDefault(); submit(f, async d => {
    if (f.dataset.f === 'signin') { setMe(await api('account/login', { method: 'POST', body: { email: d.email, password: d.password } })); await initAfterSignIn(); toast(t('acc.hi', 'Welcome back')); return goNext() || dash(); }
    if (f.dataset.f === 'register') {
      setMe(await api('account/register', { method: 'POST', body: { name: d.name, email: d.email, phone: d.phone || undefined, password: d.password, marketing: !!d.marketing, website: d.website, lang: document.documentElement.lang } }));
      await initAfterSignIn(); toast(t('acc.created', 'Account created. Check your e-mail to confirm it.')); return goNext() || dash();
    }
    if (f.dataset.f === 'forgot') { const j = await api('account/forgot', { method: 'POST', body: { email: d.email } }); say(f, j.message || t('acc.sent', 'If an account uses this e-mail, a link is on its way.'), true); }
  }); });
}
// after signing in on this page: the guest's hearts and cart join the account (shopper.js does it on every page load)
async function initAfterSignIn() { state.ready = null; await initShopper(); }
// came here from checkout ("sign in to place your order"): back to that page, where checkout opens again
function goNext() {
  const n = new URLSearchParams(location.search).get('next') || '';
  if (!/^[a-z0-9-]+\.html(\?[^\s#<>"'`]*)?$/i.test(n)) return false;
  try { sessionStorage.setItem('co.reopen', '1'); } catch { /* private mode */ }
  location.href = n; return true;
}

function resetView(token) {
  box.innerHTML = `<section class="acc"><div class="acc-auth"><div class="acc-card"><h1 class="h-2">${t('acc.newPwT', 'Choose a new password')}</h1>
    <form data-f="reset" novalidate>${pwField('password', t('acc.newPw', 'Password (8+ characters)'), 'new-password')}${pwField('password2', t('acc.newPw2', 'The same password again'), 'new-password')}
    <button class="btn btn-gold" type="submit">${t('acc.save', 'Save')}</button></form></div></div></section>`;
  const f = box.querySelector('form');
  f.addEventListener('submit', e => { e.preventDefault(); submit(f, async d => {
    if (d.password !== d.password2) throw Object.assign(new Error(t('acc.mismatch', 'The two passwords are not the same.')), { fields: { password2: t('acc.mismatch', 'The two passwords are not the same.') } });
    setMe(await api('account/reset', { method: 'POST', body: { token, password: d.password } }));
    await initAfterSignIn(); toast(t('acc.pwSet', 'Your new password is set.')); dash();
  }); });
}

// (the "Orders placed in this browser" list was removed for customers: owner, 2026-11-30)

// ── signed in ────────────────────────────────────────────────────────────────────────────────────────────────────
let orders = null;
async function dash(tab = (location.hash.slice(1) || 'overview')) {
  if (!TABS.some(([k]) => k === tab)) tab = 'overview';
  const a = state.account; if (!a) return authView();
  history.replaceState(null, '', `account.html#${tab}`);
  box.innerHTML = `<section class="acc"><div class="acc-hello"><p class="eyebrow">${t('acc.title', 'Your account')}</p><h1 class="h-2">${t('acc.hello', 'Hello, {name}', { name: esc((a.name || '').split(' ')[0]) })}</h1></div>
    ${a.verified ? '' : `<p class="acc-banner">${t('acc.verifyNote', 'Please confirm your e-mail: we sent a link to {email}. It lets you see every order placed with it and write reviews.', { email: `<b>${esc(a.email)}</b>` })} <button type="button" class="acc-link" data-resend>${t('acc.resend', 'Send it again')}</button></p>`}
    <div class="acc-dash"><nav class="acc-nav" aria-label="${t('acc.title', 'Your account')}">${TABS.map(([k, l]) => `<a href="#${k}" data-tab="${k}" ${k === tab ? 'aria-current="page"' : ''}>${l}${k === 'wishlist' ? `<span class="n">${state.wish.size}</span>` : ''}</a>`).join('')}
      <a href="#" data-signout>${t('acc.signout', 'Sign out')}</a></nav><div data-panel></div></div></section>`;
  box.querySelectorAll('[data-tab]').forEach(x => x.onclick = e => { e.preventDefault(); dash(x.dataset.tab); });
  box.querySelector('[data-signout]').onclick = async e => { e.preventDefault(); await api('account/logout', { method: 'POST' }).catch(() => {}); setMe({ account: null }); state.csrf = ''; toast(t('acc.bye', 'You are signed out.')); authView(); };
  box.querySelector('[data-resend]')?.addEventListener('click', async ev => { try { await api('account/verify/resend', { method: 'POST' }); ev.target.textContent = t('acc.resent', 'Sent — check your inbox.'); ev.target.disabled = true; } catch (er) { toast(er.message); } });
  const panel = box.querySelector('[data-panel]');
  await ({ overview, orders: ordersTab, wishlist, addresses, profile }[tab])(panel);
}

async function loadOrders() { if (!orders) orders = await api('account/orders').catch(() => ({ items: [] })); return orders; }
function orderHTML(o) {
  const done = DONE.includes(o.status);
  return `<article class="acc-order"><div><h3>${t('op.order', 'Order')} ${esc(o.number)}</h3><span class="muted small">${esc(day(o.created_at))}</span></div>
    <div style="text-align:end"><span class="st ${done ? 'done' : ''}">${esc(t(`ost.${o.status}`, o.status_label))}</span><div><b>${aed(o.total)}</b></div></div>
    <ul>${o.items.slice(0, 4).map(i => `<li>${i.qty} × ${esc(i.name)}</li>`).join('')}${o.items.length > 4 ? `<li>+ ${o.items.length - 4}</li>` : ''}</ul>
    <div class="acts"><a class="btn btn-ghost btn-sm" href="order.html?n=${encodeURIComponent(o.number)}&t=${encodeURIComponent(o.token)}">${t('acc.view', 'View and track')}</a>
      ${o.tracking ? `<span class="small muted">${esc(o.carrier)} · ${esc(o.tracking)}</span>` : ''}
      <a class="btn btn-ghost btn-sm" href="contact.html?order=${encodeURIComponent(o.number)}">${t('op.help', 'Need help with this order?')}</a></div></article>`;
}

async function overview(panel) {
  const o = await loadOrders(), last = o.items[0];
  panel.innerHTML = `<div class="acc-grid">
    <a class="acc-addr" href="#orders" data-go="orders"><b>${t('acc.orders', 'Orders')}</b><span class="h-3">${o.items.length}</span><span class="muted small">${last ? `${t('acc.last', 'Latest')}: ${esc(last.number)} · ${esc(t(`ost.${last.status}`, last.status_label))}` : t('acc.noOrders', 'No orders yet')}</span></a>
    <a class="acc-addr" href="#wishlist" data-go="wishlist"><b>${t('wish.title', 'Wishlist')}</b><span class="h-3">${state.wish.size}</span><span class="muted small">${t('acc.wishS', 'Saved on every device')}</span></a>
    <a class="acc-addr" href="#addresses" data-go="addresses"><b>${t('acc.addresses', 'Addresses')}</b><span class="h-3">${(state.me?.addresses || []).length || '—'}</span><span class="muted small">${t('acc.addrS', 'For a faster checkout')}</span></a>
    <a class="acc-addr" href="#profile" data-go="profile"><b>${t('acc.profile', 'Profile & security')}</b><span class="muted small">${esc(state.account.email)}</span><span class="muted small">${t('acc.since', 'Member since {d}', { d: esc(day(state.account.since)) })}</span></a></div>
    ${last ? `<div class="acc-sec"><h2 class="h-3">${t('acc.lastOrder', 'Your latest order')}</h2>${orderHTML(last)}</div>` : `<div class="acc-sec acc-empty">${t('acc.start', 'Your orders will show here.')} <a class="acc-link" href="shop.html">${t('acc.shop', 'Start shopping')}</a></div>`}`;
  panel.querySelectorAll('[data-go]').forEach(x => x.onclick = e => { e.preventDefault(); dash(x.dataset.go); });
}

async function ordersTab(panel) {
  const o = await loadOrders();
  panel.innerHTML = `<h2 class="h-3">${t('acc.orders', 'Orders')}</h2>
    ${o.verified ? '' : `<p class="small muted">${t('acc.ordersVerify', 'Orders placed as a guest with your e-mail appear here once you confirm your e-mail.')}</p>`}
    ${o.items.length ? `<div class="acc-orders">${o.items.map(orderHTML).join('')}</div>` : `<div class="acc-empty">${t('acc.noOrders', 'No orders yet')} · <a class="acc-link" href="shop.html">${t('acc.shop', 'Start shopping')}</a></div>`}`;
}

async function wishlist(panel) {
  const ids = [...state.wish], items = ids.map(byId).filter(Boolean), gone = ids.length - items.length;
  panel.innerHTML = `<h2 class="h-3">${t('wish.title', 'Wishlist')}</h2>
    ${items.length ? `<div class="grid grid-3 acc-wish">${items.map(p => productCard(p, { size: 420 })).join('')}</div>` : `<div class="acc-empty">${t('wish.empty', 'Tap the heart on any product to save it here.')} <a class="acc-link" href="shop.html">${t('acc.shop', 'Start shopping')}</a></div>`}
    ${gone ? `<p class="small muted">${t('wish.gone', '{n} saved item(s) are no longer sold.', { n: gone })}</p>` : ''}`;
  hydrateMedia(panel);
  document.addEventListener('click', e => { if (e.target.closest('[data-wish]') && location.hash === '#wishlist') setTimeout(() => wishlist(panel), 400); }, { once: true });
}

async function addresses(panel, editing = null) {
  const me = state.me = await api('account/me'), list = me.addresses || [];
  const form = a => `<form class="acc-card" data-f="addr" novalidate><h3 class="h-4">${a?.id ? t('acc.editAddr', 'Edit address') : t('acc.addAddr', 'Add an address')}</h3>
    <div class="acc-form2"><label>${t('acc.label', 'Label (Home, Office …)')}<input name="label" maxlength="40" value="${esc(a?.label || '')}"></label>
      <label>${t('co.name', 'Full name')}<input name="name" required maxlength="120" autocomplete="name" value="${esc(a?.name || state.account.name || '')}"></label>
      <label>${t('co.phone', 'Phone (WhatsApp if possible)')}<input name="phone" type="tel" required autocomplete="tel" value="${esc(a?.phone || state.account.phone || '')}"></label>
      <label>${t('co.company', 'Company (optional)')}<input name="company" maxlength="120" autocomplete="organization" value="${esc(a?.company || '')}"></label>
      <label>${t('acc.country', 'Country')}<select name="country" required autocomplete="country">${countryOptions(a?.country || market().country)}</select></label>
      <label>${t('co.city', 'City')}<input name="city" required maxlength="80" autocomplete="address-level2" value="${esc(a?.city || '')}"></label>
      <label class="wide">${t('co.address', 'Address (street, building, apartment)')}<textarea name="address" rows="2" required maxlength="400" autocomplete="street-address">${esc(a?.address || '')}</textarea></label>
      <label class="acc-check"><input type="checkbox" name="is_shipping" value="1" ${a?.is_shipping ? 'checked' : ''}> <span>${t('acc.defShip', 'Default delivery address')}</span></label>
      <label class="acc-check"><input type="checkbox" name="is_billing" value="1" ${a?.is_billing ? 'checked' : ''}> <span>${t('acc.defBill', 'Default billing address')}</span></label></div>
    <div class="acc-links" style="margin-top:12px"><button class="btn btn-gold" type="submit">${t('acc.save', 'Save')}</button>${a ? `<button type="button" data-cancel>${t('acc.cancel', 'Cancel')}</button>` : ''}</div></form>`;
  panel.innerHTML = `<h2 class="h-3">${t('acc.addresses', 'Addresses')}</h2>
    ${list.length ? `<div class="acc-grid">${list.map(a => `<div class="acc-addr"><div class="tags">${a.is_shipping ? `<span>${t('acc.delivery', 'Delivery')}</span>` : ''}${a.is_billing ? `<span>${t('acc.billing', 'Billing')}</span>` : ''}</div>
      <b>${esc(a.label || a.name)}</b><span>${esc(a.name)}${a.company ? ` · ${esc(a.company)}` : ''}</span><span class="muted">${esc(a.address)}<br>${esc(a.city)}, ${esc(countryName(a.country))}</span><span class="muted small">${esc(a.phone)}</span>
      <div class="acts"><button type="button" class="acc-link" data-edit="${a.id}">${t('acc.edit', 'Edit')}</button><button type="button" class="acc-link" data-del="${a.id}">${t('cart.remove', 'Remove')}</button></div></div>`).join('')}</div>` : ''}
    <div class="acc-sec">${editing === null ? (list.length ? `<button class="btn btn-ghost" data-new>${ICON.plus} ${t('acc.addAddr', 'Add an address')}</button>` : form(null)) : form(list.find(a => a.id === editing))}</div>`;
  panel.querySelector('[data-new]')?.addEventListener('click', () => addresses(panel, 0));
  panel.querySelector('[data-cancel]')?.addEventListener('click', () => addresses(panel));
  panel.querySelectorAll('[data-edit]').forEach(b => b.onclick = () => addresses(panel, +b.dataset.edit));
  panel.querySelectorAll('[data-del]').forEach(b => b.onclick = async () => { if (!confirm(t('acc.delAddr', 'Remove this address?'))) return; await api(`account/addresses/${b.dataset.del}`, { method: 'DELETE' }).catch(e => toast(e.message)); addresses(panel); });
  const f = panel.querySelector('form[data-f="addr"]');
  f?.addEventListener('submit', e => { e.preventDefault(); submit(f, async d => {
    const body = { label: d.label, name: d.name, phone: d.phone, company: d.company, country: d.country, city: d.city, address: d.address, is_shipping: !!d.is_shipping, is_billing: !!d.is_billing };
    const a = list.find(x => x.id === editing);
    await api(a ? `account/addresses/${a.id}` : 'account/addresses', { method: a ? 'PATCH' : 'POST', body });
    toast(t('acc.saved', 'Saved')); addresses(panel);
  }); });
}

async function profile(panel) {
  const a = state.account;
  panel.innerHTML = `<div class="acc-card acc-sec"><h2 class="h-3">${t('acc.profile', 'Profile & security')}</h2>
      <form data-f="profile" novalidate><div class="acc-form2"><label>${t('co.name', 'Full name')}<input name="name" required maxlength="120" autocomplete="name" value="${esc(a.name)}"></label>
        <label>${t('acc.phoneOpt', 'Phone (optional)')}<input name="phone" type="tel" autocomplete="tel" value="${esc(a.phone || '')}"></label>
        <label class="wide">${t('co.email', 'E-mail')}<input value="${esc(a.email)}" disabled></label>
        <label class="acc-check wide"><input type="checkbox" name="marketing" value="1" ${a.marketing ? 'checked' : ''}> <span>${t('acc.news', 'Send me new arrivals and offers by e-mail (you can stop any time).')}</span></label></div>
        <div><button class="btn btn-gold" type="submit">${t('acc.save', 'Save')}</button></div></form></div>
    <div class="acc-card acc-sec"><h2 class="h-4">${t('acc.changePw', 'Change password')}</h2>
      <form data-f="pw" novalidate>${pwField('current', t('acc.curPw', 'Current password'))}${pwField('password', t('acc.newPw', 'Password (8+ characters)'), 'new-password')}
        <div><button class="btn btn-ghost" type="submit">${t('acc.changePw', 'Change password')}</button></div>
        <p class="small muted">${t('acc.pwNote', 'Other devices signed in to your account are signed out.')}</p></form></div>
    <div class="acc-card acc-sec acc-danger"><h2 class="h-4">${t('acc.close', 'Close your account')}</h2>
      <p class="small muted">${t('acc.closeNote', 'Your sign-in, addresses, wishlist and saved cart are deleted. Orders stay with us, as the law requires for invoices.')}</p>
      <form data-f="close" novalidate>${pwField('password', t('acc.password', 'Password'))}<div><button class="btn btn-ghost" type="submit">${t('acc.closeB', 'Close my account')}</button></div></form></div>`;
  const on = (name, run) => { const f = panel.querySelector(`form[data-f="${name}"]`); f.addEventListener('submit', e => { e.preventDefault(); submit(f, d => run(d, f)); }); };
  on('profile', async (d, f) => { const j = await api('account/profile', { method: 'PATCH', body: { name: d.name, phone: d.phone || '', marketing: !!d.marketing } }); setMe({ ...j, csrf: state.csrf }); say(f, t('acc.saved', 'Saved'), true); });
  on('pw', async (d, f) => { await api('account/password', { method: 'POST', body: { current: d.current, password: d.password } }); f.reset(); say(f, t('acc.pwChanged', 'Password changed.'), true); });
  on('close', async d => {
    if (!confirm(t('acc.closeSure', 'Close your account for good? This cannot be undone.'))) return;
    await api('account/close', { method: 'POST', body: { password: d.password } }); setMe({ account: null }); state.csrf = ''; toast(t('acc.closed', 'Your account is closed.')); authView();
  });
}

// ── start ────────────────────────────────────────────────────────────────────────────────────────────────────────
(async () => {
  if (!REMOTE) { box.innerHTML = `<section class="op"><div class="op-card"><h1 class="h-2">${t('op.offline', 'This page needs the live shop')}</h1></div></section>`; return; }
  const q = new URLSearchParams(location.search), verify = q.get('verify'), reset = q.get('reset');
  if (verify || reset) history.replaceState(null, '', 'account.html');        // the one-time link leaves the address bar
  await initShopper();
  if (reset) return resetView(reset);
  let note = '';
  if (verify) {
    try { await api('account/verify', { method: 'POST', body: { token: verify } }); note = t('acc.verified', 'Thank you, your e-mail is confirmed.'); if (state.account) setMe({ ...(await api('account/me')) }); }
    catch (e) { note = ''; toast(e.message); }
  }
  if (state.account) { await dash(); if (note) toast(note); return; }
  authView(['register', 'forgot'].includes(location.hash.slice(1)) ? location.hash.slice(1) : 'signin', note);
})();
window.addEventListener('hashchange', () => { if (state.account) { const tab = location.hash.slice(1); if (TABS.some(([k]) => k === tab)) dash(tab); } });
