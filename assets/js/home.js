import { initPage, filmHTML, $, $$, t, tr, Llist, isAr, L, esc, money, taxNote, refreshPrices, mediaHTML, hydrateMedia, productCard, reduceMotion, finePointer, glyph, animateNumber, market, ICON } from './ui.js?v=16aa320078';
import { stageHTML, mountStage } from './photostage.js?v=16aa320078';
import { kaSVG } from './ka.js?v=16aa320078';
import { SERIES, CATEGORIES, PRODUCTS, byTag, byId, seriesProducts, fromPrice, catCount, skuCount, lookPhoto } from './catalog.js?v=16aa320078';
import { MARKETS, TRUST, ASSEMBLY_FEE, BRAND, HERO_BANNERS, REELS } from './config.js?v=16aa320078';
import { numLocale, getLang } from './i18n.js?v=16aa320078';
import { mountFinder } from './finder.js?v=16aa320078';
import { mountNews } from './news.js?v=16aa320078';
import { PARTS, part, buildTo3D } from './parts.js?v=16aa320078';
import { ACCENT_HEX } from './art.js?v=16aa320078';

initPage();
const html = document.documentElement;
const { gsap, ScrollTrigger } = window;
$$('[data-brand]').forEach(el => (el.textContent = BRAND.name));

// ── Hero banner: four hbSlides (config.js → HERO_BANNERS) ────────────────────────────────────────────────────────
// Slide 1 is a live graphics card (gpu3d.js): it leans toward the pointer, turns when dragged, and spins its fans up
// while it is hbHeld. Slides 2–4 are banner slots: a picture from media/banners when one is set, else a product render.
// The hbSlides advance on their own every few seconds, and stop while the pointer is on the banner or it is in use.
const pre = $('#preloader'), count = $('[data-pl-count]');
let shown = 0, target = 24;
const tick = () => { shown += (target - shown) * .07; count.textContent = Math.round(shown); if (!pre.classList.contains('done')) requestAnimationFrame(tick); };
requestAnimationFrame(tick); setTimeout(() => (target = Math.max(target, 68)), 400);

const hb = $('[data-hero]'), SLIDE_MS = 7000;
// a slide edited in the back office may carry its own text per language ([key, English, {ar, fr, es}])
const hbFill = (s, x) => { const n = catCount(s.count).toLocaleString(numLocale()), own = x[2]?.[getLang()];
  return own ? own.replace(/\{n\}/g, n) : t(x[0] ?? x[1], x[1], { n }); };
const SWATCHES = [['ivory', '#EDE5D3'], ['emerald', '#2FA36F'], ['lapis', '#5B7BD0'], ['crimson', '#C43A4A']];
// The set every banner model stands in (owner, 2026-11-28: "super premium banners like HYPERPC, and I can colour them
// in 3D"): a dark textured wall washed in the chosen light colour, a top spotlight and a plinth — all CSS, all original.
const SET = '<i class="hb-wall" aria-hidden="true"></i><i class="hb-beam" aria-hidden="true"></i><i class="hb-plinth" aria-hidden="true"></i>';
const FIN = [['obsidian', '#1b1c20'], ['alabaster', '#ecebe7']];
const swatchRow = (s, sel) => `<span class="hb-sw" role="group" aria-label="${t('hb.light', 'Light colour')}">${SWATCHES.map(([k, hex]) => `<button type="button" data-hb-light="${k}" data-hb-for="${s.key}" style="--c:${hex}" aria-label="${k}" aria-pressed="${k === sel}"></button>`).join('')}</span>`;
function slideVisual(s, i) {
  if (s.stage) return `${SET}<canvas class="hb-3d" data-hb-3d="${s.key}" tabindex="0" aria-label="${esc(byId(s.product)?.name || '')} — ${t('hb.drag3d', 'drag to turn')}"></canvas>
    <div class="hb-hud"><span class="hb-hint">${t('hb.hint3d', 'Drag to turn · pick a light and a finish')}</span>${swatchRow(s, s.stage.accent)}
      <span class="hb-sw hb-fin" role="group" aria-label="${t('hb.finish', 'Finish')}">${FIN.map(([k, hex]) => `<button type="button" data-hb-fin="${k}" data-hb-for="${s.key}" style="--c:${hex}" aria-label="${k === 'obsidian' ? t('pdp.black', 'Black') : t('pdp.white', 'White')}" aria-pressed="${k === s.stage.finish}"></button>`).join('')}</span></div>`;
  if (s.live === 'gpu') return `${SET}<canvas id="gpu-canvas" tabindex="0" aria-label="${t('hb.gpu.aria', 'Graphics card in 3D. Drag to turn it; press and hold to spin the fans up.')}"></canvas>
    <div class="hb-hud"><span class="hb-rpm"><b data-rpm>900</b> RPM</span><span class="hb-hint">${t('hb.hint', 'Hold to spin up · drag to turn')}</span>
      <span class="hb-sw" role="group" aria-label="${t('hb.light', 'Light colour')}">${SWATCHES.map(([k, hex], j) => `<button type="button" data-hb-light="${k}" style="--c:${hex}" aria-label="${k}" aria-pressed="${j === 0}"></button>`).join('')}</span></div>`;
  if (s.image) return `<img class="hb-img" src="${esc(s.image)}" alt="" ${i ? 'loading="lazy"' : ''} decoding="async">`;
  const media = s.media || byId(s.product)?.media;
  return media ? mediaHTML(media, { size: 900, alt: '' }) : '';
}
const hbTag = i => (i ? 'h2' : 'h1'), hbOff = i => (i ? ' tabindex="-1"' : '');
hb.innerHTML = `<div class="hb-track">${HERO_BANNERS.map((s, i) => `<article class="hb-slide hb-${s.key}${i ? '' : ' on'}" role="group" aria-roledescription="slide" aria-label="${i + 1} / ${HERO_BANNERS.length}" aria-hidden="${!!i}" data-slide="${i}">
    <div class="hb-copy"><p class="eyebrow">${hbFill(s, s.eyebrow)}</p>
      <${hbTag(i)} class="h-1 ink hb-title">${hbFill(s, s.title)}</${hbTag(i)}>
      <p class="lead">${hbFill(s, s.text)}</p>
      <div class="hero-ctas hb-ctas"><a class="btn btn-gold magnetic" href="${esc(s.href)}"${hbOff(i)}><span>${hbFill(s, s.cta)}</span>${ICON.arrow}</a>
        <a class="btn btn-ghost" href="configure.html"${hbOff(i)}>${t('cta.configure', 'Configure your PC')}</a></div></div>
    <div class="hb-visual${s.live ? ' hb-live' : ''}">${slideVisual(s, i)}</div></article>`).join('')}</div>
  <button type="button" class="hb-arrow hb-prev" data-hb-step="-1" aria-label="${t('hb.prev', 'Previous slide')}"><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg></button>
  <button type="button" class="hb-arrow hb-next" data-hb-step="1" aria-label="${t('hb.next', 'Next slide')}"><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg></button>
  <div class="hb-tabs hb-dots" role="tablist" aria-label="${t('hb.tabs', 'Featured')}">${HERO_BANNERS.map((s, i) => `<button type="button" role="tab" aria-selected="${!i}" data-hb-tab="${i}" aria-label="${i + 1} / ${HERO_BANNERS.length}: ${esc(hbFill(s, s.tab).replace(/<[^>]+>/g, ''))}"><i><b></b></i></button>`).join('')}</div>`;
hydrateMedia(hb);

const hbSlides = $$('.hb-slide', hb), hbTabs = $$('[data-hb-tab]', hb);
let hbCur = 0, hbHeld = false, hbHover = false, hbStart = performance.now(), gpu = null, heroInView = true;
const hbProgress = () => +hbTabs[hbCur].style.getPropertyValue('--p') || 0;
const STAGES = new Map();   // slide key → Promise of its live 3D stage (pc3d.js, transparent over the CSS set)
function hbStage(i) {
  const s = HERO_BANNERS[i]; if (!s?.stage) return null;
  if (!STAGES.has(s.key)) {
    const cv = $(`[data-hb-3d="${s.key}"]`, hb), p = byId(s.product), build = p?.build || p?.family?.default?.build;
    STAGES.set(s.key, !cv || !build ? Promise.resolve(null) : import('./pc3d.js?v=16aa320078').then(m => m.createStage(cv, {
      mode: 'config', transparent: true, bloom: false, accent: s.stage.accent, glyph: SERIES[p.series]?.glyph || 'ankh',
      config: { ...buildTo3D(build), finish: s.stage.finish, accent: s.stage.accent }, yaw: -.62 }))
      .then(st => { if (s.stage.open) setTimeout(() => st.focus?.('mobo'), 900); return st; })
      .catch(err => { console.warn('banner 3D unavailable', err); const v = cv.closest('.hb-visual'); v.querySelector('.hb-hud')?.remove(); cv.outerHTML = mediaHTML(p.photo || p.media, { size: 900, alt: p.name }); hydrateMedia(v); return null; }));
  }
  return STAGES.get(s.key);
}
function hbRun(i) {   // pause every 3D stage but the shown one (and none while the banner is off screen)
  HERO_BANNERS.forEach((s, j) => STAGES.get(s.key)?.then(st => st && (j === i && heroInView && !document.hidden ? st.resume() : st.pause())));
  if (HERO_BANNERS[i]?.stage) hbStage(i)?.then(st => st && heroInView && hbCur === i && st.resume());
}
function hbGo(i) {
  i = (i + hbSlides.length) % hbSlides.length; if (i === hbCur) return;
  hbSlides.forEach((el, j) => { const on = j === i; el.classList.toggle('on', on); el.setAttribute('aria-hidden', !on); $$('a', el).forEach(a => (a.tabIndex = on ? 0 : -1)); });
  hbTabs.forEach((b, j) => { b.setAttribute('aria-selected', j === i); b.style.setProperty('--p', 0); });
  hbCur = i; hbStart = performance.now(); hbRun(i);
  if (gpu) i === 0 && heroInView ? gpu.resume() : gpu.pause();
}
hb.addEventListener('click', e => {
  const tb = e.target.closest('[data-hb-tab]'); if (tb) return hbGo(+tb.dataset.hbTab);
  const step = e.target.closest('[data-hb-step]'); if (step) return hbGo(hbCur + +step.dataset.hbStep);
  const sw = e.target.closest('[data-hb-light]');
  if (sw) {
    const key = sw.dataset.hbFor, row = sw.parentElement;
    if (key) STAGES.get(key)?.then(st => st?.setAccent(sw.dataset.hbLight)); else gpu?.setAccent(sw.dataset.hbLight);
    sw.closest('.hb-visual').style.setProperty('--hc', sw.style.getPropertyValue('--c'));
    $$('[data-hb-light]', row).forEach(b => b.setAttribute('aria-pressed', b === sw));
  }
  const fin = e.target.closest('[data-hb-fin]');
  if (fin) { STAGES.get(fin.dataset.hbFor)?.then(st => st?.setConfig({ finish: fin.dataset.hbFin })); $$('[data-hb-fin]', fin.parentElement).forEach(b => b.setAttribute('aria-pressed', b === fin)); }
});
$('.hb-tabs', hb).addEventListener('keydown', e => {
  if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
  hbGo(hbCur + (e.key === 'ArrowRight' ? 1 : -1) * (isAr() ? -1 : 1)); hbTabs[hbCur].focus();
});
hb.addEventListener('pointerenter', () => (hbHover = true));
hb.addEventListener('pointerleave', () => { hbHover = false; hbStart = performance.now() - SLIDE_MS * hbProgress(); });
// swipe on touch screens (not on the live card, which turns when dragged)
let hbSx = null;
hb.addEventListener('touchstart', e => { hbSx = e.target.closest('#gpu-canvas') ? null : e.touches[0].clientX; }, { passive: true });
hb.addEventListener('touchend', e => {
  if (hbSx == null) return; const dx = e.changedTouches[0].clientX - hbSx;
  if (Math.abs(dx) > 50) hbGo(hbCur + (dx < 0 ? 1 : -1) * (isAr() ? -1 : 1)); hbSx = null;
});
(function auto(now) {
  requestAnimationFrame(auto);
  if (reduceMotion || hbHover || hbHeld || document.hidden || !heroInView) { hbStart = now - SLIDE_MS * hbProgress(); return; }
  const p = Math.min(1, (now - hbStart) / SLIDE_MS); hbTabs[hbCur].style.setProperty('--p', p.toFixed(4));
  if (p >= 1) hbGo(hbCur + 1);
})(performance.now());

const canvas = $('#gpu-canvas'), hbRpm = $('[data-rpm]', hb);
const hbOnBoost = on => { hbHeld = on; canvas.closest('.hb-visual').classList.toggle('boost', on); };
const hbOnRpm = v => { if (hbRpm.textContent !== String(v)) hbRpm.textContent = v; };
const gpuReady = canvas ? import('./gpu3d.js?v=16aa320078')
  .then(m => m.createGPUStage(canvas, { accent: 'ivory', reduceMotion, onBoost: hbOnBoost, onRpm: hbOnRpm }))
  .then(s => { gpu = s; target = 92; if (hbCur === 0 && heroInView) s.resume(); return s; })
  .catch(err => {   // no WebGL: a real graphics-card photo stands in for the live one
    console.error(err); html.classList.add('no-webgl');
    const p = PRODUCTS.find(x => x.cat === 'graphics-cards' && x.media?.kind === 'img' && !x.media.placeholder && !x.colors);
    canvas.closest('.hb-visual').innerHTML = p ? mediaHTML(p.media, { size: 900, alt: p.name }) : '';
  }) : Promise.resolve();
new IntersectionObserver(([e]) => { heroInView = e.isIntersecting; if (gpu) heroInView && hbCur === 0 && !document.hidden ? gpu.resume() : gpu.pause(); hbRun(hbCur); }).observe(hb);
// warm the next banner's 3D set once the page has settled, so the first switch is instant
setTimeout(() => hbStage(1)?.then(st => st && hbCur !== 1 && st.pause()), 6000);
document.addEventListener('visibilitychange', () => { if (gpu) !document.hidden && heroInView && hbCur === 0 ? gpu.resume() : gpu.pause(); });
Promise.race([gpuReady, new Promise(r => setTimeout(r, 4000))]).then(() => { target = 100; setTimeout(reveal, reduceMotion ? 0 : 380); });
function reveal() { count.textContent = '100'; pre.classList.add('done'); html.classList.add('loaded'); setTimeout(() => pre.remove(), 1500); }

$('[data-trust]').innerHTML = TRUST.slice(0, 3).map(x => `<li>${ICON.check}<span>${t(x.key, x.en)}</span></li>`).join('');

// Magnetic primary buttons.
if (finePointer && !reduceMotion) $$('.magnetic').forEach(b => {
  b.addEventListener('pointermove', e => { const r = b.getBoundingClientRect(); b.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * .18}px, ${(e.clientY - r.top - r.height / 2) * .28}px)`; });
  b.addEventListener('pointerleave', () => (b.style.transform = ''));
});

// ── Series ("Choose your deity") ────────────────────────────────────────────
const PAN = ['anubis', 'osiris', 'amun', 'bastet'];
const pan = $('.pantheon'), tabs = $('[data-pan-tabs]'), info = $('[data-pan-info]'), panMedia = $('[data-pan-media]');
// the model each series is shown with: the one whose maker photo shows a complete, lit build (owner, 2026-11-28:
// "premium photos … like real builds"), else the best seller, else the flagship
const SHOWCASE = { anubis: 'anubis-2', osiris: 'osiris-3', amun: 'amun-2', bastet: 'bastet-1' };
const heroOf = k => { const items = seriesProducts(k); return items.find(p => p.id === SHOWCASE[k] && p.photo) || items.find(p => p.tags.includes('best')) || items[items.length - 1]; };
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
    <ul class="pan-hl">${Llist(s.highlights, s.highlightsAr).map((h, i) => `<li style="--i:${i}">${ICON.check}<span>${esc(h)}</span></li>`).join('')}</ul>
    <div class="pan-models">${items.map(p => `<a href="product.html?id=${p.id}" class="pan-model"><span>${esc(p.name)}</span><small>${esc(p.short)}</small><b data-price="${p.price}">${money(p.price)}</b></a>`).join('')}</div>
    <div class="pan-price"><span class="muted">${t('pan.from', 'From')}</span><strong data-price="${from}">${money(from)}</strong><small data-tax-note>${taxNote()}</small></div>
    ${market().tabby ? `<p class="tabby">${t('pan.tabby', 'or 4 interest-free payments of {x} with Tabby', { x: `<span data-quarter="${from}">${money(from / 4)}</span>` })}</p>` : ''}
    <div class="pan-ctas"><a class="btn btn-gold" href="configure.html?preset=${hero.id}">${t('cta.customize', 'Customise')} ${ICON.arrow}</a><a class="btn btn-ghost" href="shop.html?series=${k}">${t('cta.viewSeries', 'View the series')}</a></div>`;
  const swap = () => { info.innerHTML = body; info.classList.remove('out'); void info.offsetWidth; info.classList.add('in'); };
  if (instant || reduceMotion) swap(); else { info.classList.remove('in'); info.classList.add('out'); setTimeout(swap, 260); }
  // Shape-morph the render in: a circle grows from the selected glyph.
  const layer = document.createElement('div'); layer.className = 'pan-layer';
  // the series' real case photo on the 3D stage (drag turns it through the maker's angles); 3D render only without one
  layer.innerHTML = hero.photo ? stageHTML(hero.photo, { alt: hero.name }) : hero.video ? filmHTML(hero) : mediaHTML(hero.media, { size: 960, alt: hero.name });
  const tb = $(`[data-k="${k}"] .pt-glyph`, tabs).getBoundingClientRect(), mb = panMedia.getBoundingClientRect();
  layer.style.setProperty('--ox', `${tb.left + tb.width / 2 - mb.left}px`); layer.style.setProperty('--oy', `${tb.top + tb.height / 2 - mb.top}px`);
  panMedia.append(layer); hydrateMedia(layer); mountStage(layer.querySelector('[data-ps3]'));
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
setTimeout(() => PAN.forEach(k => { const h = heroOf(k); if (h.photo) new Image().src = h.photo.angles?.[0]?.src || h.photo.src;
  else if (!h.video) import('./studio.js?v=16aa320078').then(s => s.shot(h.media, 960)); }), 2500);

// ── Film cards (owner, 2026-11-28, after porsche.com): the four series and four "Explore" films ──────────────────────
// Large dark cards: a muted, looping film fills each (our own SEKHEM films; a YouTube clip plays in YouTube's own player
// and is credited to its channel), the name on top, a tag and one line at the foot, and the whole card is the way in.
// Films load and play only while their card is on screen, and pause when it leaves.
const FILM = { anubis: 'anubis-2-black', osiris: 'osiris-3-black', amun: 'amun-2-black', bastet: 'bastet-1-white' };
const firstSentence = x => (String(x || '').match(/^.*?[.!?](?=\s|$)/) || [String(x || '')])[0].replace(/[.!?]$/, '');
const filmHTMLx = name => `<video class="xc-film" muted loop playsinline preload="none" poster="media/video/${name}.jpg" data-src="media/video/${name}-1080.mp4" aria-hidden="true"></video>`;
const ytPoster = r => `https://i.ytimg.com/vi/${r.yt}/${(r.ratio || 16 / 9) < 1 ? 'oar2' : 'maxresdefault'}.jpg`;
const ytHTML = r => `<img class="xc-poster" src="${ytPoster(r)}" alt="" loading="lazy" decoding="async" data-fallback="https://i.ytimg.com/vi/${r.yt}/hqdefault.jpg">
  <span class="xc-yt" data-yt="${esc(r.yt)}" data-start="${r.start || 0}" data-end="${r.end || 0}" data-title="${esc(r.credit || '')}" style="--r:${r.ratio || 16 / 9}"></span>`;
const deityCard = k => {
  const s = SERIES[k], from = fromPrice(k), name = L(s, 'name');
  return `<article class="xc" style="--ca:${ACCENT_HEX[s.accent]}">
    <a class="xc-link" href="shop.html?series=${k}" aria-label="${esc(name)} — ${esc(L(s, 'epithet'))}"></a>
    <div class="xc-media">${filmHTMLx(FILM[k])}</div>
    <header class="xc-top"><span class="xc-glyph">${glyph(s.glyph, { size: 26 })}</span><h3 class="xc-name">${esc(name)}</h3><p class="xc-sub">${esc(L(s, 'epithet'))}</p></header>
    <footer class="xc-foot"><div class="xc-copy"><span class="xc-tag">${t('pan.from', 'From')} <b data-price="${from}">${money(from)}</b></span><p>${esc(firstSentence(L(s, 'desc')))}</p></div>
      <span class="xc-go" aria-hidden="true">${ICON.arrow}</span></footer></article>`;
};
const reelCard = r => {
  const title = t(r.title[0], r.title[1]);
  return `<article class="xc xc-reel xc-${r.key}">
    <a class="xc-link" href="${esc(r.href)}" aria-label="${esc(title)} — ${t('xc.explore', 'Explore')}"></a>
    <div class="xc-media">${r.yt ? ytHTML(r) : filmHTMLx(r.film)}</div>
    <header class="xc-top"><h3 class="xc-name">${esc(title)}</h3></header>
    <footer class="xc-foot"><div class="xc-copy"><span class="xc-tag">${esc(t(r.tag[0], r.tag[1]))}</span><p>${esc(t(r.text[0], r.text[1]))}</p>
      ${r.yt && r.credit ? `<a class="xc-credit" href="https://www.youtube.com/watch?v=${esc(r.yt)}${r.start ? `&t=${r.start}s` : ''}" target="_blank" rel="noopener">${t('xc.video', 'Video')}: ${esc(r.credit)} · YouTube</a>` : ''}</div>
      <span class="xc-cta" aria-hidden="true">${t('xc.explore', 'Explore')} ${ICON.arrow}</span></footer></article>`;
};
const deities = $('[data-deities]');
if (deities) { deities.innerHTML = PAN.map(deityCard).join(''); refreshPrices(deities); }
const reels = $('[data-reels]');
if (reels) reels.innerHTML = `<div class="container"><header class="sec-head center"><p class="eyebrow">${t('xc.eyebrow', 'Explore')}</p>
  <h2 class="h-1 ink">${t('xc.title', 'Made by hand, made for you')}</h2></header><div class="xc-grid">${REELS.map(reelCard).join('')}</div></div>`;
$$('.xc-poster[data-fallback]').forEach(img => img.addEventListener('error', () => { if (img.src !== img.dataset.fallback) img.src = img.dataset.fallback; }, { once: true }));

// YouTube clips: the player is created when its card comes into view; a cut clip (start/end) loops on its own part
const YT = new Map();
const ytPost = (f, func, args = []) => f?.contentWindow?.postMessage(JSON.stringify({ event: 'command', func, args }), '*');
function ytMount(slot) {
  const id = slot.dataset.yt, start = +slot.dataset.start || 0, end = +slot.dataset.end || 0;
  const q = new URLSearchParams({ autoplay: 1, mute: 1, controls: 0, rel: 0, playsinline: 1, iv_load_policy: 3, disablekb: 1, enablejsapi: 1, origin: location.origin });
  if (start) q.set('start', start);
  if (end) q.set('end', end); else { q.set('loop', 1); q.set('playlist', id); }
  const f = document.createElement('iframe');
  f.className = 'xc-ytf'; f.src = `https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}?${q}`;
  f.title = `${t('xc.video', 'Video')}: ${slot.dataset.title || 'YouTube'}`; f.allow = 'autoplay; encrypted-media; picture-in-picture'; f.tabIndex = -1;
  f.addEventListener('load', () => f.contentWindow?.postMessage(JSON.stringify({ event: 'listening', id }), '*'));
  slot.append(f); YT.set(f.contentWindow, { f, slot, start, end });
  return f;
}
// The player is shown only while it plays; paused or between loops, the card shows the clip's poster underneath
addEventListener('message', e => {
  if (!/^https:\/\/www\.youtube(-nocookie)?\.com$/.test(e.origin)) return;
  const y = YT.get(e.source); if (!y) return;
  let d; try { d = typeof e.data === 'string' ? JSON.parse(e.data) : e.data; } catch { return; }
  const info = d?.info || {}, state = info.playerState;
  if (state === 1) y.slot.classList.add('on');
  else if (state === 2 || state === 0 || state === -1) y.slot.classList.remove('on');
  if (y.end && typeof info.currentTime === 'number' && info.currentTime >= y.end - .35) ytPost(y.f, 'seekTo', [y.start, true]);
  if (state === 0) { ytPost(y.f, 'seekTo', [y.start || 0, true]); ytPost(y.f, 'playVideo'); }
  if (state === 2 && y.slot.closest('.xc') === ytActive) ytPost(y.f, 'playVideo');   // paused by YouTube, still our turn
});
// our own films: every card in view plays
const filmIO = new IntersectionObserver(entries => entries.forEach(en => {
  const v = $('video.xc-film', en.target); if (!v) return;
  if (en.isIntersecting && !reduceMotion) { if (!v.src) { v.src = v.dataset.src; v.addEventListener('playing', () => v.classList.add('on'), { once: true }); } v.play().catch(() => {}); }
  else v.pause();
}), { rootMargin: '160px 0px', threshold: .12 });
$$('.xc').forEach(c => filmIO.observe(c));
// YouTube plays one embedded video at a time (a clip that starts pauses the others), so one card plays: the one under
// the pointer, else the one most in view. The others show their poster until it is their turn.
const ytCards = $$('.xc').filter(c => $('[data-yt]', c)), ytSeen = new Map();
let ytActive = null, ytHover = null;
function ytConduct() {
  if (reduceMotion) return;
  let best = ytHover, top = .2;
  if (!best) ytSeen.forEach((r, c) => { if (r > top) { top = r; best = c; } });
  if (best === ytActive) return;
  ytActive = best;
  for (const c of ytCards) {
    const slot = $('[data-yt]', c), f = $('iframe', slot);
    if (c === best) ytPost(f || ytMount(slot), 'playVideo');
    else if (f) ytPost(f, 'pauseVideo');
  }
}
const ytIO = new IntersectionObserver(entries => { entries.forEach(en => ytSeen.set(en.target, en.intersectionRatio)); ytConduct(); },
  { threshold: [0, .2, .4, .6, .8, 1] });
ytCards.forEach(c => {
  ytIO.observe(c);
  c.addEventListener('pointerenter', () => { ytHover = c; ytConduct(); });
  c.addEventListener('pointerleave', () => { if (ytHover === c) { ytHover = null; ytConduct(); } });
});

// The page fades between black and white as you scroll (owner, 2026-11-28, after porsche.com): a [data-tone] section
// turns white while it fills the screen and back to black as it leaves; its cards stay dark. The text flips colour
// once the background is past halfway, so it never sits grey on grey.
const toned = $$('[data-tone]');
if (toned.length) {
  let raf = 0;
  const ease = x => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));
  const tone = () => {
    raf = 0; const vh = innerHeight;
    for (const el of toned) {
      const r = el.getBoundingClientRect(), cover = (Math.min(r.bottom, vh) - Math.max(r.top, 0)) / vh, v = ease((cover - .28) / .5);
      el.style.setProperty('--t', v.toFixed(3)); el.classList.toggle('is-light', v > .5);
    }
  };
  addEventListener('scroll', () => { raf ||= requestAnimationFrame(tone); }, { passive: true });
  addEventListener('resize', () => { raf ||= requestAnimationFrame(tone); });
  tone();
}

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
  <div class="look-media">${mediaHTML(lookPhoto(x.n) || { kind: 'pc', finish: x.finish, accent: x.accent, glyph: x.glyph, angle: i % 2 ? 'front' : '34' }, { size: 900, alt: x.n })}</div>
  <div class="look-text"><span class="look-num">${String(i + 1).padStart(2, '0')}</span><h3>${esc(tr(x.n, x.ar))}</h3><p>${esc(tr(x.d, x.dar))}</p>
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
$('[data-mk-row]') && ($('[data-mk-row]').innerHTML = Object.entries(MARKETS).filter(([, m]) => !m.restricted).map(([code, m]) => `<button class="mk-card" data-market="${code}">
  <b>${code}</b><span>${esc(L(m, 'name'))}</span><em>${m.cur} · ${m.incl ? (m.vat ? `${Math.round(m.vat * 100)}% ${m.tax}` : t('mk.novat', 'no VAT')) : t('mk.excl', 'tax at checkout')}</em><small>${m.eta} ${t('mk.days', 'working days')}</small></button>`).join(''));

// ── FAQ ─────────────────────────────────────────────────────────────────────
const FAQ = [
  ['Which countries do you deliver to?', 'إلى أي الدول توصلون؟', 'Almost every country in the world — the full list of exceptions is on our shipping page. Choose where we deliver in the bar at the top and every price, tax line and delivery estimate updates.', 'إلى معظم دول العالم — والقائمة الكاملة للاستثناءات في صفحة الشحن. اختر بلد التوصيل من الشريط أعلى الصفحة وستتحدّث جميع الأسعار والضرائب ومواعيد التوصيل.'],
  ['How can I pay?', 'كيف يمكنني الدفع؟', 'By credit or debit card, bank transfer, crypto, Apple Pay or Google Pay. Card and wallet payments are confirmed by your bank or device; bank transfers and crypto payments are confirmed before your build starts.', 'بالبطاقة الائتمانية أو بطاقة الخصم، أو بالتحويل البنكي، أو بالعملات الرقمية، أو عبر Apple Pay أو Google Pay. تُؤكَّد مدفوعات البطاقات والمحافظ من بنكك أو جهازك، أما التحويل البنكي والعملات الرقمية فتُؤكَّد قبل بدء تجميع جهازك.'],
  ['How long does delivery take?', 'كم يستغرق التوصيل؟', 'Every order takes 3–7 working days to prepare, depending on the build: parts are checked and packed, and PCs are assembled and burn-in tested. In the UAE it reaches you within that time; across the GCC add 2–4 days and anywhere else 2–6 days by express, tracked and insured.', 'يستغرق تجهيز كل طلب 3–7 أيام عمل حسب التجميعة: نفحص القطع ونغلّفها، ونجمّع الأجهزة ونختبرها تحت الضغط. داخل الإمارات يصلك خلال هذه المدة، وفي دول الخليج أضف 2–4 أيام، وفي باقي العالم 2–6 أيام بالشحن السريع، مع التتبّع والتأمين.'],
  ['What warranty do I get?', 'ما الضمان الذي أحصل عليه؟', 'Everything we sell comes with a 1-year warranty from us, handled by our own service team, wherever you are. On any electronic product over AED 500 you can extend it to 2 or 3 years when you order. Gaming chairs and PC cases are not included in the extension.', 'كل ما نبيعه يأتي بضمان لمدة سنة منّا، عبر مركز الخدمة في دبي. ويمكنك تمديده إلى سنتين أو 3 سنوات عند الطلب على أي منتج إلكتروني يزيد سعره على 500 درهم. كراسي الألعاب وهياكل الأجهزة غير مشمولة بالتمديد.'],
  ['Are prices shown with VAT?', 'هل الأسعار شاملة ضريبة القيمة المضافة؟', 'Where your market expects it — for example 5% in the UAE, 15% in Saudi Arabia and 20% in the UK. In the US and Canada, sales tax is calculated at checkout.', 'حسب ما يتوقعه سوقك — مثلاً 5% في الإمارات و15% في السعودية و20% في المملكة المتحدة. في الولايات المتحدة وكندا تُحسب ضريبة المبيعات عند الدفع.'],
  ['Can I upgrade later?', 'هل يمكنني الترقية لاحقاً؟', 'Any time. The upgrade centre fits next-generation parts, re-tunes the system and offers trade-in credit for what comes out.', 'في أي وقت. يركّب مركز الترقية قطع الجيل التالي ويعيد ضبط الجهاز ويقدّم رصيد استبدال للقطع القديمة.'],
];
$('[data-faq]').innerHTML = FAQ.map(([q, qa, a, aa], i) => `<div class="acc">
  <button class="acc-btn" data-acc aria-expanded="${i === 0}" aria-controls="faq-${i}"><span>${esc(tr(q, qa))}</span><i class="acc-plus"></i></button>
  <div class="acc-panel" id="faq-${i}"><div><p>${esc(tr(a, aa))}</p></div></div></div>`).join('');

hydrateMedia(); refreshPrices();

// ── How it works: Ra flies the four steps (owner, 2026-11-28: "one character, the more we scroll the more he flies and
//    interacts"). Scrolling through the section carries him along the line; he banks into the turn, lands on each
//    step with a hop and a line of his own, and the step he is on lights up. Reduced motion: he simply sits on step one.
{
  const pf = $('[data-pf]'), steps = $$('[data-steps] li'), sec = $('.process');
  if (pf && steps.length) {
    const SAY = [t('pf.1', 'Tell me what you play — I’ll help you pick.'), t('pf.2', 'One technician, every cable by hand.'),
      t('pf.3', 'Now we push it to the limit. Hot!'), t('pf.4', 'Wrapped, insured and on its way to you!')];
    const MOOD = ['talk', 'happy', 'wow', 'wave'];
    pf.innerHTML = `<div class="pf-ka" data-pf-ka><i class="pf-trail"></i>${kaSVG(88)}<span class="pf-say" data-pf-say></span></div>`;
    const ka = $('[data-pf-ka]', pf), say = $('[data-pf-say]', pf), svg = $('.ka', ka);
    let at = -1, x = 0, vx = 0, raf = 0;
    const land = i => {
      if (i === at) return; at = i;
      steps.forEach((li, k) => li.classList.toggle('pf-on', k <= i));
      say.textContent = SAY[i] || ''; say.classList.remove('on'); void say.offsetWidth; say.classList.add('on');
      svg.dataset.mood = MOOD[i] || 'happy'; ka.classList.remove('hop'); void ka.offsetWidth; ka.classList.add('hop');
      clearTimeout(land.t); land.t = setTimeout(() => { svg.dataset.mood = 'idle'; }, 1800);
    };
    const frame = () => {
      raf = 0;
      const r = sec.getBoundingClientRect(), vh = innerHeight;
      const p = Math.min(1, Math.max(0, (vh * .78 - r.top) / (r.height + vh * .2)));
      const W = pf.clientWidth, w = ka.offsetWidth, rtl = document.documentElement.dir === 'rtl';
      const tx = (W - w) * p, nx = x + (tx - x) * .14; vx = nx - x; x = nx;
      const lift = Math.sin(p * Math.PI * 4) * -16 - Math.abs(vx) * .9;          // swoops between the steps
      ka.style.transform = `translate3d(${rtl ? -x : x}px, ${lift.toFixed(1)}px, 0)`;
      svg.style.rotate = `${Math.max(-14, Math.min(14, vx * (rtl ? -1.4 : 1.4))).toFixed(1)}deg`;   // he banks; his speech bubble stays level
      ka.classList.toggle('flying', Math.abs(vx) > .4);
      ka.classList.toggle('flip', p > .62);
      land(Math.min(steps.length - 1, Math.floor(p * steps.length * .999)));
      if (Math.abs(tx - x) > .5) raf = requestAnimationFrame(frame);
    };
    if (reduceMotion) land(0);
    else { addEventListener('scroll', () => { if (!raf) raf = requestAnimationFrame(frame); }, { passive: true }); addEventListener('resize', frame, { passive: true }); frame(); }
  }
}
