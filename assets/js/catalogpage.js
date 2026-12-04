// Product catalogue (catalog.html), opened from "Catalog" in the main menu (owner, 2026-11-28: "like the HYPERPC catalogue
// page, but Ra is there, with lots of animation to guide the customer and a small chat: 'Hey, I'm Ra…'").
// Two doors (Components · Accessories), then every category as a tile with a real product photo, and Ra, the GILTRO
// mascot, as a live guide: he greets, asks what you are shopping for, marks the categories that fit, and tells you what is
// inside any category you point at. Styles: obsidian.css → "Catalogue page".
import { eventGreeting, EVENT } from './events.js?v=fa0ed293f0';
import { initPage, initReveals, $, $$, t, L, esc, money, mediaHTML, hydrateMedia, ICON, reduceMotion } from './ui.js?v=fa0ed293f0';
import { PRODUCTS, CATEGORIES, cat, catCount } from './catalog.js?v=fa0ed293f0';
import { kaSVG, setMood, trackEyes } from './ka.js?v=fa0ed293f0';

initPage();

const HARDWARE = ['graphics-cards', 'processors', 'motherboards', 'memory', 'storage', 'hdd', 'power-supplies', 'cases', 'cooling', 'liquid-cooling', 'case-fans', 'thermal-paste', 'pc-accessories'];
const PERIPHERALS = ['monitors', 'keyboards', 'mice', 'headsets', 'gaming-chairs', 'accessories'];
const inCat = id => PRODUCTS.filter(p => p.cat === id);
const photo = p => p.media?.kind === 'img' && !p.illustration && !p.media.placeholder;
// the category's face: a flagship chosen by eye (FACE), else its most premium product with a real, complete photo (never a
// server / bulk part, never a liquid-cooled special); null = the category's own illustration (only box shots exist)
const FACE = { 'graphics-cards': 'gpu-asus-asus-rog-astral-geforce-rtx-5090', motherboards: 'mobo-asus-asus-rog-maximus-z890-hero', memory: 'ram-kingston-kf564c32rsk2-96',
  cases: 'case-asus-asus-rog-hyperion-gr701', cooling: 'cooler-asus-90rc0111-b0eay0', 'power-supplies': 'psu-asus-asus-rog-thor-1200w',
  storage: 'storage-gigabyte-gigabyte-aorus-gen5-12000-2tb', monitors: 'monitor-asus-asus-rog-swift-oled-pg32ucdm', 'case-fans': 'fan-be-quiet-be-quiet-light-wings-120mm',
  'gaming-chairs': 'chair-asus-90gc00d0-msg010', headsets: 'headset-asus-90yh04j0-bhua00',
  // the ROG water-block kit's own fittings photo (its first photo is the retail box)
  'liquid-cooling': { kind: 'img', src: 'media/products/cutout/CMP-90RC00V0-M0UAY0-5.webp', cut: true, w: 802, h: 633 },
  // no licensed photo exists for these yet: an original GILTRO illustration on the same stage
  processors: 'art:cpu', accessories: 'art:mat' };
// original illustrations, drawn flat and tilted into the same three-quarter view as the product photos
const ART = {
  cpu: `<svg viewBox="0 0 220 220" aria-hidden="true"><defs>
    <linearGradient id="ca-sub" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#16251c"/><stop offset="1" stop-color="#08110c"/></linearGradient>
    <linearGradient id="ca-ihs" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f6f7f9"/><stop offset=".35" stop-color="#c3c7ce"/><stop offset=".6" stop-color="#eceef1"/><stop offset="1" stop-color="#9ba0a8"/></linearGradient>
    <linearGradient id="ca-sheen" x1="0" y1="0" x2="1" y2="1"><stop offset=".3" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".55"/><stop offset=".62" stop-color="#fff" stop-opacity="0"/></linearGradient>
    <pattern id="ca-brush" width="4" height="4" patternUnits="userSpaceOnUse"><path d="M0 1h4" stroke="#000" stroke-opacity=".05"/></pattern></defs>
    <rect x="8" y="8" width="204" height="204" rx="10" fill="url(#ca-sub)" stroke="#2c4a37" stroke-width="1.2"/>
    <g fill="#d9b25c">${Array.from({ length: 14 }, (_, i) => `<rect x="${30 + i * 11.5}" y="14" width="5" height="9" rx="1"/><rect x="${30 + i * 11.5}" y="197" width="5" height="9" rx="1"/><rect x="14" y="${30 + i * 11.5}" width="9" height="5" rx="1"/><rect x="197" y="${30 + i * 11.5}" width="9" height="5" rx="1"/>`).join('')}</g>
    <path d="M18 18l14 0-14 14z" fill="#d9b25c"/>
    <rect x="38" y="38" width="144" height="144" rx="12" fill="#5b6068"/>
    <rect x="40" y="40" width="140" height="140" rx="11" fill="url(#ca-ihs)"/><rect x="40" y="40" width="140" height="140" rx="11" fill="url(#ca-brush)"/>
    <rect x="40" y="40" width="140" height="140" rx="11" fill="url(#ca-sheen)"/>
    <g fill="#7c828b" fill-opacity=".55" font-family="IBM Plex Mono, monospace" font-size="9" letter-spacing="1.5"><text x="56" y="100">DESKTOP PROCESSOR</text><text x="56" y="116">CORES · THREADS</text><text x="56" y="132">3D CACHE · BOOST</text></g>
    <rect x="40" y="40" width="140" height="140" rx="11" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="1"/></svg>`,
  mat: `<svg viewBox="0 0 300 200" aria-hidden="true"><defs>
    <linearGradient id="ma-cloth" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#1c1f24"/><stop offset="1" stop-color="#0c0d10"/></linearGradient>
    <radialGradient id="ma-gold" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#fbe7b0"/><stop offset=".45" stop-color="#d4a850"/><stop offset="1" stop-color="#8a6624"/></radialGradient>
    <pattern id="ma-glyph" width="34" height="34" patternUnits="userSpaceOnUse"><g fill="none" stroke="#c8a96e" stroke-opacity=".22" stroke-width="1.2"><circle cx="17" cy="11" r="4"/><path d="M17 15v12M12 19h10"/></g></pattern></defs>
    <rect x="6" y="20" width="288" height="160" rx="14" fill="url(#ma-cloth)"/><rect x="6" y="20" width="288" height="160" rx="14" fill="url(#ma-glyph)"/>
    <rect x="12" y="26" width="276" height="148" rx="10" fill="none" stroke="#c8a96e" stroke-opacity=".7" stroke-width="1.4" stroke-dasharray="4 3"/>
    <g transform="translate(212 108)"><circle r="42" fill="#3d2f14"/><circle r="40" fill="url(#ma-gold)"/><circle r="33" fill="none" stroke="#7a5a20" stroke-opacity=".5"/>
      <g fill="none" stroke="#5c4316" stroke-width="3.2" stroke-linecap="round"><ellipse cx="0" cy="-12" rx="7" ry="9"/><path d="M0 -3v26M-12 5h24"/></g>
      <ellipse cx="-14" cy="-20" rx="14" ry="6" fill="#fff" fill-opacity=".35" transform="rotate(-30)"/></g></svg>`,
};
function face(id) {
  if (FACE[id] === null) return cat(id)?.media;
  if (FACE[id] && typeof FACE[id] === 'object') return FACE[id];
  if (String(FACE[id]).startsWith('art:')) return { kind: 'art', art: FACE[id].slice(4) };
  const list = inCat(id), chosen = FACE[id] && list.find(p => p.id.startsWith(FACE[id]) && photo(p));
  if (chosen) return chosen.media;
  const real = list.filter(p => photo(p) && !/server|\bECC\b|RDIMM|bulk|tray|\bLC\b|liquid|water|hybrid/i.test(p.name) && !(p.media.edge || []).some(v => v > .2));
  const pick = (real.length ? real : list.filter(photo)).sort((a, b) => (b.price || 0) - (a.price || 0))[Math.min(2, Math.max(0, real.length - 1))]
    || list.find(photo) || list[0];
  return pick?.media || cat(id)?.media;
}
const brandsOf = id => [...inCat(id).reduce((m, p) => m.set(p.brand, (m.get(p.brand) || 0) + 1), new Map())].sort((a, b) => b[1] - a[1]).slice(0, 3).map(x => x[0]);
const fromOf = id => Math.min(...inCat(id).map(p => p.price ?? Infinity));
const ids = list => list.filter(id => cat(id) && catCount(id));

const faceHTML = (id, size) => { const f = face(id); return f?.kind === 'art' ? `<div class="media cat-art cat-art-${f.art}">${ART[f.art]}</div>` : mediaHTML(f, { size, alt: L(cat(id)) }); };
const tile = (id, i) => `<a class="ct" href="shop.html?cat=${id}" data-ct="${id}" style="--i:${i}">
  <span class="ct-media">${faceHTML(id, 420)}</span><i class="ct-floor" aria-hidden="true"></i>
  <b class="ct-name">${esc(L(cat(id)))}</b><small class="ct-n">${t('cat.count', '{n} products', { n: catCount(id) })}</small>
  <span class="ct-pick" aria-hidden="true">${t('kg.pick', 'Ra’s pick')}</span></a>`;
const door = (href, kicker, title, list) => `<a class="cd" href="${href}">
  <span class="cd-k">${kicker}</span><b class="cd-t">${title}</b><span class="cd-more">${t('cat.more', 'Learn more')} ${ICON.arrow}</span>
  <span class="cd-art"><i class="cd-floor" aria-hidden="true"></i>${list.slice(0, 3).map((id, i) => `<span class="cd-m cd-m${i} cd-k-${id}">${faceHTML(id, 480)}</span>`).join('')}</span></a>`;

const hw = ids(HARDWARE), per = ids(PERIPHERALS);
$('[data-catalog]').innerHTML = `<div class="container cat-page">
  <header class="cat-hero">
    <div class="cat-hero-copy"><p class="eyebrow">${t('cat.eyebrow', 'Product catalogue')}</p>
      <h1 class="h-1 ink" data-split>${t('cat.title', 'Every part. <em class="gold-ink">One place.</em>')}</h1>
      <p class="lead">${t('cat.lead', 'Every component and accessory we sell, from the brands we build with. Not sure where to start? Ra will walk you through it.')}</p></div>
    <div class="cat-ka" aria-hidden="true"><i class="cat-ka-ring"></i><i class="cat-ka-ring r2"></i>${kaSVG(170)}<span class="cat-ka-say">${t('kg.hi', 'Hey, I’m Ra!')}</span></div>
  </header>
  <div class="cd-row">${door('#hardware', t('cat.computer', 'Computer'), t('cat.components', 'Components'), ['graphics-cards', 'cases', 'memory'])}
    ${door('#peripherals', t('cat.periphery', 'Periphery'), t('cat.accessories', 'Accessories'), ['monitors', 'keyboards', 'mice'])}</div>
  <section class="cat-sec" id="hardware"><header class="cat-sec-h"><h2 class="h-2 ink">${t('cat.components', 'Components')}</h2>
    <p class="muted">${t('cat.hwLead', 'Only the best for your computer: the parts we trust in our own builds, for gaming and professional work.')}</p></header>
    <div class="ct-grid" data-stagger>${hw.map(tile).join('')}</div></section>
  <section class="cat-sec" id="peripherals"><header class="cat-sec-h"><h2 class="h-2 ink">${t('cat.accessories', 'Accessories')}</h2>
    <p class="muted">${t('cat.perLead', 'Monitors, keyboards, mice, headsets and chairs to match the machine.')}</p></header>
    <div class="ct-grid" data-stagger>${per.map(tile).join('')}</div></section>
</div>
<aside class="kg" data-kg aria-label="${t('kg.label', 'Ra, your guide')}">
  <div class="kg-panel" role="log" aria-live="polite">
    <header class="kg-head"><span class="kg-av">${kaSVG(44)}</span><div class="kg-id"><b>Ra</b><small><i class="ka-dot"></i>${t('kg.role', 'GILTRO guide · online')}</small></div>
      <button class="kg-min" type="button" data-kg-min aria-label="${t('kg.min', 'Minimise')}">${ICON.close}</button></header>
    <div class="kg-log" data-kg-log></div>
    <div class="kg-chips" data-kg-chips></div>
  </div>
  <button class="kg-fab" type="button" data-kg-fab aria-label="${t('kg.ask', 'Ask Ra')}">${kaSVG(58)}<span>${t('kg.ask', 'Ask Ra')}</span></button>
</aside>`;
hydrateMedia($('[data-catalog]')); initReveals($('[data-catalog]')); trackEyes();
document.title = `${t('cat.eyebrow', 'Product catalogue')} — GILTRO`;

// ── Ra, the guide ──────────────────────────────────────────────────────────────────────────────────────────────
const kg = $('[data-kg]'), log = $('[data-kg-log]', kg), chips = $('[data-kg-chips]', kg);
const INTENTS = {
  build: [t('kg.build', 'Building a new PC'), t('kg.buildSay', 'Great choice. Start with the graphics card and the processor: they decide everything else. I’ve marked the four parts that matter most.'), ['graphics-cards', 'processors', 'motherboards', 'memory'], ['configure.html', t('kg.buildCta', 'Build it with me in the PC builder')]],
  upgrade: [t('kg.upgrade', 'Upgrading my PC'), t('kg.upgradeSay', 'The biggest jumps come from a new graphics card, more memory or a faster SSD. Here they are.'), ['graphics-cards', 'memory', 'storage']],
  setup: [t('kg.setup', 'My gaming setup'), t('kg.setupSay', 'Let’s make the desk match the machine: monitors, keyboards, mice, headsets and chairs.'), ['monitors', 'keyboards', 'mice', 'headsets', 'gaming-chairs']],
  cool: [t('kg.cool', 'Cooling and looks'), t('kg.coolSay', 'Cooler, quieter and better looking: CPU coolers, liquid cooling, fans and showcase cases.'), ['cooling', 'liquid-cooling', 'case-fans', 'cases']],
  browse: [t('kg.browse', 'Just browsing'), t('kg.browseSay', 'Take your time. Point at any category and I’ll tell you what’s inside.'), []],
};
// Ra asks who you are first (owner, 2026-11-28: gamer, AI, designer), and each answer changes what he points at next.
const WHO = {
  gamer: [t('kg.gamer', '🎮 I’m a gamer'), t('kg.gamerSay', 'A gamer, nice! Let’s get you more frames.')],
  ai: [t('kg.ai', '🤖 I’m into AI'), t('kg.aiSay', 'AI, great! Video memory will be our best friend.')],
  creator: [t('kg.creator', '🎨 I’m a designer'), t('kg.creatorSay', 'A creator! Let’s make your timeline and renders fly.')],
  browse: [t('kg.browse', 'Just browsing'), t('kg.browseSay', 'Take your time. Point at any category and I’ll tell you what’s inside.')],
};
const FOR = {   // what Ra says and marks for each shopping goal, per kind of customer (others use INTENTS)
  ai: { build: [t('kg.aiBuild', 'For AI, video memory is king: start with the graphics card, then plenty of memory and a strong power supply.'), ['graphics-cards', 'memory', 'processors', 'power-supplies']],
    upgrade: [t('kg.aiUp', 'More video memory and RAM let you run bigger models, and a fast SSD loads them quicker.'), ['graphics-cards', 'memory', 'storage']] },
  creator: { build: [t('kg.crBuild', 'For editing and rendering, processor cores and memory matter most, then a strong graphics card and fast storage.'), ['processors', 'memory', 'graphics-cards', 'storage']],
    upgrade: [t('kg.crUp', 'More memory and a faster SSD make the biggest difference to editing, and a new graphics card speeds up rendering.'), ['memory', 'storage', 'graphics-cards']],
    setup: [t('kg.crSetup', 'A sharp, colour-accurate monitor is a creator’s best tool. Here are monitors, keyboards and mice.'), ['monitors', 'keyboards', 'mice']] },
};
const GOALS = ['build', 'upgrade', 'setup', 'cool'];
let who = '', engaged = false;
let busy = Promise.resolve(), hoverTimer = 0, lastHover = '';
const wait = ms => new Promise(r => setTimeout(r, reduceMotion ? 0 : ms));
function say(html, { me = false, mood = 'talk' } = {}) {
  busy = busy.then(async () => {
    if (!me) {
      const dots = document.createElement('p'); dots.className = 'kg-msg kg-typing'; dots.innerHTML = '<i></i><i></i><i></i>';
      log.append(dots); log.scrollTop = log.scrollHeight; setMood('think'); await wait(650); dots.remove();
    }
    const m = document.createElement('p'); m.className = `kg-msg${me ? ' me' : ''}`; m.innerHTML = html;
    log.append(m); while (log.children.length > 14) log.firstChild.remove();
    log.scrollTop = log.scrollHeight; if (!me) { setMood(mood, 1400); }
    await wait(me ? 200 : 380);
  });
  return busy;
}
function offer(keys, byeLabel) {
  chips.innerHTML = keys.map(k => `<button type="button" class="kg-chip" data-kg-i="${k}">${esc(INTENTS[k][0])}</button>`).join('')
    + (byeLabel ? `<button type="button" class="kg-chip kg-chip-soft" data-kg-who="bye">${esc(byeLabel)}</button>` : '');
}
function offerWho() {
  chips.innerHTML = Object.keys(WHO).map(k => `<button type="button" class="kg-chip" data-kg-who="${k}">${esc(WHO[k][0])}</button>`).join('')
    + `<button type="button" class="kg-chip kg-chip-soft" data-kg-who="bye">${esc(t('kg.noThanks', 'No thanks'))}</button>`;
}
// "No thanks": Ra says bye, waves, and the chat slips into the corner button
function bye() {
  say(t('kg.bye', 'No problem! Bye for now 👋 I’ll be right here in the corner if you need me.'), { mood: 'wave' }).then(async () => {
    await wait(1400); kg.classList.add('leaving'); await wait(480); kg.classList.remove('leaving');
    kg.classList.add('min'); setMood('idle'); engaged = false; syncAway(); chips.innerHTML = '';
  });
}
function mark(list) {
  $$('.ct.ka-pick').forEach(el => el.classList.remove('ka-pick'));
  list.forEach((id, i) => { const el = $(`[data-ct="${id}"]`); if (el) { el.style.setProperty('--d', `${i * .12}s`); el.classList.add('ka-pick'); } });
  const first = list.length && $(`[data-ct="${list[0]}"]`);
  if (first) { const r = first.getBoundingClientRect(); if (r.top < 80 || r.bottom > innerHeight - 40) first.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'center' }); }
}
chips.addEventListener('click', e => {
  engaged = true; syncAway();
  const w = e.target.closest('[data-kg-who]');
  if (w) {
    const k = w.dataset.kgWho; chips.innerHTML = '';
    say(esc(k === 'bye' ? w.textContent : WHO[k][0]), { me: true });
    if (k === 'bye') return bye();
    who = k === 'browse' ? '' : k;
    say(esc(WHO[k][1]), { mood: 'happy' }).then(() => (k === 'browse' ? null : say(t('kg.ask1', 'What are you shopping for today?'))))
      .then(() => offer(GOALS, t('kg.noThanks', 'No thanks')));
    return;
  }
  const b = e.target.closest('[data-kg-i]'); if (!b) return;
  const key = b.dataset.kgI, [label, line0, list0, cta] = INTENTS[key], [line, list] = FOR[who]?.[key] || [line0, list0];
  chips.innerHTML = '';
  say(esc(label), { me: true });
  say(esc(line), { mood: 'happy' }).then(() => {
    mark(list);
    if (cta) say(`<a class="kg-link" href="${cta[0]}">${esc(cta[1])} ${ICON.arrow}</a>`, { mood: 'wave' });
    offer(GOALS.filter(k => k !== key).slice(0, 3), t('kg.thanks', 'That’s all, thanks'));
  });
});
// point at a category: Ra tells you what is inside (a short pause first, so sweeping the mouse doesn't flood the chat)
document.addEventListener('pointerover', e => {
  const el = e.target.closest?.('[data-ct]'); if (!el || el.dataset.ct === lastHover) return;
  clearTimeout(hoverTimer);
  hoverTimer = setTimeout(() => {
    if (kg.classList.contains('min')) return;
    const id = el.dataset.ct, from = fromOf(id); lastHover = id;
    say(t('kg.inside', '<b>{name}</b>: {n} products from {brands}{from}.', { name: esc(L(cat(id))), n: catCount(id), brands: esc(brandsOf(id).join(', ')),
      from: Number.isFinite(from) ? t('kg.from', ', from {p}', { p: money(from) }) : '' }), { mood: 'wow' });
  }, 700);
});
$('[data-kg-min]', kg).addEventListener('click', () => { kg.classList.add('min'); setMood('idle'); engaged = false; syncAway(); });
$('[data-kg-fab]', kg).addEventListener('click', () => {
  kg.classList.remove('min'); engaged = true; syncAway(); setMood('wave', 1600);
  if (!welcomed) welcome(); else if (!chips.children.length) { say(t('kg.back', 'Welcome back! 😊 Which one sounds like you?')); offerWho(); }
});
if (matchMedia('(max-width: 720px)').matches) kg.classList.add('min');

// One Ra at a time (owner, 2026-11-28): while the big Ra in the header is on screen, the chat stays hidden. When he
// scrolls out of view Ra "moves" to the corner and greets you; scroll back up and the chat steps aside again
// (unless you're in the middle of talking to him).
let heroIn = false, welcomed = false;
function syncAway() { kg.classList.toggle('ra-away', heroIn && !engaged); }
async function welcome() {
  if (welcomed) return; welcomed = true;
  await wait(400); kg.classList.add('in'); setMood('wave', 1800); await wait(500);
  await EVENT; if (eventGreeting()) await say(esc(eventGreeting()), { mood: 'happy' });   // the occasion's greeting first
  await say(t('kg.hello', 'Hey! I’m <b>Ra</b>, the GILTRO mascot. I’m here to help you find the right parts.'), { mood: 'happy' });
  await say(t('kg.who', 'First, so I can point you the right way: which one sounds like you?'));
  offerWho();
}
const hero = $('.cat-ka');
if (hero) new IntersectionObserver(([e]) => { heroIn = e.isIntersecting && e.target.getClientRects().length > 0; syncAway(); if (!heroIn) welcome(); }, { threshold: .15 }).observe(hero);
else welcome();
