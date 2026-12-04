// Category intro, presented by Ra (owner, 2026-11-28, after hyperpc.ae's "Monitors for Gaming": "give me this on top of
// each product list so customers click more, and make Ra, small, present it like he is speaking it in a chat pop-up").
// Every point is written from what the shop actually sells (facets.js: brands, sizes, panels, sockets, wattages …), so
// it is always true and never goes stale; each value is a link that filters the listing. When the intro scrolls into
// view Ra pops in and the points arrive one by one as chat messages; "Help me choose" opens his full chat (kabot.js).
import { t, esc, $ } from './ui.js?v=bd357d4c3f';
import { kaSVG } from './ka.js?v=bd357d4c3f';
import { eventGreeting, EVENT } from './events.js?v=bd357d4c3f';
import { facetsFor, valuesOf, facetLabel, valueLabel, sortValues } from './facets.js?v=bd357d4c3f';

// a title and one line per category, in our own words (the points under them come from the catalogue)
const HEAD = {
  'gaming-pcs': [t('ci.t.pcs', 'Gaming PCs, hand-built'), t('ci.l.pcs', 'Every GILTRO PC is built by one technician, cable-managed and burn-in tested, from 1080p esports machines to RTX 5090 flagships.')],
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
// Ra's lines (owner, 2026-11-28: "offer the customer something in one witty, smart line: 'I think you want a PC with
// very big storage?', 'looking for the best upgrades?'; tell them facts about us; always about the page they're on").
// Each line names a filter (f) and, optionally, which of its values fit (m). {a} {b} {c} = its most-stocked values,
// {top} = its biggest; each one is a link that filters the listing. A line whose values the shop doesn't carry is
// skipped, so Ra never offers what isn't there. Facts about GILTRO roll in between.
const L = (cat, i, f, en, m) => ({ f, m, s: t(`ci.r.${cat}.${i}`, en) });
const LINES = {
  'gaming-pcs': [L('pcs', 1, 'Storage size', 'Huge game library? 😅 Go for {top} of storage and never uninstall a game again.'),
    L('pcs', 2, 'Graphics', 'Most of our players pick {a} or {b}. Tell me your games and I’ll tell you which one is yours. 🎮'),
    L('pcs', 3, 'Processor brand', 'Team {a} or team {b}? We build both, and I can tell you which suits the way you play.')],
  workstations: [L('ws', 1, 'Memory size', 'Big scenes, big models? 🧠 Our workstations go all the way to {top} of memory.'),
    L('ws', 2, 'Graphics', 'For local AI, video memory rules: {a} is the card the pros ask us for. 🤖')],
  processors: [L('cpu', 1, 'Cores', 'Gaming mostly? {a} is plenty. Rendering and streaming too? Go for {top}. ☕'),
    L('cpu', 2, 'Socket', 'Upgrading? The socket has to match your board: {a}, {b} or {c}. I can check it for you. 🔧')],
  'graphics-cards': [L('gpu', 1, 'Video memory', 'Into AI? 🤖 Video memory is king: grab {top} and run the bigger models.'),
    L('gpu', 2, 'Graphics chip', 'Chasing frames? 🎮 {a} and {b} are the crowd favourites right now.'),
    L('gpu', 3, 'Edition', 'Like a free boost? ⚡ {a} cards give you a little more speed straight out of the box.', /overclock|\bOC\b/i)],
  motherboards: [L('mobo', 1, 'Socket', 'First rule of upgrades: the socket must match. 😉 {a}, {b} and {c} are all here.'),
    L('mobo', 2, 'Wi-Fi', 'Tired of cables? 📶 Pick a board with {a} or {b} built in.', /wi-?fi \d/i),
    L('mobo', 3, 'Form factor', 'Big tower or tiny desk build? We have {a}, {b} and {c} boards.')],
  memory: [L('ram', 1, 'Kit capacity', 'Browser tabs eating your RAM? 😅 {a} is the sweet spot, {top} if you edit or run AI.'),
    L('ram', 2, 'Profile', 'Pick {a} or {b} to match your platform, and it runs at full rated speed from day one. 🚀')],
  storage: [L('ssd', 1, 'Capacity', 'Running out of space again? 😅 Go big with {top}, and never uninstall a game again.'),
    L('ssd', 2, 'PCIe generation', 'Want loading screens gone? ⚡ {top} drives read faster than you can blink.')],
  hdd: [L('hdd', 1, 'Capacity', 'Backups, films, a whole NAS? 🗄️ Up to {top} on one drive, at a price per terabyte that’s hard to beat.'),
    L('hdd', 2, 'Designed for', 'Pick the right drive for the job: {a}, {b} or {c}.')],
  'power-supplies': [L('psu', 1, 'Wattage', 'New graphics card? 🔌 Most builds land on {a} or {b}. Not sure? I’ll size it for your build.'),
    L('psu', 2, '80 PLUS', 'Quieter and cooler: {a} units waste less power as heat. 🌿', /platinum|titanium/i),
    L('psu', 3, 'ATX 3.1', 'Got an RTX 50 card? Look for {a}: one cable, no adapters. ✅', /3\.1/)],
  cases: [L('case', 1, 'Glass', 'Want to show it off? ✨ {a} and {b} cases turn your build into a display piece.'),
    L('case', 2, 'Graphics card clearance', 'Huge graphics card? 📏 Tap {top} and only the roomiest cases stay.'),
    L('case', 3, 'Case size', 'Big tower or small and mighty? We have {a}, {b} and {c} cases.')],
  cooling: [L('cool', 1, 'Cooler type', 'Hot processor? 💧 {a} coolers keep it fast and quiet.', /liquid/i),
    L('cool', 2, 'Cooler type', 'Simple and silent: a good {a} is hard to beat. 🌬️', /air/i),
    L('cool', 3, 'Socket', 'Before you fall in love, check the socket: {a}, {b} and {c} are covered. 😉')],
  'liquid-cooling': [L('loop', 1, 'Type', 'Going custom? 🧪 Start with a {a}, then a {b}. I’ll help you plan the loop.')],
  'case-fans': [L('fan', 1, 'Pack', 'Better airflow, lower temps: a {a} is the easiest upgrade you’ll ever make. 🌬️', /pack/i),
    L('fan', 2, 'Lighting', 'Want a light show? 🌈 {a} fans sync with the rest of your lights.', /rgb/i)],
  'thermal-paste': [L('paste', 1, 'Amount', 'Small tube, big difference: fresh paste can take a few degrees off. {a} does a build, {top} lasts for years. 🧴')],
  'pc-accessories': [L('acc', 1, 'Type', 'The finishing touch: a {a} stops graphics card sag and keeps the build neat. ✨', /support/i)],
  monitors: [L('mon', 1, 'Refresh rate', 'Competitive? ⚡ {top} panels make every frame count.'),
    L('mon', 2, 'Panel type', 'Deep blacks, wild contrast: {a} and {b} screens are a different world. 🖤', /oled/i),
    L('mon', 3, 'Resolution', 'Pick your sharpness: {a}, {b} or {c}. I can tell you which one your graphics card can feed. 🎬')],
  laptops: [L('lap', 1, '', 'Power on the move: gaming and creator laptops, ready to go. 💼')],
  mice: [L('mouse', 1, 'Weight', 'Flick shots? 🎯 {a} mice feel like nothing in your hand.', /ultralight/i),
    L('mouse', 2, 'Connection', '{a} or {b}? Both are tournament-fast these days. 🖱️')],
  keyboards: [L('kb', 1, 'Switch type', 'Want the fastest keys around? ⌨️ {a} switches react before you finish the thought.', /magnetic|hall/i),
    L('kb', 2, 'Form factor', 'Desk space matters: {a}, {b} and {c} layouts are all here. ⌨️')],
  'keyboard-mouse-sets': [L('set', 1, '', 'One box, one style: a keyboard and mouse that match. 🎁')],
  headsets: [L('hs', 1, 'Noise cancellation', 'Need some peace? 🎧 {a} shuts the world out.', /active/i),
    L('hs', 2, 'Platform', 'Playing on {a}, {b} or {c}? There’s a headset made for it.')],
  'gaming-chairs': [L('chair', 1, 'Armrests', 'Long sessions? 🪑 {a} armrests adjust to you, not the other way round.', /4d/i),
    L('chair', 2, 'Upholstery', '{a} or {b}? Both are made for hours in the seat.')],
};
const PC_CATS = new Set(['gaming-pcs', 'workstations']);
const FACTS = pc => [
  pc ? t('ci.f.tech', 'Fun fact: every GILTRO PC is built start to finish by one technician, then burn-in tested before it ships. 🛠️')
    : t('ci.f.trust', 'Every part we sell is one we trust in our own builds. If it’s good enough for a GILTRO PC, it’s good enough for yours. 🛠️'),
  t('ci.f.ship', 'Ready in 3–7 working days and delivered worldwide, tracked and insured. 🌍'),
  t('ci.f.wty', 'One year of warranty on everything, extendable to three, and we deal with the maker for you. 🛡️'),
  pc ? t('ci.f.cfg', 'Want it your way? Change any part in the PC builder and I’ll check it all fits. ✅') : t('ci.f.fit', 'Not sure it fits? The PC builder checks every part against the rest of your build. ✅'),
];

// one line, its tokens filled with links from the catalogue (null when the shop doesn't carry what it offers)
function sayLine(cat, list, linkOf, line, catName) {
  const brands = new Map(); for (const p of list) if (p.brand) brands.set(p.brand, (brands.get(p.brand) || 0) + 1);
  const [b1, b2] = [...brands.entries()].sort((a, b) => b[1] - a[1]).map(([b]) => `<a class="ci-v" href="${esc(linkOf({ brand: b }))}">${esc(b)}</a>`);
  const tok = { n: String(list.length), brand: b1 || '', brand2: b2 || '', cat: esc(catName || '') };
  if (line.f) {
    const def = facetsFor(cat).find(d => d.id === line.f); if (!def) return null;
    const counts = new Map();
    for (const p of list) for (const v of valuesOf(p, def)) if (!line.m || line.m.test(valueLabel(v))) counts.set(v, (counts.get(v) || 0) + 1);
    const link = v => `<a class="ci-v" href="${esc(linkOf({ f: `${def.id}~${v}` }))}">${esc(valueLabel(v))}</a>`;
    // {top} = the biggest value by its number and unit (2 TB > 960 GB), else the filter's own last value
    const mag = v => { const m = String(valueLabel(v)).replace(/,/g, '').match(/([\d.]+)\s*(TB|GB|MB|W|Hz|mm|g|cores?)\b/i); return m ? +m[1] * (/^TB$/i.test(m[2]) ? 1000 : 1) + (/over|and up|\+/i.test(valueLabel(v)) ? .5 : 0) : null; };   // "Over 420 mm" > "380 – 420 mm"
    const vs = [...counts.keys()], sized = vs.filter(v => mag(v) != null);
    const top = sized.length ? sized.reduce((x, y) => (mag(y) > mag(x) ? y : x)) : sortValues(def, [...counts.entries()]).map(([v]) => v).at(-1);
    const wantsTop = line.s.includes('{top}');
    const byCount = [...counts.entries()].sort((a, b) => b[1] - a[1]).map(([v]) => v).filter(v => !wantsTop || v !== top);
    const need = (line.s.match(/\{[abc]\}/g) || []).length;
    if (byCount.length < need || (wantsTop && top == null)) return null;
    Object.assign(tok, { a: byCount[0] && link(byCount[0]), b: byCount[1] && link(byCount[1]), c: byCount[2] && link(byCount[2]), top: top != null ? link(top) : '' });
  }
  return esc(line.s).replace(/\{(\w+)\}/g, (m, k) => tok[k] ?? m);
}

// mount into `host` for category `cat`; `list` = the category's products; linkOf({brand|f}) -> listing URL
export async function mountIntro(host, cat, list, linkOf, catName) {
  if (!host) return;
  await EVENT;   // today's occasion first, so Ra can open with its greeting
  const head = HEAD[cat];
  if (!head || list.length < 4) { host.innerHTML = ''; return; }
  const offers = (LINES[cat] || []).map(l => sayLine(cat, list, linkOf, l, catName)).filter(Boolean);
  if (!offers.length) offers.push(esc(t('ci.r.any', 'Looking for the best {cat}? You’re in the right place: {n} models, all in stock.', { cat: catName || head[0], n: list.length })));
  const facts = FACTS(PC_CATS.has(cat)).map(esc), msgs = [];
  // on an occasion (events.js) Ra opens with its greeting: Merry Christmas, Eid Mubarak, Happy National Day …
  const greet = eventGreeting();
  if (greet) msgs.push(`${t('ci.hi', 'Hi, I’m <b>Ra</b>!')} ${esc(greet)}`);
  offers.forEach((o, i) => { msgs.push(i || greet ? o : `${t('ci.hi', 'Hi, I’m <b>Ra</b>!')} ${o}`); if (facts[i]) msgs.push(facts[i]); });
  msgs.push(...facts.slice(offers.length));
  // owner, 2026-11-28: "clean and neat like HYPERPC, a fixed size" — the category line sits under the title, and Ra
  // speaks ONE point at a time in a bubble of fixed height that rolls on every few seconds (dots to jump, a pause on
  // hover); the strip never grows
  const lead = document.querySelector('[data-shop-lead]');
  if (lead && !lead.textContent.trim()) lead.textContent = head[1];
  // owner, 2026-11-28 (a drawing of a man holding up a speech-bubble sign): Ra stands in the empty space beside the
  // category title and with his speech bubble beside him, full body, chatting one line at a time
  host.innerHTML = `<section class="ci ci-stand" aria-label="${esc(head[0])}">
    <div class="ci-bubble"><p class="ci-line" data-ci-line aria-live="polite"></p>
      <div class="ci-foot"><div class="ci-dots" role="tablist">${msgs.map((_, i) => `<button type="button" role="tab" aria-label="${i + 1}" data-ci-dot="${i}"></button>`).join('')}</div>
        <button type="button" class="kg-chip ci-help" data-ci-help>${esc(t('ci.help', 'Help me choose'))}</button></div></div>
    <button type="button" class="ci-ra" aria-label="${esc(t('kg.ask', 'Ask Ra'))}">${kaSVG(76, { full: true })}</button>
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

