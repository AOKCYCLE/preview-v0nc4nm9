import { initPage, filmHTML, $, $$, t, isAr, L, esc, money, taxNote, refreshPrices, mediaHTML, hydrateMedia, productCard, reduceMotion, finePointer, glyph, animateNumber, market, ICON } from './ui.js';
import { SERIES, CATEGORIES, PRODUCTS, byTag, seriesProducts, fromPrice, catCount, skuCount } from './catalog.js';
import { MARKETS, TRUST, ASSEMBLY_FEE, BRAND } from './config.js';
import { mountFinder } from './finder.js';
import { mountNews } from './news.js';
import { PARTS, part } from './parts.js';
import { ACCENT_HEX } from './art.js';

initPage();
const html = document.documentElement;
const { gsap, ScrollTrigger } = window;
$$('[data-brand]').forEach(el => (el.textContent = BRAND.name));

// ── Preloader → 3D stage ────────────────────────────────────────────────────
const canvas = $('#pc-canvas'), stageEl = $('#stage'), pre = $('#preloader'), count = $('[data-pl-count]');
let stage = null, progress = 0, shown = 0, target = 24;
const tick = () => { shown += (target - shown) * .07; count.textContent = Math.round(shown); if (!pre.classList.contains('done')) requestAnimationFrame(tick); };
requestAnimationFrame(tick); setTimeout(() => (target = Math.max(target, 68)), 500);

const stageReady = import('./pc3d.js')
  .then(m => { target = 86; return m.createStage(canvas, { mode: 'hero', rtl: isAr(), accent: 'ivory', halo: 0xd6d8db, glyph: 'ankh', wake: reduceMotion ? 1 : 0 }); })   // v4: warm-white light; gold is for luxury editions only
  .then(s => { stage = s; stage.setProgress(progress); window.__stage = s; if (html.classList.contains('loaded')) s.wake(); return s; })
  .catch(err => { console.error(err); html.classList.add('no-webgl'); });
Promise.race([stageReady, new Promise(r => setTimeout(r, 8000))]).then(() => {
  target = 100; setTimeout(reveal, reduceMotion ? 0 : 520);
});
function reveal() {
  count.textContent = '100'; pre.classList.add('done'); html.classList.add('loaded');
  setTimeout(() => stage?.wake(), reduceMotion ? 0 : 350);   // the machine's lights come up as the veil lifts
  setTimeout(() => pre.remove(), 1500); updateBeats(progress);
}

// ── Scroll story ────────────────────────────────────────────────────────────
const beats = $$('.beat').map(el => ({ el, id: el.dataset.beat, from: +el.dataset.from, to: +el.dataset.to }));
const ticks = $$('.rail i');
const activeBeat = () => beats.find(b => progress >= b.from && progress <= b.to)?.id;
function updateBeats(p) {
  if (!html.classList.contains('loaded')) return;
  beats.forEach((b, i) => { const on = p >= b.from && p <= b.to; b.el.classList.toggle('on', on); ticks[i]?.classList.toggle('on', p >= b.from); });
  stageEl.classList.toggle('scrolled', p > .02);
}
function onProgress(p) { progress = p; stage?.setProgress(p); updateBeats(p); }
if (ScrollTrigger) ScrollTrigger.create({ trigger: stageEl, start: 'top top', end: 'bottom bottom', onUpdate: s => onProgress(s.progress) });
else addEventListener('scroll', () => { const r = stageEl.getBoundingClientRect(); onProgress(Math.min(1, Math.max(0, -r.top / (r.height - innerHeight)))); }, { passive: true });

// Callout labels pinned to 3D anchors.
const labels = $$('.label').map(el => ({ el, anchor: el.dataset.anchor, show: el.dataset.show.split(' ') }));
function placeLabels() {
  if (!stage || !html.classList.contains('loaded')) return;
  const ab = activeBeat(), w = canvas.clientWidth;
  for (const l of labels) {
    const pos = stage.project(l.anchor), on = !!pos && l.show.includes(ab);
    l.el.classList.toggle('on', on);
    if (pos && on) { l.el.style.transform = `translate3d(${pos.x.toFixed(1)}px,${pos.y.toFixed(1)}px,0)`; l.el.classList.toggle('flip', isAr() ? pos.x > w * .3 : pos.x > w * .8); }
  }
}
gsap ? gsap.ticker.add(placeLabels) : (function loop() { placeLabels(); requestAnimationFrame(loop); })();

if (finePointer) addEventListener('pointermove', e => stage?.setPointer(e.clientX / innerWidth * 2 - 1, e.clientY / innerHeight * 2 - 1), { passive: true });
new IntersectionObserver(([e]) => { if (stage) e.isIntersecting && !document.hidden ? stage.resume() : stage.pause(); }).observe(stageEl);
document.addEventListener('visibilitychange', () => { if (!stage) return; const r = stageEl.getBoundingClientRect(); document.hidden || r.bottom < 0 ? stage.pause() : stage.resume(); });

$('[data-trust]').innerHTML = TRUST.slice(0, 3).map(x => `<li>${ICON.check}<span>${t(x.key, x.en)}</span></li>`).join('');

// Magnetic primary buttons.
if (finePointer && !reduceMotion) $$('.magnetic').forEach(b => {
  b.addEventListener('pointermove', e => { const r = b.getBoundingClientRect(); b.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * .18}px, ${(e.clientY - r.top - r.height / 2) * .28}px)`; });
  b.addEventListener('pointerleave', () => (b.style.transform = ''));
});

// ── Series ("Choose your deity") ────────────────────────────────────────────
const PAN = ['anubis', 'osiris', 'amun', 'bastet'];
const pan = $('.pantheon'), tabs = $('[data-pan-tabs]'), info = $('[data-pan-info]'), panMedia = $('[data-pan-media]');
const heroOf = k => { const items = seriesProducts(k); return items.find(p => p.tags.includes('best')) || items[items.length - 1]; };
tabs.innerHTML = PAN.map((k, i) => `<button role="tab" id="tab-${k}" aria-selected="${i === 0}" tabindex="${i === 0 ? 0 : -1}" data-k="${k}" style="--ca:${ACCENT_HEX[SERIES[k].accent]}">
  <span class="pt-glyph">${glyph(SERIES[k].glyph, { size: 30 })}</span><span class="pt-name">${esc(L(SERIES[k], 'name'))}</span></button>`).join('');
let cur = null;
function showSeries(k, instant = false) {
  const s = SERIES[k], items = seriesProducts(k), hero = heroOf(k), from = fromPrice(k);
  pan.style.setProperty('--sa', ACCENT_HEX[s.accent]);
  $$('button', tabs).forEach(b => { const on = b.dataset.k === k; b.setAttribute('aria-selected', on); b.tabIndex = on ? 0 : -1; });
  const body = `<p class="eyebrow">${esc(L(s, 'epithet'))}</p>
    <h3 class="pan-name">${esc(L(s, 'name'))}</h3>
    <p class="lead">${esc(L(s, 'desc'))}</p>
    <ul class="pan-hl">${(isAr() ? s.highlightsAr : s.highlights).map((h, i) => `<li style="--i:${i}">${ICON.check}<span>${esc(h)}</span></li>`).join('')}</ul>
    <div class="pan-models">${items.map(p => `<a href="product.html?id=${p.id}" class="pan-model"><span>${esc(p.name)}</span><small>${esc(p.short)}</small><b data-price="${p.price}">${money(p.price)}</b></a>`).join('')}</div>
    <div class="pan-price"><span class="muted">${t('pan.from', 'From')}</span><strong data-price="${from}">${money(from)}</strong><small data-tax-note>${taxNote()}</small></div>
    ${market().tabby ? `<p class="tabby">${t('pan.tabby', 'or 4 interest-free payments of {x} with Tabby', { x: `<span data-quarter="${from}">${money(from / 4)}</span>` })}</p>` : ''}
    <div class="pan-ctas"><a class="btn btn-gold" href="configure.html?preset=${hero.id}">${t('cta.customize', 'Customise')} ${ICON.arrow}</a><a class="btn btn-ghost" href="shop.html?series=${k}">${t('cta.viewSeries', 'View the series')}</a></div>`;
  const swap = () => { info.innerHTML = body; info.classList.remove('out'); void info.offsetWidth; info.classList.add('in'); };
  if (instant || reduceMotion) swap(); else { info.classList.remove('in'); info.classList.add('out'); setTimeout(swap, 260); }
  // Shape-morph the render in: a circle grows from the selected glyph.
  const layer = document.createElement('div'); layer.className = 'pan-layer';
  layer.innerHTML = hero.video ? filmHTML(hero) : mediaHTML(hero.media, { size: 960, alt: hero.name });
  const tb = $(`[data-k="${k}"] .pt-glyph`, tabs).getBoundingClientRect(), mb = panMedia.getBoundingClientRect();
  layer.style.setProperty('--ox', `${tb.left + tb.width / 2 - mb.left}px`); layer.style.setProperty('--oy', `${tb.top + tb.height / 2 - mb.top}px`);
  panMedia.append(layer); hydrateMedia(layer);
  requestAnimationFrame(() => requestAnimationFrame(() => layer.classList.add('in')));
  $$('.pan-layer', panMedia).slice(0, -1).forEach(old => setTimeout(() => old.remove(), 900));
  cur = k;
}
tabs.addEventListener('click', e => { const b = e.target.closest('[data-k]'); b && b.dataset.k !== cur && showSeries(b.dataset.k); });
tabs.addEventListener('keydown', e => {
  const i = PAN.indexOf(cur), d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!d) return;
  const n = PAN[(i + (isAr() ? -d : d) + PAN.length) % PAN.length]; showSeries(n); $(`[data-k="${n}"]`, tabs).focus();
});
showSeries('anubis', true);
document.addEventListener('market:change', () => showSeries(cur, true));
// Warm the render cache for the other series so switching is instant.
setTimeout(() => import('./studio.js').then(s => PAN.filter(k => !heroOf(k).video).forEach(k => s.shot(heroOf(k).media, 960))), 2500);

// ── Category bento ──────────────────────────────────────────────────────────
const BENTO = [['gaming-pcs', 'xl'], ['luxury-phones', 'tall'], ['workstations', ''], ['graphics-cards', ''], ['monitors', 'wide'], ['laptops', ''], ['processors', ''], ['input-audio', 'wide'], ['servers', 'wide']];
$('[data-bento]').innerHTML = BENTO.map(([id, size]) => {
  const c = CATEGORIES.find(x => x.id === id);
  return `<a class="tile tile-${size || 'one'} tilt" href="shop.html?cat=${id}" style="--ca:${ACCENT_HEX[c.media.accent] || ACCENT_HEX.gold}">
    <div class="tile-media">${mediaHTML(c.media, { size: size === 'xl' ? 900 : 560, alt: L(c) })}</div>
    <div class="tile-text"><h3>${esc(L(c))}</h3><span>${t('cat.count', '{n} products', { n: catCount(id) })}</span></div>
    <span class="tile-arrow">${ICON.arrow}</span></a>`;
}).join('');
$('[data-all-link]').innerHTML = `${t('cats.all', 'Browse all {n} SKUs', { n: skuCount() })} ${ICON.arrow}`;

// ── Featured tabs ───────────────────────────────────────────────────────────
const featGrid = $('[data-feat-grid]');
function showFeat(tag) {
  const list = byTag(tag).sort((a, b) => (b.series ? 1 : 0) - (a.series ? 1 : 0)).slice(0, 8);
  featGrid.classList.add('swap');
  setTimeout(() => { featGrid.innerHTML = list.map(p => productCard(p)).join(''); hydrateMedia(featGrid); featGrid.classList.remove('swap'); }, featGrid.innerHTML ? 220 : 0);
  $$('[data-tab]').forEach(b => b.setAttribute('aria-selected', b.dataset.tab === tag));
}
$('[data-feat-tabs]').addEventListener('click', e => { const b = e.target.closest('[data-tab]'); b && showFeat(b.dataset.tab); });
showFeat('new');

mountFinder();
mountNews();

// ── GPU servers banner (original 3D render of our 4U server) ──
{ const m = $('[data-srv-media]'); if (m) { m.innerHTML = mediaHTML({ kind: 'server', u: 4 }, { size: 900, alt: 'GPU server' }); hydrateMedia(m); } }

// ── Luxury phones (partner atelier) ─────────────────────────────────────────
$('[data-lux]').innerHTML = PRODUCTS.filter(p => p.cat === 'luxury-phones').map(p => `<a class="lux-card tilt" href="product.html?id=${p.id}">
  <div class="lux-media">${mediaHTML(p.media, { alt: p.name })}</div>
  <span class="lux-col">${esc(p.collection)}</span><h3>${esc(p.edition)}</h3><small>${esc(p.device)}</small>
  <div class="lux-foot"><b data-price="${p.price}">${money(p.price)}</b>${p.limited ? `<em>${t('lux.of', '1 of {n}', { n: p.limited })}</em>` : ''}</div></a>`).join('');

// ── Configurator teaser ─────────────────────────────────────────────────────
const tb = { cpu: 'r7-9800x3d', mobo: 'x870e-strix', ram: 'ddr5-32-6000', gpu: 'rtx5070ti', storage: '990pro-2tb', cooling: 'aio-360b', psu: 'psu-1000p', case: 'obelisk-obsidian', os: 'win11-home' };
const TOPTS = [['gpu', t('ct.gpu', 'Graphics'), ['rtx5070ti', 'rtx5080', 'rtx5090']], ['cpu', t('ct.cpu', 'Processor'), ['r7-9800x3d', 'r9-9950x3d', 'cu9-285k']], ['ram', t('ct.ram', 'Memory'), ['ddr5-32-6000', 'ddr5-64-6000', 'ddr5-96-6400']]];
// catalogue CPU names are long ("AMD Ryzen 7 9800X3D Desktop Processor, 8 Cores / 16 Threads…") — chips show "Ryzen 7 9800X3D"
const short = (k, p) => k === 'gpu' ? p.chip : k === 'ram' ? `${p.capacity} GB`
  : p.name.split(',')[0].replace(/ Desktop Processor| Processor/, '').replace(/^(AMD|Intel) /, '').replace('Core Ultra', 'Ultra');
$('[data-cfgt]').innerHTML = TOPTS.map(([k, label, ids]) => `<div class="opt-row"><span class="opt-label">${label}</span><div class="chips">${ids.map(id => `<button class="chip${tb[k] === id ? ' on' : ''}" data-k="${k}" data-id="${id}">${esc(short(k, part(k, id)))}</button>`).join('')}</div></div>`).join('');
function teaser() {
  const cpu = part('cpu', tb.cpu);
  tb.mobo = cpu.socket === 'LGA1851' ? 'z890-tomahawk' : 'x870e-strix';
  const est = cpu.power + part('gpu', tb.gpu).power + 75, rec = Math.ceil(est * 1.3 / 50) * 50;
  tb.psu = PARTS.psu.filter(p => p.form === 'ATX' && p.watt >= rec).sort((a, b) => a.watt - b.watt)[0].id;
  const lines = Object.keys(tb).map(k => [k, part(k, tb[k])]);
  const total = lines.reduce((s, [, p]) => s + p.price, 0) + ASSEMBLY_FEE;
  const box = $('[data-cfgt-receipt]');
  if (!box.dataset.ready) {
    box.dataset.ready = 1;
    box.innerHTML = `<div class="rc-head"><span class="eyebrow">${t('ct.your', 'Your build')}</span>${glyph('ankh', { size: 22 })}</div><ul class="rc-lines" data-lines></ul>
      <div class="rc-power"><span>${t('ct.power', 'Estimated load')}</span><b data-watt></b><i><em data-meter></em></i></div>
      <div class="rc-total"><span>${t('ct.total', 'Total')}</span><strong data-total></strong></div><p class="muted small" data-tax-note></p>`;
  }
  $('[data-lines]', box).innerHTML = lines.map(([k, p]) => `<li class="${TOPTS.some(o => o[0] === k) || k === 'psu' || k === 'mobo' ? 'hot' : ''}"><span>${esc(p.brand === 'house' ? BRAND.name : p.brand)} ${esc(p.name)}</span><b data-price="${p.price}">${money(p.price)}</b></li>`).join('')
    + `<li><span>${t('ct.assembly', 'Assembly, cable work & burn-in test')}</span><b data-price="${ASSEMBLY_FEE}">${money(ASSEMBLY_FEE)}</b></li>`;
  $('[data-watt]', box).textContent = `${est} W → ${part('psu', tb.psu).watt} W PSU`;
  $('[data-meter]', box).style.setProperty('--p', est / part('psu', tb.psu).watt);
  const tot = $('[data-total]', box); tot.dataset.price = total; animateNumber(tot, total, v => money(v));
  refreshPrices(box);
}
$('[data-cfgt]').addEventListener('click', e => {
  const b = e.target.closest('.chip'); if (!b) return;
  tb[b.dataset.k] = b.dataset.id; $$(`.chip[data-k="${b.dataset.k}"]`).forEach(c => c.classList.toggle('on', c === b)); teaser();
});
teaser();
document.addEventListener('market:change', () => { const tot = $('[data-total]'); delete tot.dataset.val; teaser(); });

// ── Atelier (pinned horizontal gallery on desktop) ──────────────────────────
const LOOKS = [
  { n: 'Nile at Night', ar: 'النيل ليلاً', finish: 'obsidian', accent: 'lapis', glyph: 'eye', d: 'Obsidian chassis, lapis light and the Eye on the pump.', dar: 'هيكل أسود، ضوء لازوردي، والعين على المضخة.' },
  { n: 'Desert Gold', ar: 'ذهب الصحراء', finish: 'sand', accent: 'gold', glyph: 'ankh', d: 'Brushed sand-gold frame with warm amber light.', dar: 'إطار ذهبي رملي مصقول مع ضوء كهرماني دافئ.' },
  { n: 'Alabaster Temple', ar: 'معبد المرمر', finish: 'alabaster', accent: 'ivory', glyph: 'djed', d: 'White stone finish, ivory light, the Djed of stability.', dar: 'لمسة حجرية بيضاء، ضوء عاجي، وعمود جد للثبات.' },
  { n: 'Emerald Field', ar: 'حقل الزمرد', finish: 'obsidian', accent: 'emerald', glyph: 'djed', d: 'The green of Osiris over a black-metal core.', dar: 'أخضر أوزوريس فوق قلب من المعدن الأسود.' },
  { n: 'Crimson Dynasty', ar: 'السلالة القرمزية', finish: 'obsidian', accent: 'crimson', glyph: 'was', d: 'Maroon-red light and a gold Was sceptre.', dar: 'ضوء أحمر قرمزي وصولجان واس ذهبي.' },
  { n: 'Moon of Thoth', ar: 'قمر تحوت', finish: 'alabaster', accent: 'lapis', glyph: 'moon', d: 'Cool lapis on white — made for the studio.', dar: 'لازوردي بارد على الأبيض — صُنع للاستوديو.' },
];
const track = $('[data-atelier]');
track.innerHTML = LOOKS.map((x, i) => `<article class="look tilt" style="--ca:${ACCENT_HEX[x.accent]}">
  <div class="look-media">${mediaHTML({ kind: 'pc', finish: x.finish, accent: x.accent, glyph: x.glyph, angle: i % 2 ? 'front' : '34' }, { size: 900, alt: x.n })}</div>
  <div class="look-text"><span class="look-num">${String(i + 1).padStart(2, '0')}</span><h3>${esc(isAr() ? x.ar : x.n)}</h3><p>${esc(isAr() ? x.dar : x.d)}</p>
  <a class="link-arrow" href="configure.html?finish=${x.finish}&accent=${x.accent}&glyph=${x.glyph}">${t('at.build', 'Build this look')} ${ICON.arrow}</a></div></article>`).join('');
hydrateMedia(track);

if (gsap && ScrollTrigger && !reduceMotion) {
  const mm = gsap.matchMedia();
  mm.add('(min-width: 900px)', () => {
    const dist = () => Math.max(0, track.scrollWidth - innerWidth);
    gsap.to(track, { x: () => (isAr() ? 1 : -1) * dist(), ease: 'none',
      scrollTrigger: { trigger: '#atelier', start: 'top top', end: () => '+=' + dist(), pin: true, scrub: 1, invalidateOnRefresh: true, anticipatePin: 1 } });
  });
  gsap.fromTo('[data-steps-line]', { scaleX: 0 }, { scaleX: 1, ease: 'none', scrollTrigger: { trigger: '#process', start: 'top 70%', end: 'bottom 60%', scrub: true } });
  gsap.timeline({ scrollTrigger: { trigger: '#phones', start: 'top bottom', end: 'bottom top', scrub: true } })
    .fromTo('.phones-stage .p1', { xPercent: 20, rotate: -2, yPercent: 12 }, { xPercent: -62, rotate: -14, yPercent: -4, ease: 'none' }, 0)
    .fromTo('.phones-stage .p3', { xPercent: -20, rotate: 2, yPercent: 12 }, { xPercent: 62, rotate: 14, yPercent: -4, ease: 'none' }, 0)
    .fromTo('.phones-stage .p2', { yPercent: 16, scale: .94 }, { yPercent: -8, scale: 1.04, ease: 'none' }, 0);
  addEventListener('load', () => ScrollTrigger.refresh());
  document.fonts?.ready.then(() => ScrollTrigger.refresh());
  setTimeout(() => ScrollTrigger.refresh(), 1200); // after async sections (featured grid) settle
}

// ── Services ────────────────────────────────────────────────────────────────
const SVC = [
  ['eye', t('sv.1t', 'Upgrades'), t('sv.1p', 'Next-generation GPUs and CPUs fitted, tuned and benchmarked.')],
  ['djed', t('sv.2t', 'Maintenance'), t('sv.2p', 'Deep clean, fresh thermal paste and a full diagnostic.')],
  ['feather', t('sv.3t', 'Customisation'), t('sv.3p', 'Vinyl wraps, custom paint and engraved glyph plates.')],
  ['was', t('sv.4t', 'Trade-in'), t('sv.4p', 'Bring your old PC and put its value towards the next one.')],
];
$('[data-services]').innerHTML = SVC.map(([g, h, p]) => `<article class="svc tilt"><span class="svc-glyph">${glyph(g, { size: 34 })}</span><h3>${h}</h3><p>${p}</p></article>`).join('');

// ── Markets ─────────────────────────────────────────────────────────────────
$('[data-mk-row]').innerHTML = Object.entries(MARKETS).filter(([, m]) => !m.restricted).map(([code, m]) => `<button class="mk-card" data-market="${code}">
  <b>${code}</b><span>${esc(L(m, 'name'))}</span><em>${m.cur} · ${m.incl ? (m.vat ? `${Math.round(m.vat * 100)}% ${m.tax}` : t('mk.novat', 'no VAT')) : t('mk.excl', 'tax at checkout')}</em><small>${m.eta} ${t('mk.days', 'working days')}</small></button>`).join('');

// ── FAQ ─────────────────────────────────────────────────────────────────────
const FAQ = [
  ['Which countries do you deliver to?', 'إلى أي الدول توصلون؟', 'All of the GCC — the UAE, Saudi Arabia, Kuwait, Qatar, Bahrain and Oman — plus Egypt, the United Kingdom, the United States, Canada, Australia and the rest of the world. Choose your market and every price, tax line and delivery estimate updates.', 'كل دول الخليج — الإمارات والسعودية والكويت وقطر والبحرين وعُمان — إضافةً إلى مصر والمملكة المتحدة والولايات المتحدة وكندا وأستراليا وباقي دول العالم. اختر سوقك وستتحدّث جميع الأسعار والضرائب ومواعيد التوصيل.'],
  ['How can I pay?', 'كيف يمكنني الدفع؟', 'By credit or debit card, bank transfer, crypto, Apple Pay or Google Pay. Card and wallet payments are confirmed by your bank or device; bank transfers and crypto payments are confirmed before your build starts.', 'بالبطاقة الائتمانية أو بطاقة الخصم، أو بالتحويل البنكي، أو بالعملات الرقمية، أو عبر Apple Pay أو Google Pay. تُؤكَّد مدفوعات البطاقات والمحافظ من بنكك أو جهازك، أما التحويل البنكي والعملات الرقمية فتُؤكَّد قبل بدء تجميع جهازك.'],
  ['How long does delivery take?', 'كم يستغرق التوصيل؟', 'Every order is delivered in 5–7 working days, door to door, tracked and insured — built, burn-in tested and shipped inside that window. Outside the GCC, customs clearance can occasionally add a day or two.', 'يصلك كل طلب خلال 5–7 أيام عمل، من الباب إلى الباب، مع التتبّع والتأمين — يُجمَّع ويُختبر ويُشحن ضمن هذه المدة. خارج دول الخليج قد يضيف التخليص الجمركي يوماً أو يومين أحياناً.'],
  ['What warranty do I get?', 'ما الضمان الذي أحصل عليه؟', 'Everything we sell comes with a 1-year warranty from us, handled by our Dubai service centre. On any electronic product over AED 500 you can add our extended warranty when you order: 2 years for 6% of the price, or 3 years for 12%. Gaming chairs and PC cases are not included in the extension.', 'كل ما نبيعه يأتي بضمان لمدة سنة منّا، عبر مركز الخدمة في دبي. ويمكنك إضافة ضماننا الممدَّد عند الطلب على أي منتج إلكتروني يزيد سعره على 500 درهم: سنتان مقابل 6% من السعر، أو 3 سنوات مقابل 12%. كراسي الألعاب وهياكل الأجهزة غير مشمولة بالتمديد.'],
  ['Are prices shown with VAT?', 'هل الأسعار شاملة ضريبة القيمة المضافة؟', 'Where your market expects it — for example 5% in the UAE, 15% in Saudi Arabia and 20% in the UK. In the US and Canada, sales tax is calculated at checkout.', 'حسب ما يتوقعه سوقك — مثلاً 5% في الإمارات و15% في السعودية و20% في المملكة المتحدة. في الولايات المتحدة وكندا تُحسب ضريبة المبيعات عند الدفع.'],
  ['Can I upgrade later?', 'هل يمكنني الترقية لاحقاً؟', 'Any time. The upgrade centre fits next-generation parts, re-tunes the system and offers trade-in credit for what comes out.', 'في أي وقت. يركّب مركز الترقية قطع الجيل التالي ويعيد ضبط الجهاز ويقدّم رصيد استبدال للقطع القديمة.'],
];
$('[data-faq]').innerHTML = FAQ.map(([q, qa, a, aa], i) => `<div class="acc">
  <button class="acc-btn" data-acc aria-expanded="${i === 0}" aria-controls="faq-${i}"><span>${esc(isAr() ? qa : q)}</span><i class="acc-plus"></i></button>
  <div class="acc-panel" id="faq-${i}"><div><p>${esc(isAr() ? aa : a)}</p></div></div></div>`).join('');

hydrateMedia(); refreshPrices();
