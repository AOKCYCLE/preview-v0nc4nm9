// Category intro, presented by Ra (owner, 2026-11-28, after hyperpc.ae's "Monitors for Gaming": "give me this on top of
// each product list so customers click more, and make Ra, small, present it like he is speaking it in a chat pop-up").
// Every point is written from what the shop actually sells (facets.js: brands, sizes, panels, sockets, wattages …), so
// it is always true and never goes stale; each value is a link that filters the listing. When the intro scrolls into
// view Ra pops in and the points arrive one by one as chat messages; "Help me choose" opens his full chat (kabot.js).
import { t, esc, $ } from './ui.js?v=51a66b6b83';
import { kaSVG } from './ka.js?v=51a66b6b83';
import { facetsFor, valuesOf, facetLabel, valueLabel, sortValues } from './facets.js?v=51a66b6b83';

// a title and one line per category, in our own words (the points under them come from the catalogue)
const HEAD = {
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
  host.innerHTML = `<section class="ci" aria-label="${esc(head[0])}">
    <div class="ci-text"><h2 class="ci-title">${esc(head[0])}</h2><p class="ci-lead">${esc(head[1])}</p></div>
    <div class="ci-chat" data-ci-chat>
      <span class="ci-ra">${kaSVG(64)}</span>
      <div class="ci-log" data-ci-log role="log" aria-live="polite"></div>
    </div>
    <div class="ci-acts" data-ci-acts hidden>
      <button type="button" class="kg-chip" data-ci-help>${esc(t('ci.help', 'Help me choose'))}</button>
      <a class="kg-chip ci-ghost" href="contact.html">${esc(t('ci.engineer', 'Ask an engineer'))}</a>
    </div>
  </section>`;
  const log = $('[data-ci-log]', host), acts = $('[data-ci-acts]', host), ra = $('.ci-ra .ka', host);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const say = html => { const m = document.createElement('p'); m.className = 'kg-msg ci-msg'; m.innerHTML = html; log.append(m); };
  // Ra's chat answers a category name with its best matches from the catalogue
  const ask = () => { if (window.kaAsk) window.kaAsk(catName); else location.href = 'contact.html'; };
  $('[data-ci-help]', host).addEventListener('click', ask);
  const play = async () => {
    if (reduce) { msgs.forEach(say); acts.hidden = false; return; }
    if (ra) ra.dataset.mood = 'wave';
    for (const [i, m] of msgs.entries()) {
      const dots = document.createElement('p'); dots.className = 'kg-msg kg-typing'; dots.innerHTML = '<i></i><i></i><i></i>'; log.append(dots);
      if (ra) ra.dataset.mood = 'talk';
      await new Promise(r => setTimeout(r, i === 0 ? 700 : 520 + Math.min(900, m.length * 4)));
      dots.remove(); say(m);
    }
    acts.hidden = false;
    if (ra) { ra.dataset.mood = 'happy'; setTimeout(() => { if (ra.dataset.mood === 'happy') ra.dataset.mood = 'idle'; }, 1400); }
  };
  // Ra starts talking when the intro comes into view (once)
  const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { io.disconnect(); play(); } }, { threshold: .35 });
  io.observe(host);
  // a click on Ra himself: a giggle and the chat opens
  $('.ci-ra', host).addEventListener('click', () => { if (ra) ra.dataset.mood = 'giggle'; setTimeout(ask, 350); });
}
