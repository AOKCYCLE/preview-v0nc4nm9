// Category intro, presented by Ra (owner, 2026-11-28, after hyperpc.ae's "Monitors for Gaming": "give me this on top of
// each product list so customers click more, and make Ra, small, present it like he is speaking it in a chat pop-up").
// Every point is written from what the shop actually sells (facets.js: brands, sizes, panels, sockets, wattages …), so
// it is always true and never goes stale; each value is a link that filters the listing. When the intro scrolls into
// view Ra pops in and the points arrive one by one as chat messages; "Help me choose" opens his full chat (kabot.js).
import { t, esc, $ } from './ui.js?v=60b9955818';
import { kaSVG } from './ka.js?v=60b9955818';
import { facetsFor, valuesOf, facetLabel, valueLabel, sortValues } from './facets.js?v=60b9955818';

// a title and one line per category, in our own words (the points under them come from the catalogue)
const HEAD = {
  'gaming-pcs': [t('ci.t.pcs', 'Gaming PCs, hand-built'), t('ci.l.pcs', 'Every SEKHEM PC is built by one technician, cable-managed and burn-in tested, from 1080p esports machines to RTX 5090 flagships.')],
  workstations: [t('ci.t.ws', 'Workstations'), t('ci.l.ws', 'Machines for 3D, video, CAD and local AI, configured with an engineer and built to run all day.')],
  processors: [t('ci.t.cpu', 'Processors for gaming and creative work'), t('ci.l.cpu', 'The heart of every build: AMD Ryzen and Intel Core desktop processors, from efficient six-cores to workstation-class chips.')],
  'graphics-cards': [t('ci.t.gpu', 'Graphics cards for gaming and AI'), t('ci.l.gpu', 'The latest GeForce and Radeon cards from the makers we build with, for high-refresh 1440p, 4K and local AI.')],
  motherboards: [t('ci.t.mobo', 'Motherboards for every platform'), t('ci.l.mobo', 'Boards for AMD and Intel in every size, from compact Mini-ITX to full ATX with Wi-Fi and fast M.2 storage.')],
  memory: [t('ci.t.ram', 'Memory (RAM)'), t('ci.l.ram', 'DDR5 and DDR4 kits for gaming and heavy workloads, with tuned profiles that run at their rated speed.')],
  storage: [t('ci.t.ssd', 'SSDs and storage'), t('ci.l.ssd', 'Fast NVMe drives for the system and games, and roomy drives for libraries and projects.')],
  hdd: [t('ci.t.hdd', 'Hard drives'), t('ci.l.hdd', 'High-capacity hard drives for backups, media libraries and NAS.')],
  'power-supplies': [t('ci.t.psu', 'Power supplies'), t('ci.l.psu', 'Quiet, efficient power supplies sized for today’s graphics cards, with the connectors they need.')],
  cases: [t('ci.t.case', 'PC cases'), t('ci.l.case', 'Cases with room to breathe: glass showcases, airflow designs and compact builds.')],
  cooling: [t('ci.t.cool', 'CPU coolers'), t('ci.l.cool', 'Air towers and all-in-one liquid coolers that keep your processor fast and quiet.')],
  'liquid-cooling': [t('ci.t.loop', 'Custom liquid cooling'), t('ci.l.loop', 'Blocks, pumps and parts for custom loops.')],
  'case-fans': [t('ci.t.fan', 'Case fans'), t('ci.l.fan', 'Fans for airflow and light, single or in packs.')],
  'thermal-paste': [t('ci.t.paste', 'Thermal paste'), t('ci.l.paste', 'Compounds that carry heat from chip to cooler.')],
  'pc-accessories': [t('ci.t.acc', 'PC accessories'), t('ci.l.acc', 'Cables, brackets and the small parts that finish a build.')],
  monitors: [t('ci.t.mon', 'Gaming monitors'), t('ci.l.mon', 'Screens for every desk, from fast esports panels to big, sharp OLEDs for games, films and work.')],
  laptops: [t('ci.t.lap', 'Laptops'), t('ci.l.lap', 'Gaming and creator laptops for power on the move.')],
  mice: [t('ci.t.mouse', 'Gaming mice'), t('ci.l.mouse', 'Light, precise mice for every grip and every game.')],
  keyboards: [t('ci.t.kb', 'Gaming keyboards'), t('ci.l.kb', 'Mechanical and low-profile keyboards in every size.')],
  'keyboard-mouse-sets': [t('ci.t.set', 'Keyboard and mouse sets'), t('ci.l.set', 'A matching keyboard and mouse in one box.')],
  headsets: [t('ci.t.hs', 'Gaming headsets'), t('ci.l.hs', 'Clear sound and a clear voice, wired or wireless.')],
  'gaming-chairs': [t('ci.t.chair', 'Gaming chairs'), t('ci.l.chair', 'Chairs built for long sessions.')],
};
const MAX_VALUES = 6, MAX_FACETS = 3;

function points(cat, list, linkOf) {
  const out = [];
  const brands = new Map(); for (const p of list) if (p.brand) brands.set(p.brand, (brands.get(p.brand) || 0) + 1);
  const topBrands = [...brands.entries()].sort((a, b) => b[1] - a[1]).slice(0, MAX_VALUES).map(([b]) => b);
  if (topBrands.length > 1) out.push({ label: t('ci.brands', 'Brands'), values: topBrands.map(b => ({ text: b, href: linkOf({ brand: b }) })) });
  for (const def of facetsFor(cat)) {
    if (out.length > MAX_FACETS || def.id === 'Colour' || def.swatch) continue;
    const counts = new Map(); for (const p of list) for (const v of valuesOf(p, def)) counts.set(v, (counts.get(v) || 0) + 1);
    if (counts.size < 2) continue;
    const top = [...counts.entries()].sort((a, b) => b[1] - a[1]).slice(0, MAX_VALUES);
    const vals = sortValues(def, top).map(([v]) => ({ text: valueLabel(v), href: linkOf({ f: `${def.id}~${v}` }) }));
    out.push({ label: facetLabel(def), values: vals, more: counts.size > MAX_VALUES ? counts.size - MAX_VALUES : 0 });
  }
  return out;
}

const pointHTML = p => `<b>${esc(p.label)}:</b> ${p.values.map(v => `<a class="ci-v" href="${esc(v.href)}">${esc(v.text)}</a>`).join(' <span class="ci-dot" aria-hidden="true">·</span> ')}${p.more ? ` <small>${esc(t('ci.more', '+{n} more in the filters', { n: p.more }))}</small>` : ''}`;

// mount into `host` for category `cat`; `list` = the category's products; linkOf({brand|f}) -> listing URL
export function mountIntro(host, cat, list, linkOf, catName) {
  if (!host) return;
  const head = HEAD[cat];
  if (!head || list.length < 4) { host.innerHTML = ''; return; }
  const pts = points(cat, list, linkOf);
  const msgs = [
    `${t('ci.hi', 'Hi, I’m <b>Ra</b>!')} ${esc(t('ci.intro', 'Here’s what we carry, at a glance:'))}`,
    ...pts.map(pointHTML),
    `${esc(t('ci.count', '{n} models, all in stock.', { n: list.length }))} ${esc(t('trust.ship', 'Ready in 3–7 working days · delivered worldwide'))} · ${esc(t('trust.warranty', '1-year warranty, extendable to 3'))}.`,
  ];
  // owner, 2026-11-28: "clean and neat like HYPERPC, a fixed size" — the category line sits under the title, and Ra
  // speaks ONE point at a time in a bubble of fixed height that rolls on every few seconds (dots to jump, a pause on
  // hover); the strip never grows
  const lead = document.querySelector('[data-shop-lead]');
  if (lead && !lead.textContent.trim()) lead.textContent = head[1];
  host.innerHTML = `<section class="ci" aria-label="${esc(head[0])}">
    <button type="button" class="ci-ra" aria-label="${esc(t('kg.ask', 'Ask Ra'))}">${kaSVG(56)}</button>
    <div class="ci-bubble"><p class="ci-line" data-ci-line aria-live="polite"></p></div>
    <div class="ci-dots" role="tablist">${msgs.map((_, i) => `<button type="button" role="tab" aria-label="${i + 1}" data-ci-dot="${i}"></button>`).join('')}</div>
    <button type="button" class="kg-chip ci-help" data-ci-help>${esc(t('ci.help', 'Help me choose'))}</button>
  </section>`;
  const line = $('[data-ci-line]', host), dots = [...host.querySelectorAll('[data-ci-dot]')], ra = $('.ci-ra .ka', host);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  // Ra's chat answers a category name with its best matches from the catalogue
  const ask = () => { if (window.kaAsk) window.kaAsk(catName); else location.href = 'contact.html'; };
  $('[data-ci-help]', host).addEventListener('click', ask);
  let at = -1, timer = 0, paused = false;
  const show = i => {
    at = (i + msgs.length) % msgs.length;
    line.classList.remove('in'); void line.offsetWidth;
    line.innerHTML = msgs[at]; line.classList.add('in');
    dots.forEach((d, k) => d.setAttribute('aria-selected', k === at));
    if (ra) { ra.dataset.mood = 'talk'; clearTimeout(ra._t); ra._t = setTimeout(() => { if (ra.dataset.mood === 'talk') ra.dataset.mood = 'idle'; }, 1600); }
  };
  const next = () => { if (!paused && !document.hidden) show(at + 1); };
  dots.forEach(d => d.addEventListener('click', () => { show(+d.dataset.ciDot); }));
  host.addEventListener('pointerenter', () => { paused = true; });
  host.addEventListener('pointerleave', () => { paused = false; });
  // Ra starts when the strip comes into view: a wave, then a new point every 5 s
  const io = new IntersectionObserver(([e]) => {
    if (!e.isIntersecting) return;
    io.disconnect(); if (ra) ra.dataset.mood = 'wave';
    show(0); if (!reduce) timer = setInterval(next, 5200);
  }, { threshold: .4 });
  io.observe(host);
  // a click on Ra himself: a giggle and the chat opens
  $('.ci-ra', host).addEventListener('click', () => { if (ra) ra.dataset.mood = 'giggle'; setTimeout(ask, 350); });
  void timer;
}

