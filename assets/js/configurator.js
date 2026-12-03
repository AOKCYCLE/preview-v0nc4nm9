// PC builder — three columns: section menu (left), part sections (centre), live summary with 3D (right).
// Same engine as before: presets/tiers, compatibility with one-click fixes, extras, share links, saved builds.
import { initPage, $, $$, t, tr, isAr, L, esc, money, taxNote, market, totals, cart, toast, flyToCart, animateNumber, ICON, glyph, refreshPrices, stockLabel, mediaHTML, hydrateMedia, reduceMotion, cardName, CARD_BOX } from './ui.js?v=5ac0d30fa3';
import { STEPS, PARTS, part, partSpec, checkBuild, optionIssue, buildPrice, buildTo3D, canonical, canonicalBuild, fullName, needsVerify, EXTRA_KINDS } from './parts.js?v=5ac0d30fa3';
import { PRODUCTS, byId, SERIES, TIERS, variantOf, PC_FINDER } from './catalog.js?v=5ac0d30fa3';
import { shelfNet } from './pricing.js?v=5ac0d30fa3';
import { BRAND, OS_LOGOS, API_BASE, REMOTE } from './config.js?v=5ac0d30fa3';
import { kaSVG, setMood, trackEyes, KA_NAME } from './ka.js?v=5ac0d30fa3';
import { WTY_BASE, wtyFee, yearsTxt, wtyGroupHTML, renderWty, wtyCartLine } from './warranty.js?v=5ac0d30fa3';
import { ACCENT_HEX, GLYPHS } from './art.js?v=5ac0d30fa3';
import { sfx, equip, tick, power } from './sfx.js?v=5ac0d30fa3';
import { GPU_PERF } from './power.js?v=5ac0d30fa3';

initPage();
const q = new URLSearchParams(location.search);
// ELIXIR builds are sold exactly as built (owner, 2026-11-30: "lock the configurator for these PCs for the customer"):
// they are not offered here, and a link or a saved number that names one opens its product page instead
const locked = id => byId(id)?.series === 'elixir';
const toProduct = id => location.replace(`elixir.html#${encodeURIComponent(id)}`);   // ELIXIR has no product page: its own page, at that build
if (locked(q.get('preset'))) toProduct(q.get('preset'), q.get('color'));
const PRESETS = PRODUCTS.filter(p => p.build && !locked(p.id));
let presetId = byId(q.get('preset'))?.build && !locked(q.get('preset')) ? q.get('preset') : 'anubis-2';
let build = {}, presetVar = null, extras = {};
const presetBuild = () => canonicalBuild(presetVar ? presetVar.build : byId(presetId).build);
const presetPrice = () => (presetVar ? presetVar.price : byId(presetId).price);
function loadPreset(id, tier, color) {
  if (locked(id)) return toProduct(id, color);
  presetId = id; const p = byId(id);
  presetVar = p.family ? variantOf(p.family, tier || p.tier, color || p.color) || variantOf(p.family, p.tier, p.color) : null;
  build = { ...presetBuild() };
}
loadPreset(presetId, q.get('tier'), q.get('color'));
const seriesOf = id => SERIES[byId(id)?.series] || SERIES.anubis;
// Personalization (owner, 2026-11-28: "add more in Personalization, and make sure it's in the configuration"): besides the
// lighting colour and the pump glyph, sleeved custom cables and a glass engraving. Each choice is part of the build — its
// price is in the total, it is in the cart line, saved builds and the share link (cab, eng, engt), and the full spec sheet.
const PERSONAL = {
  cables: { label: () => t('cfg.cables', 'Custom cables'), opts: [['standard', () => t('cfg.cab.std', 'Standard cables'), 0], ['black', () => t('cfg.cab.black', 'Sleeved · Black'), 249],
    ['white', () => t('cfg.cab.white', 'Sleeved · White'), 249], ['accent', () => t('cfg.cab.accent', 'Sleeved · your lighting colour'), 349]] },
  engrave: { label: () => t('cfg.engrave', 'Glass engraving'), opts: [['none', () => t('cfg.eng.none', 'No engraving'), 0], ['glyph', () => t('cfg.eng.glyph', 'Series glyph'), 149],
    ['name', () => t('cfg.eng.name', 'Your name or gamertag'), 199]] },
};
// Each pump glyph brings its own light around the build (owner, 2026-11-30: "when I click this [glyph] in the gaming or
// workstation configurator, it shall change the lights around the build"): the colour of the series that carries it
// (Anubis ankh gold, Osiris djed emerald, Amun feather crimson, Bastet eye teal, Thoth moon lapis, Seshat amethyst; the
// was sceptre, no series, white). The Lighting swatches still pick any colour afterwards.
const GLYPH_LIGHT = { ankh: 'gold', djed: 'emerald', feather: 'crimson', eye: 'teal', moon: 'lapis', seshat: 'amethyst', was: 'ivory' };
const persOpt = (k, v) => PERSONAL[k].opts.find(o => o[0] === v) || PERSONAL[k].opts[0];
const lookDefaults = () => ({ accent: seriesOf(presetId).accent, glyph: seriesOf(presetId).glyph, cables: 'standard', engrave: 'none', text: '' });
let look = lookDefaults();
const persTotal = () => Object.keys(PERSONAL).reduce((s, k) => s + persOpt(k, look[k])[2], 0);
const persLines = () => Object.keys(PERSONAL).filter(k => persOpt(k, look[k])[2]).map(k => `${PERSONAL[k].label()}: ${persOpt(k, look[k])[1]()}${k === 'engrave' && look.engrave === 'name' && look.text ? ` “${look.text}”` : ''}`);
if (q.get('b')) q.get('b').split(',').forEach(kv => { const [k, id] = kv.split(':'); if (part(k, id)) build[k] = canonical(k, id); });
if (q.get('x')) q.get('x').split(',').forEach(kv => { const [id, n] = kv.split('*'); if (part('extras', id)) extras[id] = Math.max(1, Math.min(20, +n || 1)); });
if (ACCENT_HEX[q.get('accent')]) look.accent = q.get('accent');
if (GLYPHS[q.get('glyph')]) look.glyph = q.get('glyph');
if (q.get('cab') && PERSONAL.cables.opts.some(o => o[0] === q.get('cab'))) look.cables = q.get('cab');
if (q.get('eng') && PERSONAL.engrave.opts.some(o => o[0] === q.get('eng'))) look.engrave = q.get('eng');
if (q.get('engt')) look.text = q.get('engt').slice(0, 16);

// ── Names / helpers ─────────────────────────────────────────────────────────
const brandName = p => (p.brand === 'house' ? BRAND.name : p.brand === '—' ? '' : p.brand);
// A colour edition (the white case of a model whose black case heads its shop page) is filed under that page in the shop
// (catalog.js VARIANT_HOME), so byId() answers with the black one. The builder names and pictures the edition itself,
// or a white case is listed as "· Black" and the 3D model turns white when the buyer picked "Black" (owner, 2026-11-30).
const own = (pr, id) => (pr && pr.id !== id && pr.cv?.find(v => v.id === id)) || pr;
// Part names: the same clean title as the catalogue card (brand + model), so the builder and the shop read alike.
const nameOf = p => {
  if (!p) return ''; if (p.brand === 'house') return `${BRAND.name} ${p.name}`;
  const home = byId(p.id), pr = own(home, p.id); if (!pr?.imported) return fullName(p);
  let s = cardName(pr); const col = home?.cv?.length > 1 && (pr.color || pr.attrs?.color);
  if (col && !new RegExp(`\\b${String(col).replace(/[^\w ]/g, '')}\\b`, 'i').test(s)) s += ` · ${col}`;   // the colour always shows when the model has several
  return s;
};
const stepName = id => { const s = STEPS.find(x => x.id === id); return s ? tr(s.en, s.ar) : id; };
const modified = () => JSON.stringify(build) !== JSON.stringify(presetBuild());
// the colour the buyer chose on the product page is in the name on the build card (owner, 2026-11-30: "if white, the 3D
// goes white; if black, black"), and the 3D model follows the case's own finish
const presetName = () => `${byId(presetId).name}${presetVar && presetVar.tier !== 'std' ? ' ' + TIERS[presetVar.tier] : ''}${presetVar?.color === 'white' ? ' · ' + t('pdp.white', 'White') : presetVar?.color === 'black' ? ' · ' + t('pdp.black', 'Black') : ''}`;
const buildName = () => `${presetName()}${modified() ? ' · ' + t('cfg.custom', 'custom') : ''}`;
const extrasTotal = () => buildPrice({}, extras);
// the build's price ends in 99 on this market's shelf, like every price in the shop (pricing.js shelfNet; the preset's
// own AED net is its _price, catalog.js reprice)
const rawPreset = () => { const o = presetVar || byId(presetId); return o._price ?? o.price; };
const pcTotal = () => shelfNet(rawPreset() + buildPrice(build) - buildPrice(presetBuild()) + extrasTotal() + persTotal(), market());
// Extended warranty (warranty.js): 1 year free · 2 years +6 % · 3 years +12 % of the whole build, extras included.
let wtyYears = WTY_BASE;
const wtyPrice = () => wtyFee(pcTotal(), wtyYears);
const total = () => pcTotal() + wtyPrice();
const extrasQuery = () => (Object.keys(extras).length ? `&x=${Object.entries(extras).map(([id, n]) => `${id}*${n}`).join(',')}` : '');
const shareQuery = () => `b=${STEPS.map(s => `${s.id}:${build[s.id]}`).join(',')}${extrasQuery()}&accent=${look.accent}&glyph=${look.glyph}${look.cables !== 'standard' ? `&cab=${look.cables}` : ''}${look.engrave !== 'none' ? `&eng=${look.engrave}` : ''}${look.engrave === 'name' && look.text ? `&engt=${encodeURIComponent(look.text)}` : ''}&preset=${presetId}${presetVar ? `&tier=${presetVar.tier}&color=${presetVar.color}` : ''}`;
// The real product (3D render, page link) behind a part: imported parts share their id, others are "<step>-<id>".
const productOf = (k, p) => own(byId(p.id), p.id) || byId(`${k}-${p.id}`);
const mediaOf = (k, p) => productOf(k, p)?.media || null;
// Operating-system marks: an official logo file when config.js lists one, otherwise an original tile in the brand's colours
const OS_STYLE = {
  'win11-home': { c: ['#3A9BEF', '#0063C7'], big: '11', small: 'HOME' },
  'win11-pro':  { c: ['#1C6FE0', '#06327F'], big: '11', small: 'PRO' },
  ubuntu:       { c: ['#F47A45', '#C9400F'], big: '24.04', small: 'LTS' },
};
let osUid = 0;
function osMark(id, size = 56) {
  if (OS_LOGOS[id]) return `<img class="os-mark os-logo" src="${esc(OS_LOGOS[id])}" width="${size}" height="${size}" alt="">`;
  const s = OS_STYLE[id], g = `os${++osUid}`;
  if (!s) return `<svg class="os-mark" viewBox="0 0 64 64" width="${size}" height="${size}" aria-hidden="true"><rect x="3" y="3" width="58" height="58" rx="16" fill="#15191E" stroke="rgba(242,240,234,.32)" stroke-width="1.5" stroke-dasharray="4 4"/>
    <g fill="none" stroke="rgba(242,240,234,.55)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="18" y="20" width="28" height="19" rx="2.5"/><path d="M27 45h10M32 39v6M20 44l24-26"/></g></svg>`;
  return `<svg class="os-mark" viewBox="0 0 64 64" width="${size}" height="${size}" aria-hidden="true"><defs><linearGradient id="${g}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${s.c[0]}"/><stop offset="1" stop-color="${s.c[1]}"/></linearGradient></defs>
    <rect x="2" y="2" width="60" height="60" rx="16" fill="url(#${g})"/><path d="M2 18Q2 2 18 2h28q16 0 16 16v5Q32 33 2 23z" fill="#fff" opacity=".12"/>
    <rect x="2.5" y="2.5" width="59" height="59" rx="15.5" fill="none" stroke="#fff" stroke-opacity=".18"/>
    <text x="32" y="${s.big.length > 2 ? 36 : 39}" text-anchor="middle" font-family="Archivo, Manrope, system-ui, sans-serif" font-weight="700" font-size="${s.big.length > 2 ? 15 : 25}" fill="#fff" letter-spacing="-.5">${s.big}</text>
    <text x="32" y="52" text-anchor="middle" font-family="IBM Plex Mono, ui-monospace, monospace" font-weight="600" font-size="7.5" fill="#fff" fill-opacity=".86" letter-spacing="1.6">${s.small}</text></svg>`;
}

// ── Sections, icons, filter tabs ────────────────────────────────────────────
const ICONS = {
  gpu: '<rect x="3" y="7" width="18" height="10" rx="1.5"/><circle cx="9" cy="12" r="2.5"/><circle cx="15.5" cy="12" r="2.5"/><path d="M5 17v2"/>',
  cpu: '<rect x="6" y="6" width="12" height="12" rx="1.5"/><rect x="9.5" y="9.5" width="5" height="5"/><path d="M9 3v3M15 3v3M9 18v3M15 18v3M3 9h3M3 15h3M18 9h3M18 15h3"/>',
  mobo: '<rect x="4" y="3" width="16" height="18" rx="1.5"/><rect x="7" y="6" width="5" height="5"/><path d="M14 6h3M14 9h3M7 14h10M7 17h7"/>',
  ram: '<rect x="3" y="8" width="18" height="7" rx="1"/><path d="M6 15v2M10 15v2M14 15v2M18 15v2M6 10.5h2M10 10.5h2M14 10.5h2"/>',
  storage: '<rect x="3" y="9" width="18" height="6" rx="1"/><path d="M6 12h4M18 9v6"/>',
  cooling: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="2"/><path d="M12 10c-1-3 1-5 3-4.5M14 12c3-1 5 1 4.5 3M12 14c1 3-1 5-3 4.5M10 12c-3 1-5-1-4.5-3"/>',
  psu: '<rect x="3" y="6" width="18" height="12" rx="1.5"/><circle cx="12" cy="12" r="3.5"/><path d="M12 9.5v5M9.5 12h5"/>',
  case: '<rect x="6" y="3" width="12" height="18" rx="1.5"/><rect x="8.5" y="6" width="7" height="9" rx=".5"/><circle cx="12" cy="18" r=".8"/>',
  os: '<rect x="3" y="4" width="18" height="13" rx="1.5"/><path d="M8 21h8M12 17v4"/>',
  look: '<path d="M12 3l2.6 5.6L20 9.4l-4 4.1.9 5.8L12 16.6 7.1 19.3l.9-5.8-4-4.1 5.4-.8z"/>',
  extras: '<circle cx="12" cy="12" r="8"/><path d="M12 8v8M8 12h8"/>',
};
const svg = (d, s = 22) => `<svg viewBox="0 0 24 24" width="${s}" height="${s}" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const HARDWARE = ['gpu', 'cpu', 'mobo', 'ram', 'cooling', 'storage', 'psu', 'case'];
const GROUPS = [['hardware', t('cx.hardware', 'Hardware'), HARDWARE], ['personal', t('cx.personal', 'Personalization'), ['look']], ['software', t('cx.software', 'Software'), ['os']], ['accessories', t('cx.accessories', 'Accessories'), ['extras']]];
const TITLE = { look: () => t('cx.look2', 'Lighting, cables & glass'), extras: () => t('cfg.extrasStep', 'Fans & accessories') };
const titleOf = k => (TITLE[k] ? TITLE[k]() : stepName(k));
const HELP = { gpu: ['Which graphics card is right for you?', 'shop.html?cat=gaming-pcs&help=1'], cpu: ['Which processor is right for you?', 'shop.html?cat=processors'],
  mobo: ['Which motherboard fits?', 'shop.html?cat=motherboards'], ram: ['How much memory do you need?', 'shop.html?cat=memory'], storage: ['Which SSD should you choose?', 'shop.html?cat=storage'],
  cooling: ['Air or liquid cooling?', 'shop.html?cat=cooling'], psu: ['How many watts do you need?', 'shop.html?cat=power-supplies'], case: ['Which case fits your parts?', 'shop.html?cat=cases'] };
// Filter tabs per section: [label, predicate]
const gpuFam = p => { const c = p.chip || p.name; return /PRO|Ada/.test(c) ? 'RTX PRO' : /RX\s?9/.test(c) ? 'Radeon' : (c.match(/RTX\s?[45]0[6-9]0/) || [''])[0].replace(/RTX\s?/, 'RTX ') || 'Other'; };
const TABS = {
  gpu: () => [...new Set(PARTS.gpu.map(gpuFam))].sort().map(f => [f.replace(/^RTX (50[67]0)$/, 'RTX $1 / Ti'), p => gpuFam(p) === f]),
  cpu: () => [['AMD', p => p.brand === 'AMD'], ['Intel', p => p.brand === 'Intel'], ['X3D', p => /X3D/.test(p.name)], ['Core Ultra', p => /Ultra/.test(p.name)]],
  mobo: () => [...new Set(PARTS.mobo.map(p => p.socket))].map(s => [s, p => p.socket === s]),
  ram: () => [...new Set(PARTS.ram.map(p => p.type))].map(s => [s, p => p.type === s]),
  storage: () => [['PCIe 5.0', p => p.gen === 5], ['PCIe 4.0', p => p.gen === 4 && p.iface !== 'SATA'], ['SATA', p => p.iface === 'SATA'], ['4 TB +', p => p.capacity >= 4]],
  cooling: () => [['Air', p => p.type === 'air'], ['Liquid', p => p.type === 'aio'], ['360 mm +', p => (p.rad || 0) >= 360]],
  psu: () => [['< 850 W', p => p.watt < 850], ['850–1000 W', p => p.watt >= 850 && p.watt <= 1000], ['1200 W +', p => p.watt >= 1200], ['SFX', p => /SFX/.test(p.form)]],
  case: () => [['E-ATX', p => p.forms.includes('E-ATX')], ['ATX', p => p.forms.includes('ATX')], ['Micro-ATX', p => p.forms.includes('mATX') && !p.forms.includes('ATX')], ['Mini-ITX', p => p.forms.length === 1 && p.forms[0] === 'ITX']],
};
const PAGE = 8;
const UI = {};
// each list opens on the tab of the part already in the build (owner, 2026-11-28: "don't open on All"), compatible parts only
const tabOf = k => { const p = part(k, build[k]); return (p && (TABS[k]?.() || []).find(([, test]) => test(p))?.[0]) || 'all'; };
const ui = k => (UI[k] ||= { tab: tabOf(k), q: '', compat: true, view: 'list', shown: PAGE });
const xui = { group: '', q: '', shown: PAGE };

// ── Workstations (owner, 2026-11-28): the same builder, titled "Workstation configurator", workstation presets first.
//    The real case photo option is gone (owner, 2026-11-30: "I don't like the real case photo option, I like the 3D model"):
//    every build shows the live 3D model, in the build card on the right, in the case's own colour.
const isWork = () => byId(presetId)?.cat === 'workstations';

// ── 3D preview in the build card ────────────────────────────────────────────
let stage = null, current = q.get('step') || 'gpu';
import('./pc3d.js?v=5ac0d30fa3')
  .then(m => m.createStage($('#cfg-canvas'), { mode: 'config', accent: look.accent, glyph: look.glyph, config: config3D(), yaw: -.55 }))
  // the stage takes a moment to start (fonts, WebGL): whatever was chosen meanwhile is applied as soon as it is there,
  // so the model never keeps the colour of the build it opened with
  .then(s => { stage = s; apply3D(); stage.focus(HARDWARE.includes(current) ? current : null); })
  .catch(err => console.warn('3D preview unavailable', err));
document.addEventListener('visibilitychange', () => stage && (document.hidden ? stage.pause() : stage.resume()));
// the exact build: case size, every part's own colour, the PSU and the drive, and the sleeved cables' colour
function config3D() { return { ...buildTo3D(build), exact: true, cables: look.cables }; }
const apply3D = () => stage?.setConfig({ ...config3D(), accent: look.accent, glyph: look.glyph });

// ── Messages ────────────────────────────────────────────────────────────────
const MSG = {
  socket: ['cfg.e.socket', '{cpu} needs an {a} motherboard — this board is {b}.'], memtype: ['cfg.e.memtype', 'This board takes {b} memory, not {a}.'],
  memslots: ['cfg.e.memslots', 'This kit has {a} sticks but the board has {b} slots.'], memmax: ['cfg.e.memmax', '{a} GB is more than this board supports ({b} GB).'],
  form: ['cfg.e.form', 'A {a} motherboard does not fit the {b}.'], gpulen: ['cfg.e.gpulen', 'This card is {a} mm long; the chassis fits up to {b} mm.'],
  coolsock: ['cfg.e.coolsock', 'This cooler has no mounting kit for {a}.'], radfit: ['cfg.e.radfit', 'A {a} mm radiator does not fit — this chassis takes up to {b} mm.'],
  coolheight: ['cfg.e.coolheight', 'This cooler is {a} mm tall; chassis clearance is {b} mm.'], coolweak: ['cfg.e.coolweak', 'Rated for about {a} W, but the CPU can draw {b} W — expect throttling.'],
  psuform: ['cfg.e.psuform', 'An {a} power supply does not fit; this chassis takes {b}.'], psulow: ['cfg.e.psulow', '{a} W is below the estimated load of {b} W.'],
  psurec: ['cfg.e.psurec', '{a} W works, but we recommend {b} W for headroom.'], gen5: ['cfg.e.gen5', 'This PCIe 5.0 drive will run at PCIe 4.0 speed on the {b}.'],
  norad: ['cfg.e.norad', 'This chassis has no radiator mounts — choose an air cooler or another case.'],
  psuadapter: ['cfg.e.psuadapter', 'An {a} power supply needs an SFX-to-ATX bracket in this {b} case — please verify.'],
  verify: ['cfg.e.verify', 'Requires verification: we could not confirm the {what}. Check the manufacturer spec sheet before ordering.'],
};
const issueText = e => t(MSG[e.code][0], MSG[e.code][1], e.params);
const shortName = (k, id) => nameOf(part(k, id));
const words = s => String(s || '').toLowerCase().split(/\s+/).filter(Boolean);
const matches = (qq, p, k) => { const hay = `${p.brand} ${p.name} ${partSpec(k, p)}`.toLowerCase(); return words(qq).every(w => hay.includes(w)); };

// ── Left menu ───────────────────────────────────────────────────────────────
function renderNav(res) {
  const bad = new Set(res.errors.map(e => e.step)), warn = new Set(res.warnings.map(w => w.step));
  const done = HARDWARE.filter(k => build[k] && !bad.has(k)).length;
  $('[data-cx-nav]').innerHTML = `<div class="cx-progress"><span class="cx-ring" style="--p:${done / HARDWARE.length}"><b>${done}</b><small>/${HARDWARE.length}</small></span>
      <span><b>${res.errors.length ? t('cx.fix', 'Needs attention') : t('cx.ready', 'Ready to build')}</b><small>${t('cx.parts', '{a} of {b} parts compatible', { a: done, b: HARDWARE.length })}</small></span></div>
    ${GROUPS.map(([g, label, keys]) => `<div class="cx-group"><span class="cx-group-h">${svg('<path d="M6 4l12 8-12 8z"/>', 14)}${label}</span><ul>${keys.map(k =>
      `<li><a href="#cx-${k}" data-nav="${k}" class="${k === current ? 'on' : ''} ${bad.has(k) ? 'bad' : warn.has(k) ? 'warn' : ''}">${svg(ICONS[k], 18)}<span>${titleOf(k)}</span><i></i></a></li>`).join('')}</ul></div>`).join('')}`;
}

// ── Centre sections ─────────────────────────────────────────────────────────
function sectionShell(k, inner, extra = '') {
  const help = HELP[k];
  return `<section class="cx-sec" id="cx-${k}" data-sec="${k}"><header class="cx-sec-h"><span class="cx-sec-ic">${svg(ICONS[k], 30)}</span><h2>${titleOf(k)}</h2>
    ${help ? `<a class="cx-help" href="${help[1]}">${t('cx.help.' + k, help[0])}</a>` : ''}${extra}</header>${INFO[k] ? `<p class="cx-sec-info">${INFO[k]}</p>` : ''}<div class="cx-panel">${inner}</div></section>`;
}
function partSection(k, res) {
  const u = ui(k), sel = part(k, build[k]), tabs = TABS[k]?.() || [];
  const tabRow = `<div class="cx-tabs" role="tablist"><button role="tab" aria-selected="${u.tab === 'all'}" data-tab="${k}:all">${t('cx.all', 'All')}</button>${tabs.map(([l]) => `<button role="tab" aria-selected="${u.tab === l}" data-tab="${k}:${esc(l)}">${esc(l)}</button>`).join('')}
    <span class="cx-tabs-tools"><input type="search" data-opt-q="${k}" value="${esc(u.q)}" placeholder="${t('cx.search', 'Search')}" aria-label="${t('cx.search', 'Search')} ${titleOf(k)}">
    <label class="cx-compat"><input type="checkbox" data-opt-compat="${k}" ${u.compat ? 'checked' : ''}><span>${t('cx.compat', 'Compatible')}</span></label>
    <button class="cx-view${u.view === 'list' ? ' on' : ''}" data-view="${k}:list" aria-label="${t('cx.list', 'List view')}">${svg('<path d="M8 6h13M8 12h13M8 18h13M3 6h1M3 12h1M3 18h1"/>', 18)}</button>
    <button class="cx-view${u.view === 'grid' ? ' on' : ''}" data-view="${k}:grid" aria-label="${t('cx.grid', 'Grid view')}">${svg('<rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/>', 18)}</button></span></div>`;
  return sectionShell(k, `${tabRow}<div class="cx-body"><div class="cx-hero" data-hero="${k}">${heroHTML(k, sel)}</div><div class="cx-opts ${u.view}" data-opts="${k}" role="radiogroup" aria-label="${titleOf(k)}"></div></div><div data-opts-more="${k}"></div>`);
}
function heroHTML(k, p) {
  if (!p) return '';
  const m = mediaOf(k, p), prod = productOf(k, p);
  return `<div class="cx-hero-media${k === 'os' ? ' cx-hero-os' : ''}">${k === 'os' ? osMark(p.id, 120) : m ? mediaHTML(m, { size: 420, alt: nameOf(p) }) : ''}</div><p class="cx-hero-name">${esc(nameOf(p))}</p><p class="cx-hero-spec">${esc(partSpec(k, p))}</p>
    ${prod ? `<a class="cx-hero-link" href="product.html?id=${encodeURIComponent(prod.id)}" target="_blank" rel="noopener">${t('cx.details', 'Full details')} ↗</a>` : ''}`;
}
function rowHTML(k, p, res, sel) {
  const on = p.id === build[k], issue = on ? res.errors.find(e => e.step === k) : optionIssue(build, k, p.id);
  const d = p.price - (sel?.price || 0), prod = productOf(k, p);
  return `<div class="cx-opt${on ? ' on' : ''}${issue ? ' dim' : ''}" role="radio" aria-checked="${on}" tabindex="0" data-step="${k}" data-id="${esc(p.id)}">
    <span class="cx-radio" aria-hidden="true"></span>
    <span class="cx-thumb${k === 'os' ? ' cx-thumb-os' : ''}">${k === 'os' ? osMark(p.id, 40) : ui(k).view === 'grid' && mediaOf(k, p) ? mediaHTML(mediaOf(k, p), { size: 260, alt: '', box: CARD_BOX }) : ''}</span>
    <span class="cx-opt-main"><b>${esc(nameOf(p))}</b><small>${esc(partSpec(k, p))}${needsVerify(p) ? ` · <em class="cx-verify">${t('cfg.verifyBadge', 'Specs to verify')}</em>` : ''}${p.src === 'catalog' ? ` · ${stockLabel(p.stock || 'ask')}` : ''}</small>
      ${issue ? `<small class="cx-warn">⚠ ${esc(issueText(issue))}</small>` : ''}</span>
    ${prod ? `<a class="cx-info" href="product.html?id=${encodeURIComponent(prod.id)}" target="_blank" rel="noopener" aria-label="${t('cx.info', 'Product details')}" data-stop>i</a>` : '<span></span>'}
    <span class="cx-delta">${on ? `<span class="cx-sel">${t('cfg.selected', 'Selected')}</span>` : `${d >= 0 ? '+' : '−'} <span data-price="${Math.abs(d)}">${money(Math.abs(d))}</span>`}</span></div>`;
}
function renderOpts(k, res = checkBuild(build)) {
  const box = $(`[data-opts="${k}"]`); if (!box) return;
  const u = ui(k), sel = part(k, build[k]), tab = (TABS[k]?.() || []).find(([l]) => l === u.tab);
  let list = PARTS[k].filter(p => (!tab || tab[1](p)) && (!u.q || matches(u.q, p, k)));
  if (u.compat) list = list.filter(p => p.id === build[k] || !optionIssue(build, k, p.id));
  list.sort((a, b) => (b.id === build[k]) - (a.id === build[k]) || a.price - b.price);
  box.className = `cx-opts ${u.view}`;
  box.innerHTML = list.slice(0, u.shown).map(p => rowHTML(k, p, res, sel)).join('') || `<p class="muted small cx-empty">${t('cfg.noMatch', 'No options match. Clear the search or filters.')}</p>`;
  $(`[data-opts-more="${k}"]`).innerHTML = list.length > u.shown ? `<button class="cx-showmore" data-more-opts="${k}">${t('cx.showMore', 'Show {n} more', { n: Math.min(PAGE * 2, list.length - u.shown) })} <small>(${list.length - u.shown})</small></button>` : '';
  hydrateMedia(box); refreshPrices(box);
}
// "Start from" lists only the Egyptian gaming PCs (owner, 2026-11-30: "don't show workstations and don't show the AK
// servers, just loop in only the Egyptian models"); a workstation opened from its own page stays listed first so the
// menu still names the build on screen.
const EGYPT = ['anubis', 'osiris', 'horus', 'bastet', 'amun'];   // cheapest first (lineup.js SERIES_ORDER, 2026-12-02)
// "Start from" (owner, 2026-11-30: "choose a better one"): a picker in the build card instead of a plain select — each
// series with its glyph, each model with its graphics card, processor and price; the gaming builder lists the Egyptian
// series, the workstation builder its own workstations (AK5 · AK7 · AK9 · AKX · Thoth). It opens in place, so it never
// hides behind the card's edge.
let startOpen = false;
const cpuShort = c => fullName(c).replace(/^(AMD|Intel)\s+/, '').replace(/\s+(Desktop\s+)?Processor.*$/i, '').replace(/\s*\(.*$/, '').replace(/,.*$/, '');
function startGroups() {
  if (isWork()) { const seen = []; PRESETS.filter(p => p.cat === 'workstations').forEach(p => { if (!seen.includes(p.series)) seen.push(p.series); }); return seen.sort((a, b) => /^ak/.test(b) - /^ak/.test(a)); }
  const mine = byId(presetId)?.series;
  return [...(mine && !EGYPT.includes(mine) ? [mine] : []), ...EGYPT.filter(k => SERIES[k])];
}
function renderStart() {
  const box = $('[data-start]'); if (!box) return;
  const cur = byId(presetId), ser = SERIES[cur?.series] || {};
  const g = k => (SERIES[k]?.glyph ? glyph(SERIES[k].glyph, { size: 18, stroke: 1.4 }) : svg(ICONS.case, 18));
  const spec = p => { const b = p.build || {}, gp = part('gpu', b.gpu), cp = part('cpu', b.cpu); return [gp && `${gp.n > 1 ? `${gp.n} × ` : ''}${gp.chip || ''}`.trim(), cp && cpuShort(cp)].filter(Boolean).join(' · '); };
  box.innerHTML = `<button type="button" class="cx-start-btn" data-start-toggle aria-expanded="${startOpen}" aria-controls="cx-start-pop">
      <span class="cx-start-ic">${g(cur?.series)}</span><span class="cx-start-t"><small>${t('cfg.start', 'Start from')}</small><b>${esc(cur?.name || '')}</b></span>
      <span class="cx-start-n">${esc(L(ser, 'name') || '')}</span>${svg('<path d="M6 9l6 6 6-6"/>', 18)}</button>
    <div class="cx-start-pop" id="cx-start-pop" role="listbox" aria-label="${t('cfg.start', 'Start from')}" ${startOpen ? '' : 'hidden'}>
      ${startGroups().map(k => { const list = PRESETS.filter(p => p.series === k); return list.length ? `<div class="cx-start-g"><p class="cx-start-gh">${g(k)}<b>${esc(L(SERIES[k], 'name'))}</b></p>
        ${list.map(p => `<button type="button" role="option" class="cx-start-o" aria-selected="${p.id === presetId}" data-start-pick="${p.id}"><span><b>${esc(p.name)}</b><small>${esc(spec(p))}</small></span>
          <em>${p.price != null ? `<span data-price="${p.price}">${money(p.price)}</span>` : ''}</em></button>`).join('')}</div>` : ''; }).join('')}
    </div>`;
  refreshPrices(box);
}
function pickStart(id) {
  startOpen = false; if (!byId(id)?.build) return;
  loadPreset(id); look = lookDefaults(); extras = {}; for (const k in UI) delete UI[k]; render(); apply3D();
  const order = ['mobo', 'cpu', 'ram', 'gpu', 'cooling', 'psu', 'case'];   // the new build comes together on the model
  stage?.install(order, { gap: .2 }); order.forEach((k, i) => equip(PITCH[k] ?? .5, i * .2));
  toast(t('cx.loaded', 'Loaded: {name}', { name: presetName() }));
}
function lookSection() {
  // the pump glyph is picked under the 3D model (renderGlyphs), not here (owner, 2026-11-30: "for the customer's fun, not in the builder")
  return sectionShell('look', `<div class="cx-look"><div><span class="cx-label">${t('cfg.light', 'Lighting')}</span><div class="dots">${Object.entries(ACCENT_HEX).map(([k, c]) => `<button class="dot" style="--c:${c}" data-accent="${k}" aria-pressed="${k === look.accent}" aria-label="${k}"></button>`).join('')}</div></div></div>
    ${Object.entries(PERSONAL).map(([k, d]) => `<div class="cx-pers"><span class="cx-label">${d.label()}</span><div class="cx-pers-opts" role="radiogroup" aria-label="${esc(d.label())}">${d.opts.map(([v, l, price]) =>
      `<button type="button" class="cx-pers-opt" role="radio" aria-checked="${look[k] === v}" data-pers="${k}:${v}"><b>${esc(l())}</b><small>${price ? `+ <span data-price="${price}">${money(price)}</span>` : t('cfg.included', 'Included')}</small></button>`).join('')}</div>
      ${k === 'engrave' ? `<input class="cx-pers-text" data-engrave-text maxlength="16" placeholder="${t('cfg.engT', 'Name or gamertag (16 letters)')}" value="${esc(look.text)}" ${look.engrave === 'name' ? '' : 'hidden'}>` : ''}</div>`).join('')}`);
}
function osSection(res) {
  const sel = part('os', build.os);
  return sectionShell('os', `<div class="cx-opts list" role="radiogroup">${PARTS.os.map(p => rowHTML('os', p, res, sel)).join('')}</div>`);
}
function extrasSection() {
  return sectionShell('extras', `<div class="cx-tabs"><button aria-selected="${!xui.group}" data-xgroup="">${t('cx.all', 'All')}</button>${Object.entries(EXTRA_KINDS).map(([k, v]) => `<button aria-selected="${xui.group === k}" data-xgroup="${k}">${esc(v)}</button>`).join('')}
    <span class="cx-tabs-tools"><input type="search" data-x-q value="${esc(xui.q)}" placeholder="${t('cx.search', 'Search')}" aria-label="${t('cx.search', 'Search')}"></span></div>
    <div class="cx-xsel" data-extras-selected></div><div class="cx-opts grid" data-extras-browse></div><div data-extras-more></div>`);
}
function renderExtras() {
  const sel = $('[data-extras-selected]'), box = $('[data-extras-browse]'); if (!sel || !box) return;
  sel.innerHTML = Object.entries(extras).map(([id, n]) => { const p = part('extras', id); return p ? `<div class="cx-xrow"><span>${esc(nameOf(p))}</span><span class="qty"><button data-x-dec="${esc(id)}" aria-label="−">−</button><b>${n}</b><button data-x-inc="${esc(id)}" aria-label="+">+</button><button data-x-rm="${esc(id)}" aria-label="${t('cfg.remove', 'Remove')}">${ICON.trash}</button></span><span data-price="${p.price * n}">${money(p.price * n)}</span></div>` : ''; }).join('');
  const list = PARTS.extras.filter(p => !extras[p.id] && (!xui.group || p.kind === xui.group) && (!xui.q || matches(xui.q, p, 'extras'))).sort((a, b) => a.price - b.price);
  box.innerHTML = list.slice(0, xui.shown).map(p => { const prod = byId(p.id); return `<div class="cx-opt" role="button" tabindex="0" data-x-add="${esc(p.id)}"><span class="cx-radio plus" aria-hidden="true">+</span>
    <span class="cx-thumb">${prod?.media ? mediaHTML(prod.media, { size: 260, alt: '', box: CARD_BOX }) : ''}</span><span class="cx-opt-main"><b>${esc(nameOf(p))}</b><small>${esc(partSpec('extras', p))}</small></span><span></span>
    <span class="cx-delta">+ <span data-price="${p.price}">${money(p.price)}</span></span></div>`; }).join('');
  $('[data-extras-more]').innerHTML = list.length > xui.shown ? `<button class="cx-showmore" data-more-x>${t('cx.showMore', 'Show {n} more', { n: Math.min(PAGE * 2, list.length - xui.shown) })}</button>` : '';
  hydrateMedia(box); refreshPrices(sel); refreshPrices(box);
}

// ── Summary ─────────────────────────────────────────────────────────────────
let lastTotal = null, fullSpec = false;
function renderSummary(res) {
  const all = [...res.errors.map(e => [e, 'err']), ...res.warnings.map(w => [w, w.code === 'verify' ? 'verify' : 'warn'])], blocked = res.errors.length > 0;
  const bi = $('[data-burnin]'); if (bi) bi.innerHTML = BURNIN();
  $('[data-issues]').innerHTML = !all.length ? `<div class="compat-ok">${ICON.check}<span>${t('cfg.ok', 'Every part is compatible. Ready to build.')}</span></div>`
    : `<div class="issues">${all.map(([e, k]) => `<div class="issue ${k === 'err' ? '' : 'warn'} ${k === 'verify' ? 'verify' : ''}"><strong>${k === 'err' ? '✕' : k === 'verify' ? '?' : '◆'} ${titleOf(e.step)}</strong><span>${esc(issueText(e))}</span>
      ${e.fix?.length ? `<div class="fixes"><span class="muted small">${t('cfg.try', 'One-click fix')}:</span>${e.fix.map(f => `<button data-fix="${f.cat}:${f.id}">${esc(shortName(f.cat, f.id))} · ${money(part(f.cat, f.id).price)}</button>`).join('')}</div>` : ''}</div>`).join('')}</div>`;
  const psu = part('psu', build.psu);
  $('[data-power]').innerHTML = `<div class="power"><div style="display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap;font-size:13px"><span>${t('cfg.load', 'Estimated load')}: <b>${res.power.est} W</b></span><span>${t('cfg.rec', 'Recommended')}: <b>${res.power.rec} W</b> · PSU ${psu.watt} W</span></div>
    <div class="power-bar" style="--p:${Math.min(1, res.power.est / psu.watt)};--r:${Math.min(1, res.power.rec / psu.watt)}"><i></i><b></b></div></div>`;
  const keys = HARDWARE.slice(0, 3);   // the rest is in the full specification sheet
  $('[data-conf]').innerHTML = keys.map(k => `<dt>${titleOf(k)}</dt><dd>${esc(shortName(k, build[k]))}</dd>`).join('');
  $('[data-full-spec]').textContent = t('cfg.fullSpec', 'Full specification');
  const delta = buildPrice(build) - buildPrice(presetBuild()), xt = extrasTotal(), m = market(), tt = totals(total());
  $('[data-summary]').innerHTML = `<dl class="totals"><dt>${t('cfg.base', 'Base build')} · ${esc(presetName())}</dt><dd>${money(presetPrice())}</dd>
    <dt>${t('cfg.changes', 'Your changes')}</dt><dd>${delta ? `${delta > 0 ? '+' : '−'}${money(Math.abs(delta))}` : '—'}</dd>
    <dt>${t('cfg.extras', 'Fans & accessories')}</dt><dd data-extras-total>${xt ? `+${money(xt)}` : '—'}</dd>
    ${persTotal() ? `<dt>${t('cx.personal', 'Personalization')}</dt><dd>+${money(persTotal())}</dd>` : ''}
    <dt>${t('pdp.wty', 'Warranty')} · ${yearsTxt(wtyYears)}</dt><dd>${wtyPrice() ? `+${money(wtyPrice())}` : t('why.wtyFree', 'Free')}</dd>
    <dt>${t('cart.ship', 'Delivery')}</dt><dd>${tt.ship ? money(tt.ship) : t('cart.freeShort', 'Free')}</dd></dl><p class="muted small">${taxNote()}</p>`;
  const wb = $('[data-cfg-wty]'); if (wb) { if (!wb.firstChild) wb.innerHTML = wtyGroupHTML('cx-wty'); renderWty(wb, pcTotal(), wtyYears); }
  $('[data-tabby]').textContent = m.tabby ? t('cart.tabby', 'or 4 interest-free payments of {x} with Tabby', { x: money(tt.total / 4, { tax: false }) }) : '';
  for (const el of [$('[data-total]'), $('[data-bar-total]'), $('[data-st-total]')].filter(Boolean)) { if (lastTotal != null) el.dataset.val = lastTotal; animateNumber(el, tt.total, v => money(v, { tax: false })); }
  if (lastTotal != null && lastTotal !== tt.total && !reduceMotion) { const pr = $('.cx-price'); pr.classList.remove('pulse'); void pr.offsetWidth; pr.classList.add('pulse'); }
  lastTotal = tt.total;
  $$('[data-add-build]').forEach(b => { b.disabled = blocked; });
  // only the label changes, so the light travelling the button's edge (motion.js starBorder) stays on it
  $$('.cx-buy .cx-buy-t').forEach(s => { s.innerHTML = blocked ? t('cfg.fix', 'Resolve compatibility to continue') : `${ICON.bag || ''}<span>${t('cx.buy', 'Buy')}</span>`; });
  $$('[data-cfg-name]').forEach(el => (el.textContent = buildName()));
  const kind = isWork() ? t('cfg.work', 'Workstation configurator') : t('cfg.eyebrow', 'PC builder');
  $$('.st-title small, .cx-sum-eyebrow, [data-cfg-kind]').forEach(el => (el.textContent = kind));
  document.title = `${buildName()} — ${kind} — ${BRAND.name}`;
}

// ── Full specification sheet (owner, 2026-11-28, after HYPERPC): the summary stays short; "Full specification" opens a
//    clean sheet of the whole build — hardware, personalization, software, accessories and service — like a spec paper
function openSpecSheet() {
  $('.ss')?.remove();
  const row = (ic, k, v, sub = '') => `<div class="ss-row"><span class="ss-k">${svg(ic, 18)}<span>${esc(k)}</span></span><span class="ss-v">${esc(v)}${sub ? `<small>${esc(sub)}</small>` : ''}</span></div>`;
  const group = (title, rows) => (rows.length ? `<section class="ss-g"><h3>${esc(title)}</h3>${rows.join('')}</section>` : '');
  const accentName = look.accent[0].toUpperCase() + look.accent.slice(1);
  const hw = HARDWARE.map(k => { const p = part(k, build[k]); return row(ICONS[k], titleOf(k), shortName(k, build[k]), p ? partSpec(k, p) : ''); });
  const pers = [row(ICONS.look, t('cfg.light', 'Lighting'), accentName), row(ICONS.look, t('cfg.glyph', 'Pump glyph'), look.glyph[0].toUpperCase() + look.glyph.slice(1)),
    ...Object.keys(PERSONAL).map(k => { const o = persOpt(k, look[k]); return row(ICONS.look, PERSONAL[k].label(), o[1]() + (k === 'engrave' && look.engrave === 'name' && look.text ? ` “${look.text}”` : ''), o[2] ? `+ ${money(o[2])}` : t('cfg.included', 'Included')); })];
  const sw = [row(ICONS.os, titleOf('os'), shortName('os', build.os))];
  const acc = Object.entries(extras).map(([id, n]) => row(ICONS.extras, `${n}×`, nameOf(part('extras', id))));
  const svc = [row(ICONS.look, t('pdp.wty', 'Warranty'), yearsTxt(wtyYears), wtyPrice() ? `+ ${money(wtyPrice())}` : t('why.wtyFree', 'Free')),
    row(ICONS.case, t('cfg.assembly', 'Assembly'), t('cfg.assemblyV', 'Hand-built by one technician, cable-managed, burn-in tested'))];
  document.body.insertAdjacentHTML('beforeend', `<div class="ss" role="dialog" aria-modal="true" aria-label="${esc(t('cfg.fullSpec', 'Full specification'))}">
    <div class="ss-panel"><header class="ss-head"><div><p class="eyebrow">${esc(t('cfg.fullSpec', 'Full specification'))}</p><h2>${esc(buildName())}</h2></div>
      <button type="button" class="ss-x" data-ss-close aria-label="${esc(t('kg.min', 'Close'))}">${ICON.close}</button></header>
      ${group(t('cx.hardware', 'Hardware'), hw)}${group(t('cx.personal', 'Personalization'), pers)}${group(t('cx.software', 'Software'), sw)}${group(t('cx.accessories', 'Accessories'), acc)}${group(t('cfg.service', 'Service'), svc)}
      <footer class="ss-foot"><span>${esc(t('cfg.total', 'Total'))}</span><b>${money(totals(total()).total, { tax: false })}</b></footer></div></div>`);
  const sheet = $('.ss'); requestAnimationFrame(() => sheet.classList.add('in'));
  const close = () => { sheet.classList.remove('in'); setTimeout(() => sheet.remove(), 300); removeEventListener('keydown', esc_); };
  const esc_ = e => { if (e.key === 'Escape') close(); };
  addEventListener('keydown', esc_);
  sheet.addEventListener('click', e => { if (e.target === sheet || e.target.closest('[data-ss-close]')) close(); });
  sheet.querySelector('[data-ss-close]').focus();
}

// ── Render all ──────────────────────────────────────────────────────────────
// The pump glyph, picked under the 3D model just for fun (owner, 2026-11-30: "add it down the 3D model for customer
// entertainment, not in the builder"): it lights up on the pump in the model; it costs nothing.
// No caption, every glyph in one row (owner, 2026-11-30: "remove the word, all in one row").
function renderGlyphs() {
  const row = $('[data-glyph-row]'); if (!row) return;
  row.setAttribute('role', 'radiogroup'); row.setAttribute('aria-label', t('cfg.glyph', 'Pump glyph'));
  row.innerHTML = Object.keys(GLYPHS).map(g => `<button type="button" class="glyph-dot" role="radio" data-glyph="${g}" aria-checked="${g === look.glyph}" aria-pressed="${g === look.glyph}" aria-label="${t('cfg.glyph', 'Pump glyph')}: ${g}" title="${g[0].toUpperCase() + g.slice(1)}">${glyph(g, { size: 17, stroke: 1.4 })}</button>`).join('');
}
function render() {
  const res = checkBuild(build);
  $('[data-cx-main]').innerHTML = [...HARDWARE.map(k => partSection(k, res)), lookSection(), osSection(res), extrasSection()].join('');
  HARDWARE.forEach(k => renderOpts(k, res)); renderExtras();
  renderNav(res); renderSummary(res); renderSaved(); renderStudio(res); renderGlyphs(); renderStart();
  hydrateMedia($('[data-cx-main]')); refreshPrices();
  history.replaceState(null, '', `?${shareQuery()}`);
  observeSections();
}
// Partial update after a choice: keeps scroll position and animations smooth.
function refresh(changed) {
  const res = checkBuild(build);
  HARDWARE.forEach(k => renderOpts(k, res));
  if (changed && $(`[data-hero="${changed}"]`)) { const h = $(`[data-hero="${changed}"]`); h.innerHTML = heroHTML(changed, part(changed, build[changed])); h.classList.remove('swap'); void h.offsetWidth; h.classList.add('swap'); hydrateMedia(h); }
  if (changed === 'os') { const box = $('#cx-os .cx-opts'); box.innerHTML = PARTS.os.map(p => rowHTML('os', p, res, part('os', build.os))).join(''); refreshPrices(box); }
  renderExtras(); renderNav(res); renderSummary(res); renderSaved(); renderStudio(res);
  history.replaceState(null, '', `?${shareQuery()}`);
}

// Scroll spy: the section crossing the middle of the screen is the one being configured — the menu marks it and the
// 3D model turns to that part (owner, 2026-11-30: "follow 3D"). A thin band in the middle works for every section
// height (the old ratio test never fired for a section taller than the band, so the model stayed on the graphics card).
let spy, reveal;
function observeSections() {
  spy?.disconnect(); reveal?.disconnect();
  reveal = new IntersectionObserver(entries => entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); reveal.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
  spy = new IntersectionObserver(entries => entries.forEach(e => {
    if (!e.isIntersecting || mode !== 'custom') return;
    current = e.target.dataset.sec;
    $$('[data-nav]').forEach(a => a.classList.toggle('on', a.dataset.nav === current));
    stage?.focus(HARDWARE.includes(current) ? current : null);
  }), { threshold: 0, rootMargin: '-46% 0px -52% 0px' });
  $$('.cx-sec').forEach(s => { reveal.observe(s); spy.observe(s); });
}

// ── Save · Load · Send (owner, 2026-11-30, after HYPERPC: "Save … a paper like a quote PDF with the specs", "Load … he can
//    put the SKU number we did or another detail", "Send … a form: hey {his name}, thanks for asking a quote … it goes to
//    our inbox"). The shop keeps each configuration under a number (backend/configs.py), so it loads anywhere.
const EN = k => STEPS.find(s => s.id === k)?.en || ({ os: 'Operating system' })[k] || k;
const cap = s => (s ? s[0].toUpperCase() + s.slice(1) : '');
// the build as plain lines (English, for the PDF and the quotation): [section, part, details]
function specLines() {
  const hw = HARDWARE.map(k => { const p = part(k, build[k]); return [EN(k), shortName(k, build[k]), p ? partSpec(k, p) : '']; });
  const pers = [['Lighting', cap(look.accent), ''], ['Pump glyph', cap(look.glyph), ''],
    ...Object.keys(PERSONAL).map(k => { const o = persOpt(k, look[k]); return [PERSONAL[k].label(), o[1]() + (k === 'engrave' && look.engrave === 'name' && look.text ? ` "${look.text}"` : ''), o[2] ? `+ AED ${o[2]}` : 'Included']; })];
  const acc = Object.entries(extras).map(([id, n]) => ['Accessory', `${n} x ${nameOf(part('extras', id))}`, '']);
  return [...hw, [EN('os'), shortName('os', build.os), ''], ...pers, ...acc, ['Warranty', yearsTxt(wtyYears), wtyPrice() ? `+ ${money(wtyPrice(), { tax: false })}` : 'Included'],
    ['Assembly', 'Hand-built by one technician', 'Cable-managed, 24-hour burn-in tested']];
}
const cfgPayload = () => ({ query: shareQuery(), name: buildName(), total: totals(total()).total, currency: 'AED', market: market().code || 'AE', lines: specLines() });
let lastSaved = { query: '', number: '' };
async function cfgNumber() {   // the configuration's number on the shop (the same build keeps the same number)
  const q = shareQuery();
  if (lastSaved.query === q && lastSaved.number) return lastSaved.number;
  if (!REMOTE) return '';
  const r = await fetch(API_BASE + 'store/configs', { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(cfgPayload()) });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(j.error || t('cfg.saveFail', 'The configuration could not be saved on the shop.'));
  lastSaved = { query: q, number: j.number }; return j.number;
}
async function who() {   // the signed-in customer (shopper.js), or null
  try { const sh = await import('./shopper.js?v=5ac0d30fa3'); await sh.init(); return sh.state.account; } catch { return null; }
}

// The PDF quotation: the brand, the build's picture from the 3D model, every part with its details, the price breakdown
async function quotePDF(number, acc) {
  const { createPDF } = await import('./quotepdf.js?v=5ac0d30fa3');
  const d = createPDF(), PW = d.PW, L = 40, R = PW - 40, tt = totals(total()), m = market();
  const plainMoney = v => money(v, { tax: false }).replace(/\s+/g, ' ');
  d.rect(0, 0, PW, 92, { fill: '#0B0C0E' }); d.rect(0, 92, PW, 4, { fill: '#B7F34A' });
  d.text(L, 46, BRAND.name || 'GILTRO', { size: 26, bold: true, color: '#F2F0EA' });
  d.text(L, 66, 'Hand-built PCs · Dubai, UAE', { size: 9, color: '#B7F34A' });
  d.text(R, 40, 'CONFIGURATION QUOTE', { size: 11, bold: true, color: '#B7F34A', align: 'right' });
  d.text(R, 58, number ? `No. ${number}` : 'Saved configuration', { size: 10, color: '#F2F0EA', align: 'right' });
  d.text(R, 74, new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }), { size: 9, color: '#BBBBBB', align: 'right' });
  let y = 132;
  for (const ln of d.wrap(buildName(), 290, 19, true).slice(0, 2)) { d.text(L, y, ln, { size: 19, bold: true }); y += 23; }
  if (acc?.name) { d.text(L, y, `Prepared for ${acc.name}${acc.email ? ` · ${acc.email}` : ''}`, { size: 9.5, color: '#555555' }); y += 16; }
  // the price, line by line, beside the picture (one A4 page)
  const delta = buildPrice(build) - buildPrice(presetBuild()), rows = [[`Base build · ${presetName()}`, plainMoney(presetPrice())],
    ['Your changes', delta ? `${delta > 0 ? '+' : '-'}${plainMoney(Math.abs(delta))}` : '-'], ['Fans & accessories', extrasTotal() ? `+${plainMoney(extrasTotal())}` : '-'],
    ...(persTotal() ? [['Personalization', `+${plainMoney(persTotal())}`]] : []), [`Warranty · ${yearsTxt(wtyYears)}`, wtyPrice() ? `+${plainMoney(wtyPrice())}` : 'Free'],
    ['Delivery', tt.ship ? plainMoney(tt.ship) : 'Free']];
  y += 8;
  for (const [k, v] of rows) { d.text(L, y, d.wrap(k, 190, 9)[0], { size: 9, color: '#555555' }); d.text(320, y, v, { size: 9, align: 'right' }); y += 15; }
  d.line(L, y - 5, 320, y - 5, { color: '#111111', lw: 1 }); y += 20;
  d.text(L, y, 'Total', { size: 12, bold: true }); d.text(320, y, plainMoney(tt.total), { size: 20, bold: true, align: 'right' }); y += 15;
  d.text(320, y, m.incl ? 'VAT included' : 'Before any import duties of your country', { size: 8, color: '#777777', align: 'right' }); y += 10;
  // the 3D build on the right
  d.rect(345, 112, 210, 210, { fill: '#0B0C0E' });
  try { const snap = stage?.snapshot?.(); if (snap?.url) d.image(snap.url, snap.w, snap.h, 347, 114, 206, 206); } catch { /* no picture */ }
  d.rect(345, 112, 210, 210, { stroke: '#B7F34A', lw: .8 });
  // the full specification
  y = Math.max(y, 340) + 6;
  const C = [L, 152, 372], head = () => { d.rect(L, y, R - L, 20, { fill: '#F2F0EA' }); [['Component', C[0]], ['Selected', C[1]], ['Details', C[2]]].forEach(([h, x]) => d.text(x + 6, y + 13.5, h.toUpperCase(), { size: 7.5, bold: true, color: '#555555' })); y += 26; };
  head();
  for (const [sec, name, spec] of specLines()) {
    const a = d.wrap(name, 210, 9.5, true), b = d.wrap(spec, 175, 8.5), h = Math.max(a.length * 12, b.length * 11, 12) + 8;
    if (y + h > 770) { d.addPage(); y = 50; head(); }
    d.text(C[0] + 6, y + 9, sec, { size: 9, color: '#666666' });
    a.forEach((ln, i) => d.text(C[1] + 6, y + 9 + i * 12, ln, { size: 9.5, bold: true }));
    b.forEach((ln, i) => d.text(C[2] + 6, y + 9 + i * 11, ln, { size: 8.5, color: '#666666' }));
    y += h; d.line(L, y - 3, R, y - 3, { color: '#E6E3DA' });
  }
  // footer on the last page
  const f = 800;
  d.line(L, f - 16, R, f - 16, { color: '#E6E3DA' });
  d.text(L, f, `Valid for 7 days. Prices and stock are confirmed by our team when you order.${number ? ` Load it again any time: enter ${number} under Load.` : ''}`, { size: 7.5, color: '#666666' });
  d.text(L, f + 12, [BRAND.email, BRAND.phone, 'giltro.com'].filter(Boolean).join('  ·  '), { size: 7.5, color: '#666666' });
  d.save(`${(BRAND.name || 'GILTRO').replace(/\W+/g, '')}-${number || 'configuration'}.pdf`);
}
async function saveBuild(btn) {
  btn?.setAttribute('aria-busy', 'true');
  let number = '';
  try { number = await cfgNumber(); } catch (err) { toast(err.message); }
  try { await quotePDF(number, await who()); } catch (err) { console.error(err); toast(t('cfg.pdfFail', 'The PDF could not be made on this device.')); }
  btn?.removeAttribute('aria-busy');
  toast(number ? t('cfg.savedNo', 'Saved as {n} · your PDF quotation is downloading.', { n: number }) : t('cfg.savedToast', 'Build saved on this device.'));
}

// a dialog in the shop's look; returns the panel
function dialog(html, label) {
  $('.cfm')?.remove();
  document.body.insertAdjacentHTML('beforeend', `<div class="cfm" role="dialog" aria-modal="true" aria-label="${esc(label)}"><div class="cfm-panel">
    <button type="button" class="cfm-x" data-cfm-close aria-label="${esc(t('kg.min', 'Close'))}">${ICON.close}</button>${html}</div></div>`);
  const box = $('.cfm'); requestAnimationFrame(() => box.classList.add('in'));
  const close = () => { box.classList.remove('in'); setTimeout(() => box.remove(), 250); removeEventListener('keydown', key); };
  const key = e => { if (e.key === 'Escape') close(); };
  addEventListener('keydown', key);
  box.addEventListener('click', e => { if (e.target === box || e.target.closest('[data-cfm-close]')) close(); });
  box.close = close;
  setTimeout(() => box.querySelector('input')?.focus(), 60);
  return box;
}

// Load: a configuration number (CFG-…), a quotation number (Q-…), a PC's SKU (SKH-…) or name, or a configurator link
async function loadCode(raw) {
  const s = String(raw || '').trim();
  if (!s) throw new Error(t('cfg.ld.empty', 'Enter a configuration number, a PC model or its SKU.'));
  const link = s.match(/(?:configure\.html)?\?(b=[^#\s]+)/) || (s.startsWith('b=') ? [null, s] : null);
  if (link) { location.search = `?${link[1]}`; return 'reload'; }
  if (/^(cfg|q)?\s*-?\s*\d{2,7}$/i.test(s) && REMOTE) {
    const r = await fetch(`${API_BASE}store/configs/${encodeURIComponent(s.replace(/\s+/g, ''))}`, { credentials: 'same-origin' });
    if (r.ok) { const j = await r.json(); location.search = `?${j.query}`; return 'reload'; }
  }
  const low = s.toLowerCase(), id = low.replace(/^skh-/, '');
  const p = PRESETS.find(x => x.id === id || String(x.sku || '').toLowerCase() === low || x.name.toLowerCase() === low) || PRESETS.find(x => x.name.toLowerCase().includes(low));
  if (!p) throw new Error(t('cfg.ld.none', 'No configuration or PC has this number or name. Check it and try again.'));
  loadPreset(p.id); look = lookDefaults(); extras = {}; for (const k in UI) delete UI[k]; render(); apply3D();
  return p.name;
}
function openLoad() {
  const list = saved().slice(0, 4);
  const box = dialog(`<form data-cfm-load novalidate><h2>${t('cfg.ld.title', 'Load configuration')}</h2>
    <p class="cfm-lead">${t('cfg.ld.text', 'To load a saved configuration, enter its number below. You can also enter one of our PC models or its SKU, for example Osiris III or SKH-ANUBIS-2. Please note: prices and parts change over time, so an older number can load a slightly different build.')}</p>
    <label class="cfm-f"><span>${t('cfg.ld.label', 'Configuration number')} *</span><input name="code" autocomplete="off" placeholder="${t('cfg.ld.ph', 'Enter number')}" required></label>
    <p class="cfm-err" data-cfm-err hidden></p>
    <div class="cfm-actions"><button class="cfm-go">${t('cfg.ld.go', 'Load')}</button><a class="cfm-link" href="configure.html">${t('cfg.ld.new', 'Create new configuration')}</a></div>
    ${list.length ? `<div class="cfm-saved"><small>${t('cfg.ld.device', 'Saved on this device')}</small>${list.map((s, i) => `<button type="button" data-cfm-saved="${i}">${esc(s.name)}</button>`).join('')}</div>` : ''}</form>`, t('cfg.ld.title', 'Load configuration'));
  const f = $('[data-cfm-load]', box), err = $('[data-cfm-err]', box);
  f.addEventListener('submit', async e => {
    e.preventDefault(); err.hidden = true; const b = $('.cfm-go', box); b.disabled = true;
    try { const r = await loadCode(f.code.value); if (r !== 'reload') { box.close(); toast(t('cx.loaded', 'Loaded: {name}', { name: r })); } }
    catch (x) { err.textContent = x.message; err.hidden = false; b.disabled = false; }
  });
  box.addEventListener('click', e => { const s = e.target.closest('[data-cfm-saved]'); if (!s) return; const it = saved()[+s.dataset.cfmSaved]; if (it) { loadSaved(it); box.close(); toast(t('cx.loaded', 'Loaded: {name}', { name: it.name })); } });
}

// Send: a quotation for this build, e-mailed to the customer by name, with a copy to the shop's inbox
async function openQuote() {
  const acc = await who(), first = n => String(n || '').trim().split(/\s+/)[0] || '';
  const hey = n => (first(n) ? t('cfg.q.hey', 'Hey {name}, thanks for asking for a quote', { name: esc(first(n)) }) : t('cfg.q.hey0', 'Thanks for asking for a quote'));
  const box = dialog(`<form data-cfm-quote novalidate><h2 data-cfm-hey>${hey(acc?.name)}</h2>
    <p class="cfm-lead">${t('cfg.q.text', 'We e-mail you a ready quotation for this build right away. Our team then confirms stock and the final price within one working day.')}</p>
    <div class="cfm-sum"><b>${esc(buildName())}</b><span>${money(totals(total()).total, { tax: false })}</span></div>
    <div class="cfm-grid">
      <label class="cfm-f"><span>${t('co.name', 'Full name')} *</span><input name="name" autocomplete="name" value="${esc(acc?.name || '')}" required></label>
      <label class="cfm-f"><span>${t('co.email', 'E-mail')} *</span><input name="email" type="email" autocomplete="email" value="${esc(acc?.email || '')}" required></label>
      <label class="cfm-f"><span>${t('co.phone', 'Phone')} *</span><input name="phone" type="tel" autocomplete="tel" value="${esc(acc?.phone || '')}" required></label>
      <label class="cfm-f"><span>${t('co.company', 'Company')} <small>${t('co.optional', 'optional')}</small></span><input name="company" autocomplete="organization"></label>
      <label class="cfm-f cfm-wide"><span>${t('cfg.q.msg', 'Anything we should know?')} <small>${t('co.optional', 'optional')}</small></span><textarea name="message" rows="3" maxlength="2000"></textarea></label>
    </div>
    ${acc ? '' : `<p class="cfm-note">${t('cfg.q.signin', 'Have an account? <a href="account.html">Sign in</a> and we fill this in for you.')}</p>`}
    <p class="cfm-err" data-cfm-err hidden></p>
    <div class="cfm-actions"><button class="cfm-go">${t('cfg.q.go', 'Send me the quotation')}</button><button type="button" class="cfm-link" data-cfm-copy>${t('cfg.q.copy', 'Copy the link instead')}</button></div></form>`, t('cfg.q.title', 'Ask for a quotation'));
  const f = $('[data-cfm-quote]', box), err = $('[data-cfm-err]', box);
  f.name.addEventListener('input', () => { $('[data-cfm-hey]', box).innerHTML = hey(f.name.value); });
  $('[data-cfm-copy]', box).addEventListener('click', () => { const url = `${location.origin}${location.pathname}?${shareQuery()}`; (navigator.clipboard?.writeText(url) || Promise.reject()).then(() => toast(t('cfg.copied', 'Share link copied.')), () => toast(url)); });
  f.addEventListener('submit', async e => {
    e.preventDefault(); err.hidden = true;
    const v = k => f[k].value.trim();
    if (v('name').length < 2 || !/^\S+@\S+\.\S+$/.test(v('email')) || v('phone').replace(/\D/g, '').length < 7) { err.textContent = t('cfg.q.fill', 'Please fill in your name, a valid e-mail and your phone number.'); err.hidden = false; return; }
    if (checkBuild(build).errors.length) { err.textContent = t('cfg.fix', 'Resolve compatibility to continue'); err.hidden = false; return; }
    if (!REMOTE) { err.textContent = t('op.offline', 'This page needs the live shop'); err.hidden = false; return; }
    const b = $('.cfm-go', box); b.disabled = true;
    try {
      const r = await fetch(API_BASE + 'store/quote-request', { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: v('name'), email: v('email'), phone: v('phone'), company: v('company'), message: v('message'), config: cfgPayload(),
          pc_price: pcTotal(), warranty_years: wtyYears, warranty_price: wtyPrice() }) });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(j.error || t('cfg.q.fail', 'The request could not be sent. Please try again.'));
      lastSaved = { query: shareQuery(), number: j.config };
      $('.cfm-panel', box).innerHTML = `<button type="button" class="cfm-x" data-cfm-close aria-label="${esc(t('kg.min', 'Close'))}">${ICON.close}</button>
        <div class="cfm-done">${ICON.check}<h2>${t('cfg.q.thanks', 'Thank you, {name}!', { name: esc(first(v('name')) || '') })}</h2>
        <p>${j.mail_ready ? t('cfg.q.sent', 'Quotation {q} is on its way to {email}.', { q: `<b>${esc(j.quotation)}</b>`, email: `<b>${esc(j.email)}</b>` })
          : t('cfg.q.queued', 'We have your request {q}. It goes out to {email} shortly.', { q: `<b>${esc(j.quotation)}</b>`, email: `<b>${esc(j.email)}</b>` })}
        ${t('cfg.q.after', 'Our team confirms stock and the final price within one working day. Your configuration number is {n}: enter it under Load any time.', { n: `<b>${esc(j.config)}</b>` })}</p>
        <button type="button" class="cfm-go" data-cfm-close>${t('cfg.q.ok', 'Back to my build')}</button></div>`;
    } catch (x) { err.textContent = x.message; err.hidden = false; b.disabled = false; }
  });
}

// ── Saved builds (this device) ──────────────────────────────────────────────
const SKEY = 'builds.v1';
const saved = () => { try { return JSON.parse(localStorage.getItem(SKEY) || '[]'); } catch { return []; } };
const store = list => { try { localStorage.setItem(SKEY, JSON.stringify(list.slice(0, 12))); } catch {} };
function renderSaved() {
  const list = saved();
  $('[data-saved]').innerHTML = list.length ? `<p class="cx-label" style="margin-top:14px">${t('cfg.saved', 'Saved builds')}</p>` + list.map((s, i) => `<div class="saved-item"><span>${esc(s.name)}</span><div>
    <button data-load="${i}">${t('cfg.load2', 'Load')}</button><button data-dup="${i}">${t('cfg.dup', 'Duplicate')}</button><button data-del="${i}" aria-label="Delete">${ICON.trash}</button></div></div>`).join('') : '';
}
function loadSaved(s) { loadPreset(s.preset, s.tier, s.color); build = canonicalBuild(s.build); extras = { ...(s.extras || {}) }; look = { ...s.look }; render(); apply3D(); }

// ── Events ──────────────────────────────────────────────────────────────────
const PITCH = { gpu: .1, case: 0, psu: .15, mobo: .3, cooling: .4, cpu: .55, storage: .7, ram: .85 };

// A chosen part slides into its slot in the 3D model on the build card (owner, 2026-11-28: "when I pick the GPU it moves
// inside, then the processor, the cooler … smoothly"; 2026-11-30: the 3D model only, no real photo): stage.install.
function choose(k, id) {
  const changed = build[k] !== id;
  build[k] = id; refresh(k); apply3D(); if (HARDWARE.includes(k)) stage?.focus(k);
  if (changed && HARDWARE.includes(k)) { stage?.install(k); equip(PITCH[k] ?? .5); }
  const row = $(`.cx-opt[data-step="${k}"][data-id="${CSS.escape(id)}"]`); row?.classList.add('just'); row?.focus({ preventScroll: true });
}
document.addEventListener('input', e => { if (e.target.matches('[data-engrave-text]')) { look.text = e.target.value.slice(0, 16); history.replaceState(null, '', `?${shareQuery()}`); } });
document.addEventListener('click', e => {
  if (e.target.closest('[data-stop]')) return;
  const sp = e.target.closest('[data-start-toggle],[data-start-pick]');
  if (sp?.matches('[data-start-toggle]')) { startOpen = !startOpen; tick(); renderStart(); if (startOpen) $('.cx-start-o[aria-selected="true"]')?.focus({ preventScroll: true }); return; }
  if (sp) return pickStart(sp.dataset.startPick);
  if (startOpen && !e.target.closest('[data-start]')) { startOpen = false; renderStart(); }
  if (studioClick(e)) return;
  const el = e.target.closest('.cx-opt[data-step],[data-tab],[data-view],[data-more-opts],[data-xgroup],[data-more-x],[data-x-add],[data-x-inc],[data-x-dec],[data-x-rm],[data-fix],[data-add-build],[data-save],[data-share],[data-reset],[data-load-last],[data-load],[data-dup],[data-del],[data-accent],[data-glyph],[data-full-spec],[data-pers],[data-nav],[data-wty-y]');
  if (!el) return;
  if (el.matches('[data-wty-y]')) { wtyYears = +el.dataset.wtyY; return renderSummary(checkBuild(build)); }
  if (el.matches('[data-nav]')) {   // the parts menu always leads to the part lists, so a click in Ask Ra mode switches back
    e.preventDefault(); if (mode !== 'custom') setMode('custom');
    $(`#cx-${el.dataset.nav}`)?.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' }); return;
  }
  if (el.matches('.cx-opt[data-step]')) return choose(el.dataset.step, el.dataset.id);
  if (el.matches('[data-tab]')) { const [k, tab] = el.dataset.tab.split(/:(.+)/); Object.assign(ui(k), { tab, shown: PAGE }); $$(`[data-tab^="${k}:"]`).forEach(b => b.setAttribute('aria-selected', b === el)); return renderOpts(k); }
  if (el.matches('[data-view]')) { const [k, v] = el.dataset.view.split(':'); ui(k).view = v; $$(`[data-view^="${k}:"]`).forEach(b => b.classList.toggle('on', b === el)); return renderOpts(k); }
  if (el.matches('[data-more-opts]')) { ui(el.dataset.moreOpts).shown += PAGE * 2; return renderOpts(el.dataset.moreOpts); }
  if (el.matches('[data-xgroup]')) { xui.group = el.dataset.xgroup; xui.shown = PAGE; $$('[data-xgroup]').forEach(b => b.setAttribute('aria-selected', b === el)); return renderExtras(); }
  if (el.matches('[data-more-x]')) { xui.shown += PAGE * 2; return renderExtras(); }
  if (el.matches('[data-x-add],[data-x-inc]')) { const id = el.dataset.xAdd || el.dataset.xInc; extras[id] = Math.min(20, (extras[id] || 0) + 1); if (el.matches('[data-x-add]')) toast(t('cfg.extraAdded', 'Added: {name}', { name: nameOf(part('extras', id)) })); return refresh(); }
  if (el.matches('[data-x-dec]')) { const id = el.dataset.xDec; extras[id] = (extras[id] || 1) - 1; if (extras[id] <= 0) delete extras[id]; return refresh(); }
  if (el.matches('[data-x-rm]')) { delete extras[el.dataset.xRm]; return refresh(); }
  if (el.matches('[data-fix]')) { const [k, id] = el.dataset.fix.split(':'); choose(k, id); $(`#cx-${k}`)?.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' }); return toast(t('cfg.fixed', 'Swapped in {name}', { name: shortName(k, id) })); }
  if (el.matches('[data-add-build]')) {
    if (checkBuild(build).errors.length) return;
    cart.add({ key: 'build|' + shareQuery(), id: 'custom', name: buildName(), href: `configure.html?${shareQuery()}`,
      sub: `${shortName('cpu', build.cpu).replace(/ Desktop Processor.*| Processor.*/, '')} · ${part('gpu', build.gpu).chip} · ${part('ram', build.ram).capacity} GB${Object.keys(extras).length ? ` · +${Object.values(extras).reduce((a, b) => a + b, 0)} extras` : ''}`,
      price: pcTotal(), media: { kind: 'pc', ...buildTo3D(build), accent: look.accent, glyph: look.glyph },
      parts: [...STEPS.map(s => shortName(s.id, build[s.id])), ...Object.entries(extras).map(([id, n]) => `${n}× ${nameOf(part('extras', id))}`), ...persLines()] });
    if (wtyPrice()) cart.add(wtyCartLine({ key: 'build|' + shareQuery(), name: buildName(), price: pcTotal(), years: wtyYears, href: `configure.html?${shareQuery()}` }));
    flyToCart(el); return toast(t('toast.added', 'Added to cart: {name}', { name: buildName() }));
  }
  // Save: on this device as before, plus a configuration number on the shop and the PDF quotation (saveBuild)
  if (el.matches('[data-save]')) { const list = saved(); list.unshift({ name: `${buildName()} · ${new Date().toLocaleDateString(isAr() ? 'ar-AE' : 'en-GB')}`, build: { ...build }, extras: { ...extras }, look: { ...look }, preset: presetId, tier: presetVar?.tier, color: presetVar?.color }); store(list); renderSaved(); return saveBuild(el); }
  if (el.matches('[data-load-last]')) return openLoad();     // Load: a number, a PC's SKU or name, or a saved link (openLoad)
  if (el.matches('[data-share]')) return openQuote();        // Send: "Hey {name}, thanks for asking for a quote" (openQuote)
  if (el.matches('[data-reset]')) { build = { ...presetBuild() }; extras = {}; render(); apply3D(); return toast(t('cx.reset', 'Back to {name}', { name: presetName() })); }
  if (el.matches('[data-load],[data-dup]')) {
    const s = saved()[+(el.dataset.load ?? el.dataset.dup)]; if (!s) return;
    if (el.matches('[data-dup]')) { const list = saved(); list.unshift({ ...s, name: s.name + ' (2)' }); store(list); return renderSaved(); }
    return loadSaved(s);
  }
  if (el.matches('[data-del]')) { const list = saved(); list.splice(+el.dataset.del, 1); store(list); return renderSaved(); }
  if (el.matches('[data-accent]')) { look.accent = el.dataset.accent; $$('[data-accent]').forEach(b => b.setAttribute('aria-pressed', b === el)); apply3D(); return history.replaceState(null, '', `?${shareQuery()}`); }
  if (el.matches('[data-glyph]')) {
    look.glyph = el.dataset.glyph;
    if (ACCENT_HEX[GLYPH_LIGHT[look.glyph]]) look.accent = GLYPH_LIGHT[look.glyph];
    $$('[data-glyph]').forEach(b => { b.setAttribute('aria-pressed', b === el); b.setAttribute('aria-checked', b === el); });
    $$('[data-accent]').forEach(b => b.setAttribute('aria-pressed', b.dataset.accent === look.accent));
    apply3D(); stage?.focus(null);   // the whole build in view, so the new light is seen all around it
    return history.replaceState(null, '', `?${shareQuery()}`);
  }
  if (el.matches('[data-full-spec]')) return openSpecSheet();
  if (el.matches('[data-pers]')) {
    const [k, v] = el.dataset.pers.split(':'); look[k] = v;
    $$(`[data-pers^="${k}:"]`).forEach(b => b.setAttribute('aria-checked', b === el));
    if (k === 'engrave') { const i = $('[data-engrave-text]'); if (i) { i.hidden = v !== 'name'; if (v === 'name') i.focus(); } }
    if (k === 'cables') { apply3D(); stage?.install('psu'); }   // the sleeved cables show in their colour in the 3D model
    renderSummary(checkBuild(build)); return history.replaceState(null, '', `?${shareQuery()}`);
  }
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && startOpen) { startOpen = false; renderStart(); $('[data-start-toggle]')?.focus(); return; }
  const el = e.target.closest?.('.cx-opt'); if (!el || (e.key !== 'Enter' && e.key !== ' ')) return;
  e.preventDefault(); el.click();
});
document.addEventListener('input', e => {
  const el = e.target;
  if (el.matches('[data-opt-q]')) { Object.assign(ui(el.dataset.optQ), { q: el.value, shown: PAGE }); renderOpts(el.dataset.optQ); }
  else if (el.matches('[data-x-q]')) { xui.q = el.value; xui.shown = PAGE; renderExtras(); }
});
document.addEventListener('change', e => {
  const el = e.target;
  if (el.matches('[data-opt-compat]')) { Object.assign(ui(el.dataset.optCompat), { compat: el.checked, shown: PAGE }); renderOpts(el.dataset.optCompat); }
  else if (el.matches('[data-preset]')) { loadPreset(el.value); look = lookDefaults(); extras = {}; for (const k in UI) delete UI[k]; render(); apply3D(); }
});

// ══ Build card extras: the 3D sound switch, game performance, and Ra, the AI build expert (Ask Ra mode) ══
// A short line under each part section's title (they were the studio's part cards; owner, 2026-11-30: no repeats)
const INFO = {
  gpu: t('st.i.gpu', 'The graphics card draws every frame. It decides resolution, detail and how smooth your games feel.'),
  cpu: t('st.i.cpu', 'The processor runs game logic, physics and everything in the background — it keeps frame times steady.'),
  mobo: t('st.i.mobo', 'The motherboard connects every part and decides the processor socket, memory type and expansion.'),
  ram: t('st.i.ram', 'Memory holds what your games and apps are working on. 32 GB is the sweet spot for gaming today.'),
  cooling: t('st.i.cooling', 'Cooling keeps the processor at full boost, quietly. Liquid coolers add a 240–420 mm radiator.'),
  storage: t('st.i.storage', 'Your SSD loads games and Windows. PCIe 4.0 / 5.0 NVMe drives cut loading screens to seconds.'),
  psu: t('st.i.psu', 'The power supply feeds every part. We size it with headroom so the system stays quiet and stable.'),
  case: t('st.i.case', 'The chassis sets the size, airflow and look — and which parts physically fit.'),
  os: t('st.i.os', 'Installed, activated and updated before your PC ships.'),
  look: t('st.i.look', 'Choose the lighting colour and the glyph on the pump.'),
};

// "Hand assembly & burn-in" — the final, meaningful step of every build (shown in the build card)
const BURNIN = () => `<div class="burnin"><span class="burnin-ic">${svg('<path d="M12 3c2 3 5 5 5 9a5 5 0 0 1-10 0c0-2 1-3 2-4 0 2 1 3 2 3 0-3-1-5 1-8z"/>', 20)}</span>
  <div><b>${t('bi.title', 'Hand assembly & burn-in')}</b><p>${t('bi.text', 'One technician builds your machine from start to finish in our atelier, then proves it before it ships.')}</p>
  <ol><li>${t('bi.1', 'Hand assembly & cable routing')}</li><li>${t('bi.2', 'BIOS, drivers & firmware tuned')}</li><li>${t('bi.3', '24-hour stress & thermal burn-in')}</li><li>${t('bi.4', 'Final inspection, signed & sealed')}</li></ol></div></div>`;
let mode = 'custom';
const RANK = chip => { const c = String(chip || ''); return /PRO|Ada/.test(c) ? [7, t('st.r7', 'Pro visualisation')] : /5090/.test(c) ? [6, t('st.r6', '4K ultra')] : /5080/.test(c) ? [5, t('st.r5', '4K high')]
  : /5070 Ti|9070 XT/.test(c) ? [4, t('st.r4', '1440p ultra')] : /5070|9070/.test(c) ? [3, t('st.r3', '1440p high')] : /5060 Ti|9060/.test(c) ? [2, t('st.r2', '1080p ultra')] : [1, t('st.r1', '1080p high')]; };
const GAMES = Object.entries(PC_FINDER.game).map(([id, [name, test]]) => ({ id, name, min: [1, 2, 3, 4, 5, 6].find(r => test({ rank: r })) || 1 }));

function renderStudio() {
  const snd = $('[data-sound]');
  if (snd) {
    snd.innerHTML = sfx.muted ? svg('<path d="M4 9v6h4l5 4V5L8 9zM17 9l4 6M21 9l-4 6"/>', 20) : svg('<path d="M4 9v6h4l5 4V5L8 9zM16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/>', 20);
    snd.setAttribute('aria-pressed', !sfx.muted);
  }
  renderPerf();
}
// Performance (owner, 2026-11-28: "make this benchmark sexier, like charts"): a gauge for the graphics class and a bar per
// game with its estimated frame rate at 1080p, 1440p or 4K (the build's own class by default). Estimates scale each
// game's frame rate on an RTX 5090 by the card's place in the GPU index (power.js, RTX 5090 = 100); clearly labelled.
const RES_TABS = ['1080p', '1440p', '4K'];
const GAME_BASE = { cs2: [650, 520, 330], dota2: [320, 290, 220], pubg: [330, 270, 160], gta5: [220, 200, 160], cyberpunk: [200, 150, 80], warzone: [260, 210, 140] };
const PERF_KEYS = Object.keys(GPU_PERF).sort((a, b) => b.length - a.length);
const perfOf = (chip, rank) => { const c = String(chip || ''); const k = PERF_KEYS.find(x => c.includes(x)); return k ? GPU_PERF[k] : [27, 34, 46, 56, 66, 100, 104][rank - 1] || 30; };
let perfRes = null, perfDrawn = '';
function renderPerf() {
  const g = part('gpu', build.gpu), chip = g?.chip || g?.name, [rank, cls] = RANK(chip), perf = perfOf(chip, rank);
  const res = perfRes ?? (rank >= 5 ? 2 : rank >= 3 ? 1 : 0);
  const fps = id => Math.max(8, Math.round((GAME_BASE[id]?.[res] ?? 160) * Math.pow(perf / 100, .92)));
  const band = f => (f >= 144 ? ['top', t('st.comp', 'Competitive')] : f >= 60 ? ['ok', t('st.smooth', 'Smooth')] : f >= 30 ? ['mid', t('st.play', 'Playable')] : ['low', t('st.low', 'Too low')]);
  const pct = Math.min(100, Math.round(perf / 104 * 100));
  const box = $('[data-perf]'); if (!box) return;
  const key = `${build.gpu}|${res}`, fresh = key !== perfDrawn; perfDrawn = key;
  box.innerHTML = `<p class="st-side-h">${t('st.perf', 'Performance')}</p>
    <div class="pf-gauge"><svg viewBox="0 0 200 112" aria-hidden="true"><defs><linearGradient id="pfg" x1="0" x2="1"><stop offset="0" stop-color="#5FE8FF"/><stop offset="1" stop-color="var(--lime, #B7F34A)"/></linearGradient></defs>
      <path class="pf-track" d="M16 100A84 84 0 0 1 184 100" pathLength="100"/><path class="pf-fill" d="M16 100A84 84 0 0 1 184 100" pathLength="100" style="stroke-dasharray:${fresh ? 0 : pct} 100" data-pct="${pct}"/>
      <text x="16" y="111">1080p</text><text x="100" y="12" text-anchor="middle">1440p</text><text x="184" y="111" text-anchor="end">4K</text></svg>
      <div class="pf-gauge-t"><small>${t('st.gclass', 'Graphics class')}</small><b>${esc(cls)}</b><span>${t('st.index', 'Index')} ${perf}<em>/100</em></span></div></div>
    <div class="pf-res" role="tablist">${RES_TABS.map((r, i) => `<button type="button" role="tab" aria-selected="${i === res}" data-perf-res="${i}">${r}</button>`).join('')}</div>
    <ul class="pf-games">${GAMES.map(x => { const f = fps(x.id), [cl, word] = band(f); return `<li class="${cl}"><span class="pf-n">${esc(x.name)}</span><span class="pf-v"><b>${f}</b> fps</span>
      <i class="pf-bar"><i style="width:${fresh ? 0 : Math.min(100, f / 2.4)}%" data-w="${Math.min(100, f / 2.4)}"></i></i><em>${word}</em></li>`; }).join('')}</ul>
    <p class="st-note">${t('st.note2', 'Estimated frames per second at high settings, from the graphics card’s place in our GPU index; your results vary with the game and settings.')}</p>`;
  if (fresh) requestAnimationFrame(() => requestAnimationFrame(() => {   // the gauge sweeps and the bars grow in
    $$('.pf-fill').forEach(p => { p.style.strokeDasharray = `${p.dataset.pct} 100`; });
    $$('.pf-bar > i').forEach(b => { b.style.width = `${b.dataset.w}%`; });
  }));
}
// ── Guided: Ra, the build guide (assets/js/ka.js) — a short, friendly chat. Every answer is tapped or typed right inside
//    the chat (nothing hidden below the stage); Ra reacts, sums up, lets you change anything, then assembles the build on
//    stage and says why it fits. Scripted on this page: nothing typed here is sent anywhere.
const SCREEN = { 1: '1080p', 3: '1440p', 5: '4K' };
const GQ = [
  { k: 'use', q: () => t('ka.q.use', 'What will this PC mostly be doing?'), short: () => t('ka.s.use', 'Use'),
    opts: () => [['game', t('ka.use.game', 'Gaming')], ['stream', t('ka.use.stream', 'Gaming and streaming')], ['create', t('ka.use.create', 'Video, 3D and AI work')], ['work', t('ka.use.work', 'Work and study')], ['all', t('ka.use.all', 'A bit of everything')]],
    kw: [['create', /video|edit|3d|render|\bai\b|blender|premiere|davinci|creat|design|مونتاج|تصميم|فيديو/i], ['stream', /stream|twitch|obs|kick|بث|ستريم/i],
      ['work', /work|study|office|school|uni|excel|عمل|دراس|مكتب/i], ['all', /every|all|mix|both|كل/i], ['game', /gam|play|لعب|ألعاب|العاب|قيم/i]] },
  { k: 'games', when: a => a.use !== 'create' && a.use !== 'work', multi: true, q: () => t('ka.q.games', 'Which games are you playing most these days? Pick as many as you like.'), short: () => t('ka.s.games', 'Games'),
    opts: () => [...GAMES.map(x => [x.id, x.name]), ['other', t('ka.games.other', 'Something else')]],
    kw: [['cs2', /\bcs|counter/i], ['dota2', /dota/i], ['pubg', /pubg|battleground|ببجي/i], ['gta5', /gta|grand theft/i], ['cyberpunk', /cyber/i],
      ['warzone', /warzone|\bcod\b|call of duty|وارزون/i], ['other', /other|else|valorant|fortnite|apex|minecraft|fifa|\bfc|league|\blol\b|غير/i]] },
  { k: 'screen', q: () => t('ka.q.screen', 'What screen do you play on? If you’re planning a new one, pick that.'), short: () => t('ka.s.screen', 'Screen'),
    opts: () => [['1', t('ga.1080', '1080p · high refresh')], ['3', '1440p'], ['5', '4K'], ['0', t('ka.notsure', 'Not sure yet')]],
    kw: [['5', /4k|2160|uhd/i], ['3', /1440|2k|qhd/i], ['1', /1080|fhd|full ?hd/i], ['0', /sure|know|idk|maybe|أعرف|اعرف|متأكد|ادري/i]] },
  { k: 'priority', q: () => t('ka.q.priority', 'What matters most to you?'), short: () => t('ka.s.priority', 'Priority'),
    opts: () => [['fps', t('ka.pr.fps', 'Highest frame rates')], ['quiet', t('ka.pr.quiet', 'Quiet and cool')], ['looks', t('ka.pr.looks', 'Looks and lighting')], ['value', t('ka.pr.value', 'Best value for money')]],
    kw: [['quiet', /quiet|silent|cool|noise|هادئ|صوت/i], ['looks', /rgb|look|light|pretty|beaut|style|شكل|إضاءة|اضاءة/i], ['value', /value|cheap|price|save|afford|سعر|توفير|رخيص/i],
      ['fps', /fps|fast|frame|speed|perform|power|أداء|اداء|سرعة|قوة/i]] },
  { k: 'budget', q: () => t('ka.q.budget', 'Roughly how much would you like to spend?'), short: () => t('ka.s.budget', 'Budget'),
    opts: () => [...[8000, 12000, 18000, 25000].map(n => [String(n), t('ka.upto', 'Up to {x}', { x: money(n, { tax: false }) })]), ['99999', t('ga.nolimit', 'No limit')]],
    hint: () => t('ka.ph.budget', 'Or type an amount, like 15000') },
  { k: 'gpu', q: () => t('ka.q.gpu', 'Any favourite graphics card brand?'), short: () => t('ka.s.gpu', 'Graphics'),
    opts: () => [['nvidia', 'NVIDIA GeForce'], ['amd', 'AMD Radeon'], ['any', t('ga.nopref', 'No preference')]],
    kw: [['nvidia', /nvidia|geforce|rtx|انفيديا/i], ['amd', /amd|radeon|\brx\b/i], ['any', /any|whatever|no pref|don.?t mind|either|أي|اي|يهم|مهم/i]] },
  { k: 'color', q: () => t('ka.q.color', 'Last one: dark or light?'), short: () => t('ka.s.color', 'Colour'),
    opts: () => [['black', t('pdp.black', 'Black')], ['white', t('pdp.white', 'White')], ['any', t('ka.surprise', 'Surprise me')]],
    kw: [['white', /white|light|أبيض|ابيض|فاتح/i], ['black', /black|dark|أسود|اسود|غامق/i], ['any', /surprise|any|either|whatever|فاجئ|أي|اي/i]] },
];
// Budgets are kept in AED and shown in the visitor's currency; they are compared with the shelf price (VAT included where the market shows it).
const aed = n => money(+n, { tax: false });
const shelf = c => { const m = market(); return c.price * (m.incl ? 1 + m.vat : 1); };
const labelOf = (g, v) => (g.k === 'budget' && !g.opts().some(o => o[0] === String(v)) ? t('ka.upto', 'Up to {x}', { x: aed(v) })
  : [].concat(v).map(x => g.opts().find(o => o[0] === String(x))?.[1] || x).join(', '));
function parseBudget(s) {
  if (/no ?limit|unlimit|any amount|بلا حد|بدون حد|مفتوح/i.test(s)) return 99999;
  const m = s.replace(/[,٬]/g, '').match(/(\d+(?:\.\d+)?)\s*(k|ألف|الف)?/i); if (!m) return null;
  let n = +m[1] * (m[2] ? 1000 : 1); if (n < 100) n *= 1000;   // "15" → 15,000 (in the visitor's currency)
  n = Math.round(n / market().rate);                            // → AED
  return n >= 2000 ? n : null;
}
function reaction(k, v) {
  switch (k) {
    case 'use': return { game: [t('ka.r.game', 'A gamer. My favourite kind of build.'), 'happy'], stream: [t('ka.r.stream', 'Streaming too? Then I’ll leave plenty of power for OBS while you play.'), 'happy'],
      create: [t('ka.r.create', 'A creator. I’ll look for lots of cores, memory and a strong graphics card for rendering.'), 'wow'], work: [t('ka.r.work', 'Got it: fast, quiet and reliable.'), 'happy'],
      all: [t('ka.r.all', 'A bit of everything. I’ll keep it balanced.'), 'happy'] }[v];
    case 'games': { const gs = [].concat(v), heavy = GAMES.find(x => gs.includes(x.id) && x.min >= 4), comp = gs.some(id => ['cs2', 'warzone', 'pubg', 'dota2'].includes(id));
      return heavy ? [t('ka.r.heavy', '{game} is one of the most demanding games out there, so the graphics card has to be strong.', { game: heavy.name }), 'wow']
        : comp ? [t('ka.r.comp', 'Competitive games love high frame rates. Noted.'), 'happy'] : [t('ka.r.games', 'Great picks.'), 'happy']; }
    case 'screen': return { 5: [t('ka.r.4k', 'Ooh, 4K. Beautiful, and it needs serious graphics power.'), 'wow'], 3: [t('ka.r.1440', '1440p is the sweet spot: sharp and smooth.'), 'happy'],
      1: [t('ka.r.1080', 'High refresh 1080p: smooth and responsive.'), 'happy'], 0: [t('ka.r.unsure', 'No problem. I’ll plan for 1440p, so you can upgrade your screen later.'), 'happy'] }[v];
    case 'priority': return { fps: [t('ka.r.fps', 'Frame rates first. Understood.'), 'happy'], quiet: [t('ka.r.quiet', 'Quiet and cool. I’ll favour liquid cooling.'), 'happy'],
      looks: [t('ka.r.looks', 'A PC should look as good as it plays. Agreed.'), 'happy'], value: [t('ka.r.value', 'Smart. I’ll find the best value that still runs everything you want.'), 'happy'] }[v];
    case 'budget': return +v >= 99999 ? [t('ka.r.nolimit', 'No limit. Now we’re talking.'), 'wow'] : [t('ka.r.budget', 'Got it, around {x}.', { x: aed(v) }), 'happy'];
    case 'gpu': return { nvidia: [t('ka.r.nvidia', 'NVIDIA it is.'), 'happy'], amd: [t('ka.r.amd', 'Team Radeon. Nice.'), 'happy'], any: [t('ka.r.anygpu', 'Then I’ll pick whichever gives you more for your money.'), 'happy'] }[v];
    case 'color': return { black: [t('ka.r.black', 'Black it is. Classic.'), 'happy'], white: [t('ka.r.white', 'White. Clean and bright.'), 'happy'], any: [t('ka.r.anycol', 'A surprise, then.'), 'happy'] }[v];
  }
}

let ga = {}, kaRun = 0, kaStep = null, kaName = '', kaPick = new Set();
const kaWait = ms => new Promise(r => setTimeout(r, reduceMotion ? Math.min(ms, 80) : ms));
const kaLogEl = () => $('[data-ka-log]');
const kaScroll = () => { const l = kaLogEl(); if (l) l.scrollTop = l.scrollHeight; };
function kaAdd(cls, html) { const l = kaLogEl(); if (!l) return null; const m = document.createElement('div'); m.className = `ka-msg ${cls}`; m.innerHTML = html; l.append(m); kaScroll(); return m; }
async function kaSay(html, mood = 'idle', wait = 480) {
  const run = kaRun; if (!kaLogEl()) return false;
  const typing = kaAdd('bot typing', '<i></i><i></i><i></i>'); setMood('talk');
  await kaWait(wait + Math.min(800, html.replace(/<[^>]+>/g, '').length * 9));
  if (run !== kaRun) return false;
  typing.remove(); kaAdd('bot', html); setMood(mood, mood === 'idle' || mood === 'think' ? 0 : 1800);
  return true;
}
const kaMe = text => kaAdd('me', esc(text));
const kaReplies = html => { const r = $('[data-ka-replies]'); if (r) r.innerHTML = html; };
const kaForm = ph => `<form class="ka-form" data-ka-form autocomplete="off"><input data-ka-text type="text" maxlength="60" enterkeyhint="send" placeholder="${esc(ph)}" aria-label="${esc(ph)}">
  <button type="submit" aria-label="${t('ka.send', 'Send')}">${svg('<path d="M4 12h15M13 6l6 6-6 6"/>', 18)}</button></form>`;
const kaFocus = () => { if (matchMedia('(hover: hover) and (pointer: fine)').matches) $('[data-ka-text]')?.focus({ preventScroll: true }); };
const kaQs = () => GQ.filter(g => !g.when || g.when(ga));
function kaProgress() {
  const qs = kaQs(), done = (kaStep === 'name' ? 0 : 1) + qs.filter(g => ga[g.k] != null).length + (kaStep === 'done' ? 1 : 0);
  $('[data-ka-prog]')?.style.setProperty('--p', Math.min(1, done / (qs.length + 2)));
}

function kaStart() {
  kaRun++; ga = {}; kaName = ''; kaPick = new Set(); kaStep = 'name';
  $('[data-st-pick]').innerHTML = '';
  $('[data-st-side]').innerHTML = `<div class="ka-chat" data-ka>
    <header class="ka-head"><div class="ka-av">${kaSVG(46)}</div><div class="ka-id"><b>${KA_NAME}</b><small><i class="ka-dot"></i>${t('ka.role2', 'AI build expert · online')}</small></div>
      <button class="ka-reset" data-ga-restart title="${t('ga.over', 'Start over')}" aria-label="${t('ga.over', 'Start over')}">${svg('<path d="M4 12a8 8 0 1 0 2.4-5.7M4 4v5h5"/>', 18)}</button></header>
    <div class="ka-prog" aria-hidden="true"><i data-ka-prog></i></div>
    <div class="ka-log" data-ka-log role="log" aria-live="polite"><div class="ka-hero">${kaSVG(112)}<b>${KA_NAME}</b><small>${t('ka.tag', 'Your PC, matched in about a minute')}</small></div></div>
    <div class="ka-replies" data-ka-replies></div></div>`;
  trackEyes(); kaProgress(); setMood('wave', 2400);
  (async () => {
    if (!await kaSay(t('ka.intro1b', 'Hi! I’m Ra, GILTRO’s AI build expert.'), 'wave', 700)) return;
    if (!await kaSay(t('ka.intro2', 'Tell me a little about how you use your PC, by tapping or typing, and I’ll match you with a build where every part is already checked to fit.'))) return;
    if (!await kaSay(t('ka.askName', 'First, what should I call you?'))) return;
    kaReplies(`<div class="ka-chips"><button class="ka-chip" data-ka-skip>${t('ka.skip', 'Skip')}</button></div>${kaForm(t('ka.ph.name', 'Your first name'))}`); kaFocus();
  })();
}
async function kaSetName(raw) {
  if (kaStep !== 'name') return;
  const clean = raw.replace(/^(hi|hello|hey|salam|مرحبا|هلا|السلام عليكم)[\s,!.]*/i, '').replace(/^(i'?m|i am|my name is|it'?s|call me|name'?s|انا|أنا|اسمي)\s+/i, '');
  const word = (clean.match(/[\p{L}][\p{L}'’-]*/u)?.[0] || '').slice(0, 20);
  if (!word) return kaSkip();
  kaStep = null; kaReplies(''); kaMe(raw);
  kaName = word[0].toUpperCase() + word.slice(1);
  if (!await kaSay(t('ka.nice', 'Nice to meet you, {name}!', { name: `<b class="ka-hl">${esc(kaName)}</b>` }), 'happy')) return;
  kaNext();
}
async function kaSkip() {
  if (kaStep !== 'name') return; kaStep = null; tick(); kaReplies(''); kaMe(t('ka.skip', 'Skip'));
  if (!await kaSay(t('ka.noName', 'No problem. Let’s jump in.'), 'happy', 300)) return;
  kaNext();
}
async function kaNext() {
  const g = kaQs().find(x => ga[x.k] == null);
  if (!g) return kaConfirm();
  kaStep = null; kaProgress();
  const first = !kaQs().some(x => ga[x.k] != null);
  const q0 = g.q(), qLow = isAr() ? q0 : q0[0].toLowerCase() + q0.slice(1);
  if (!await kaSay(first && kaName ? t('ka.so', 'So, {name}, {q}', { name: esc(kaName), q: qLow }) : q0)) return;
  kaStep = g.k; kaPick = new Set(); kaOptions(g); kaFocus();
}
function kaOptions(g) {
  kaReplies(`<div class="ka-chips">${g.opts().map(([v, l]) => `<button class="ka-chip" data-ga="${g.k}:${v}"${g.multi ? ` aria-pressed="${kaPick.has(v)}"` : ''}>${esc(l)}</button>`).join('')}
    ${g.multi ? `<button class="ka-chip ka-go" data-ga-next ${kaPick.size ? '' : 'disabled'}>${t('ka.done', 'Done')} →</button>` : ''}</div>${kaForm(g.hint?.() || t('ka.ph.any', 'Or type your answer'))}`);
}
async function kaAnswer(k, v, typed) {
  const g = GQ.find(x => x.k === k); if (!g || kaStep !== k) return;
  tick();
  if (g.multi && !Array.isArray(v)) {   // multi-pick: toggle until "Done"
    kaPick.has(v) ? kaPick.delete(v) : kaPick.add(v);
    $$('[data-ka-replies] [data-ga]').forEach(b => b.setAttribute('aria-pressed', kaPick.has(b.dataset.ga.split(':')[1])));
    const go = $('[data-ga-next]'); if (go) go.disabled = !kaPick.size; return;
  }
  ga[k] = v; kaStep = null; kaReplies(''); kaMe(typed ?? labelOf(g, v)); kaProgress();
  const r = reaction(k, v); if (r && !await kaSay(r[0], r[1])) return;
  kaNext();
}
async function kaTyped(text) {
  if (kaStep === 'name') return kaSetName(text);
  if (kaStep === 'confirm') {
    if (/yes|yeah|yep|sure|ok|go|build|do it|نعم|أيوه|ايوه|تمام|يلا|ابن/i.test(text)) return kaBuild();
    kaMe(text); return kaSay(t('ka.confirmHint', 'Tap “Build my PC” when you’re ready, or change any answer above.'));
  }
  const g = GQ.find(x => x.k === kaStep); if (!g) return;
  let v = null;
  if (g.k === 'budget') v = parseBudget(text);
  else if (g.multi) { const hits = g.kw.filter(([, re]) => re.test(text)).map(([id]) => id); v = hits.length ? hits : null; }
  else v = g.kw.find(([, re]) => re.test(text))?.[0] ?? null;
  if (v == null) { kaMe(text); return kaSay(t('ka.huh', 'Sorry, I didn’t quite catch that. Could you tap one of the answers below?'), 'oops'); }
  kaAnswer(g.k, g.multi ? v : String(v), text);
}
async function kaConfirm() {
  kaStep = null; kaProgress();
  if (!await kaSay(kaName ? t('ka.sumN', 'Perfect, {name}. Here’s what I have:', { name: esc(kaName) }) : t('ka.sum', 'Perfect. Here’s what I have:'))) return;
  kaAdd('bot ka-sumwrap', `<ul class="ka-sum">${kaQs().map(g => `<li><span><small>${esc(g.short())}</small><b>${esc(labelOf(g, ga[g.k]))}</b></span>
    <button class="ka-edit" data-ka-edit="${g.k}">${t('ka.change', 'Change')}</button></li>`).join('')}</ul>`);
  kaStep = 'confirm';
  kaReplies(`<div class="ka-chips"><button class="ka-chip ka-go" data-ka-build>${t('ka.buildBtn', 'Build my PC')} →</button><button class="ka-chip" data-ga-restart>${t('ga.over', 'Start over')}</button></div>${kaForm(t('ka.ph.confirm', 'Or type “yes”'))}`);
}
async function kaEdit(k) {
  if (kaStep !== 'confirm') return;
  const g = GQ.find(x => x.k === k); if (!g) return;
  tick(); kaStep = null; kaReplies(''); kaMe(t('ka.changeX', 'Change: {what}', { what: g.short() }));
  delete ga[k]; if (k === 'use') delete ga.games;   // the games question depends on the use
  if (!await kaSay(t('ka.sure', 'Sure.'), 'happy', 250)) return;
  kaNext();
}
function kaPickBuild() {
  const budget = +ga.budget || 99999, games = [].concat(ga.games || []).filter(g => g !== 'other'), screen = +ga.screen || 3;
  const create = ga.use === 'create', stream = ga.use === 'stream';
  const need = Math.max(screen, ...games.map(id => GAMES.find(x => x.id === id)?.min || 1), create ? 4 : 1, stream ? 3 : 1);
  let all = PRODUCTS.filter(p => p.build && ['gaming-pcs', 'workstations'].includes(p.cat)).flatMap(p => (p.family ? p.family.variants.map(v => ({ p, v, build: v.build, price: v.price })) : [{ p, v: null, build: p.build, price: p.price }]))
    .map(c => ({ ...c, gpu: part('gpu', c.build.gpu) })).filter(c => c.gpu && !checkBuild(canonicalBuild(c.build)).errors.length)
    .map(c => ({ ...c, rank: RANK(c.gpu.chip || c.gpu.name)[0], brand: /RX|Radeon/i.test(c.gpu.chip || c.gpu.name) ? 'amd' : 'nvidia' }))
    .filter(c => c.rank < 7 || create)
    .filter(c => !ga.gpu || ga.gpu === 'any' || c.brand === ga.gpu);
  if (ga.color && ga.color !== 'any') { const col = all.filter(c => c.v?.color === ga.color); if (col.length) all = col; }
  const wantCat = create ? 'workstations' : 'gaming-pcs', catFirst = (a, b) => (b.p.cat === wantCat) - (a.p.cat === wantCat);
  const aio = c => (part('cooling', c.build.cooling)?.type === 'aio' ? 1 : 0);
  const pref = (a, b) => (ga.priority === 'value' ? a.price - b.price : 0) || (ga.priority === 'quiet' ? aio(b) - aio(a) : 0);
  const pick = all.filter(c => c.rank >= need && shelf(c) <= budget).sort((a, b) => catFirst(a, b) || pref(a, b) || b.rank - a.rank || a.price - b.price)[0]
    || all.filter(c => shelf(c) <= budget).sort((a, b) => catFirst(a, b) || b.rank - a.rank || b.price - a.price)[0]
    || all.filter(c => c.rank >= need).sort((a, b) => catFirst(a, b) || a.price - b.price)[0];
  return { pick, budget, games, screen, need };
}
function kaReasons({ pick, budget, games, screen, need }) {
  const g = part('gpu', build.gpu), [, cls] = RANK(g?.chip || g?.name), cool = part('cooling', build.cooling);
  const names = games.map(id => GAMES.find(x => x.id === id)?.name).filter(Boolean);
  return [
    t('ga.why1', '{gpu} — {cls} class', { gpu: g?.chip || shortName('gpu', build.gpu), cls }),
    pick.rank < need ? t('ka.why.under', 'The strongest build within your budget. For full {res}, a bigger budget unlocks a stronger graphics card.', { res: SCREEN[screen] })
      : names.length ? t('ka.why.games', 'Ready for {games} at {res}', { games: names.join(', '), res: SCREEN[screen] }) : '',
    ga.use === 'create' ? t('ka.why.create', 'Plenty of cores and memory for creative work') : '',
    ga.use === 'stream' ? t('ka.why.stream', 'Power to spare for streaming while you play') : '',
    ga.priority === 'quiet' && cool?.type === 'aio' ? t('ka.why.quiet', 'Liquid cooling keeps it quiet under load') : '',
    ga.priority === 'value' ? t('ka.why.value', 'The best value build that meets your needs') : '',
    ga.color && ga.color !== 'any' && pick.v?.color === ga.color ? t('ka.why.color', 'In {colour}, as you asked', { colour: ga.color === 'white' ? t('pdp.white', 'White') : t('pdp.black', 'Black') }) : '',
    budget >= 99999 ? '' : shelf(pick) > budget ? t('ka.why.above', 'A little above your budget: the closest build that runs your games well') : t('ka.why.budget', 'Within your {x} budget', { x: aed(budget) }),
    t('ka.why.burnin', 'Hand-assembled and burn-in tested before it ships'),
  ].filter(Boolean);
}
async function kaBuild() {
  if (kaStep !== 'confirm') return;
  kaStep = null; tick(); kaReplies(''); kaMe(t('ka.buildBtn', 'Build my PC'));
  const run = kaRun;
  if (!await kaSay(t('ka.checking', 'On it. I’m checking every part for compatibility…'), 'think', 650)) return;
  const res = kaPickBuild();
  if (!res.pick) {
    await kaSay(t('ga.engineer', 'Talk to an engineer and we will build it for you.'), 'oops');
    kaReplies(`<a class="btn btn-gold" href="mailto:${BRAND.email}">${t('ka.mail', 'Email an engineer')}</a><div class="ka-chips"><button class="ka-chip" data-ga-restart>${t('ga.again', 'Ask again')}</button></div>`); return;
  }
  loadPreset(res.pick.p.id, res.pick.v?.tier, res.pick.v?.color);
  look = lookDefaults(); extras = {};   // the series' lighting and glyph, standard cables, no engraving (was missing those two)
  render(); apply3D();
  $('[data-st-pick]').innerHTML = `<div class="st-pick-h"><h2>${t('ga.building', 'Building it now…')}</h2><p>${t('ga.buildingText', 'Motherboard, cooler, memory, graphics card, radiator and fans go in — then it powers on.')}</p></div>`;
  // on a phone the build card sits above the chat: bring the 3D model into view before it comes together
  if (innerWidth < 1080) $('.cx-stage')?.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'center' });
  const order = ['mobo', 'cpu', 'ram', 'gpu', 'cooling', 'psu', 'case'];
  stage?.install(order, { gap: .42 }); order.forEach((k, i) => equip(PITCH[k] ?? .5, i * .42));
  if (!await kaSay(t('ka.watch2', 'Watch the 3D model: I’m putting it together now.'), 'think', 250)) return;
  await kaWait(order.length * 420 + 300);
  if (run !== kaRun) return;
  stage?.install([], {}); power();
  $('[data-st-pick]').innerHTML = `<div class="st-pick-h"><h2>${esc(buildName())}</h2><p>${t('ga.checked2', 'Every part checked for compatibility. Add it to your cart, or switch to Build it yourself to change any part.')}</p></div>`;
  if (!await kaSay(kaName ? t('ka.hereN', 'Here it is, {name}!', { name: `<b class="ka-hl">${esc(kaName)}</b>` }) : t('ka.here', 'Here it is!'), 'happy', 200)) return;
  const card = document.createElement('div'); card.className = 'ka-result';
  card.innerHTML = `<small>${t('ka.match', 'Your match')}</small><b>${esc(buildName())}</b><span class="ka-price" data-price="${total()}">${money(total())}</span>
    <ul>${kaReasons(res).map(w => `<li>${ICON.check}<span>${esc(w)}</span></li>`).join('')}</ul>`;
  kaLogEl()?.append(card); refreshPrices(card); kaScroll();
  kaStep = 'done'; kaProgress(); setMood('happy', 2400);
  kaReplies(`<button class="btn btn-gold" data-add-build>${t('ga.add', 'Add to cart')}</button>
    <div class="ka-chips"><button class="ka-chip" data-mode="custom">${t('ga.custom2', 'Change any part myself →')}</button><button class="ka-chip" data-ga-restart>${t('ga.again', 'Ask again')}</button></div>`);
}
// Build it yourself ↔ Ask Ra (owner, 2026-11-30: "Guided … make it something like Ask Ra, our AI expert"): Ra's chat takes
// the centre column in place of the part lists; the menu and the build card with the 3D model stay where they are.
function setMode(m, scroll = true) {
  const was = mode;
  mode = m; kaRun++; $$('[data-mode]').forEach(b => b.setAttribute('aria-selected', b.dataset.mode === m && b.closest('.st-mode') ? 'true' : 'false'));
  $('[data-studio]').classList.toggle('guided', m === 'guided');
  $('[data-cx-main]').hidden = m === 'guided'; $('[data-ra]').hidden = m !== 'guided'; $('[data-cx]').classList.toggle('ra-on', m === 'guided');
  renderStudio(); if (m === 'guided') kaStart();
  if (scroll && m !== was) $(m === 'guided' ? '[data-ra]' : '[data-cx]')?.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
}
const raAv = $('[data-ra-av]'); if (raAv) raAv.innerHTML = kaSVG(30);   // Ra's face on the "Ask Ra" tab
function studioClick(e) {
  const el = e.target.closest('[data-perf-res],[data-mode],[data-sound],[data-ga],[data-ga-next],[data-ga-restart],[data-ka-skip],[data-ka-edit],[data-ka-build]');
  if (!el) return false;
  if (el.matches('[data-perf-res]')) { perfRes = +el.dataset.perfRes; renderPerf(); return true; }
  if (el.matches('[data-mode]')) { tick(); setMode(el.dataset.mode); return true; }
  if (el.matches('[data-sound]')) { sfx.muted = !sfx.muted; if (!sfx.muted) tick(); renderStudio(); return true; }
  if (el.matches('[data-ga]')) { const [k, v] = el.dataset.ga.split(':'); kaAnswer(k, v); return true; }
  if (el.matches('[data-ga-next]')) { if (kaPick.size) kaAnswer(kaStep, [...kaPick]); return true; }
  if (el.matches('[data-ga-restart]')) { tick(); setMode('guided'); return true; }
  if (el.matches('[data-ka-skip]')) { kaSkip(); return true; }
  if (el.matches('[data-ka-edit]')) { kaEdit(el.dataset.kaEdit); return true; }
  if (el.matches('[data-ka-build]')) { kaBuild(); return true; }
  return false;
}

// typed replies to Ra
document.addEventListener('submit', e => {
  const f = e.target.closest?.('[data-ka-form]'); if (!f) return; e.preventDefault();
  const i = f.querySelector('input'), v = i.value.trim(); if (!v) return; i.value = ''; kaTyped(v);
});
document.addEventListener('market:change', () => render());
// The Buy follows the customer (owner, 2026-11-30: "when the customer scrolls down the Buy button doesn't follow"): once
// the build card's own Buy is out of view, a slim bar with the build's name, its total and the same Buy slides up at
// the bottom of the screen, on every screen size; it slides away when the card's Buy is back in view.
function followBuy() {
  const main = $('[data-buy-main]'), bar = $('[data-cfg-bar]'); if (!main || !bar) return;
  const buy = $('.cfg-bar-buy', bar);
  const show = on => { bar.classList.toggle('show', on); bar.setAttribute('aria-hidden', String(!on)); buy.tabIndex = on ? 0 : -1; document.body.classList.toggle('cfg-bar-on', on); };
  new IntersectionObserver(([e]) => show(!e.isIntersecting && e.boundingClientRect.width > 0), { threshold: 0 }).observe(main);
}
// The Buy in the website's own colours (owner, 2026-11-30: "it doesn't follow our website colour, you used a normal
// green"): the shop's warm-white primary button with the lime light that travels the edge of the home page's
// "Configure your PC" (motion.js StarBorder).
const BUY_LIGHT = { color: '#B7F34A', trailColor: '#F2F0EA', duration: 5.5, thickness: 1.4, trailLength: .34, glow: .7, outset: 3 };
import('./motion.js?v=5ac0d30fa3').then(m => $$('.cx-buy').forEach(b => m.starBorder(b, BUY_LIGHT))).catch(() => {});
render();
followBuy();
if (q.get('mode') === 'guided') setMode('guided', false);
if (q.get('step')) requestAnimationFrame(() => $(`#cx-${q.get('step')}`)?.scrollIntoView({ block: 'start' }));
