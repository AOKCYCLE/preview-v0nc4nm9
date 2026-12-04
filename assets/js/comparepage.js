// Compare page (owner, 2026-11-29: "i want this comparison beside my cart … it should look better inside, like a
// benchmark, more sexy … if we are in component or product, can be compared from the same family").
// compare.js keeps the list: one per kind (graphics cards, processors, memory, … and PCs, which takes gaming PCs,
// workstations and servers together), up to four in each. This page shows one kind at a time: the products, a verdict,
// a benchmark of animated bars (the leader of each in lime, the brand's performance colour) and every specification,
// with an "only differences" switch.
// Scores are the product pages' own: GPU_PERF (RTX 5090 = 100) and CPU_PERF (gaming: Ryzen 7 9800X3D = 100,
// multi-core: Ryzen 9 9950X = 100) in power.js, GILTRO estimates from published reviews. A PC's numbers come from its
// build's parts (parts.js), or from its own attributes and spec lines when it has no build. Prices are net AED, so the
// value scores do not move with the visitor's currency; the prices shown do (money()).
import { initPage, $, $$, esc, tr, L, ICON, money, mediaHTML, hydrateMedia, stockLabel, cardName, isWide, CARD_BOX, CATEGORIES, byId, reduceMotion } from './ui.js?v=e3ae331418';
import { cmpIds, cmpGroups, removeCmp, clearCmp, CMP_MAX } from './compare.js?v=e3ae331418';
import { GPU_PERF, CPU_PERF } from './power.js?v=e3ae331418';
import { part } from './parts.js?v=e3ae331418';
import { BRAND } from './config.js?v=e3ae331418';

initPage();

// one colour per column, so a bar can be matched to its product at a glance; lime is kept for the leaders
const K = ['#F2F0EA', '#7CC8FF', '#F2A65A', '#C59BFF'];
const N = (v, d = 0) => Number(v).toLocaleString('en-US', { maximumFractionDigits: d, minimumFractionDigits: 0 });
const num = v => (typeof v === 'number' && Number.isFinite(v) && v > 0 ? v : null);
const FASTEST = () => tr('Fastest', 'الأسرع'), VALUE = () => tr('Best value', 'أفضل قيمة');
const catOf = id => CATEGORIES.find(c => c.id === id);
const groupName = g => (g === 'pcs' ? tr('PCs & workstations', 'الأجهزة ومحطات العمل') : catOf(g) ? L(catOf(g)) : g);
const shopHref = g => (g === 'pcs' ? 'shop.html?cat=systems' : `shop.html?cat=${encodeURIComponent(g)}`);
const hrefOf = p => `product.html?id=${encodeURIComponent(p.id)}`;

// ── scores ──────────────────────────────────────────────────────────────────────────────────────────────────────
const GPU_KEYS = Object.keys(GPU_PERF).sort((a, b) => b.length - a.length);   // longest first: "RTX 5070 Ti" before "RTX 5070"
const gpuScore = chip => {
  const s = ` ${String(chip || '').toUpperCase().replace(/\s+/g, ' ')} `;
  const k = GPU_KEYS.find(x => s.includes(` ${x.toUpperCase()} `) || s.includes(` ${x.toUpperCase()}]`) || s.includes(` ${x.toUpperCase()},`));
  return k ? GPU_PERF[k] : null;
};
// a processor's model number: "Core i5-12400F" → 12400F, "Ryzen 9 9950X3D" → 9950X3D, "Core Ultra 9 285K" → 285K
const cpuModel = name => String(name || '').split(/[\s\-[\](),·]+/).filter(x => /^\d{3,5}[A-Z0-9]*$/i.test(x)).pop()?.toUpperCase() || null;
const cpuScores = name => CPU_PERF[cpuModel(name)] || null;
// "768 GB DDR5", "2 × 4 TB", "500gb" → the total in GB (unit 'GB', memory: 1 TB = 1024 GB) or TB (drives: 1 TB = 1000 GB)
const sizeIn = (text, unit) => {
  const k = unit === 'TB' ? 1000 : 1024;
  let total = 0;
  for (const m of String(text || '').matchAll(/(?:(\d+)\s*[×x]\s*)?(\d+(?:\.\d+)?)\s*(TB|GB)\b/gi)) total += +m[2] * (m[3].toUpperCase() === 'TB' ? k : 1) * (+m[1] || 1);
  return total ? (unit === 'TB' ? total / k : total) : null;
};
const specOf = (p, ...keys) => { for (const k of keys) if (p.specs?.[k]) return String(p.specs[k]); return ''; };

const PCI = new WeakMap();
function pcInfo(p) {
  if (PCI.has(p)) return PCI.get(p);
  const b = p.build || {}, a = p.attrs || {};
  const get = c => { const v = b[c]; if (!v) return null; const id = typeof v === 'object' ? v.id : v; const x = part(c, id); return x ? { ...x, n: (typeof v === 'object' && v.n) || x.n || 1 } : null; };
  const g = get('gpu'), c = get('cpu'), r = get('ram'), st = get('storage'), ps = get('psu');
  const gText = specOf(p, 'Graphics', 'GPU');
  const gCount = g?.n || +(gText.match(/^\s*(\d+)\s*[×x]/)?.[1] || 1);
  const g1 = gpuScore(g?.chip || a.gpuChip || gText);
  const cName = c?.name || a.cpu || specOf(p, 'Processor', 'CPU');
  const cs = cpuScores(cName);
  const info = {
    gpu: g1 == null ? null : g1 * gCount,
    vram: g?.vram ? g.vram * gCount : sizeIn(specOf(p, 'Graphics memory') || (gText.match(/(\d+)\s*GB/i) ? `${gCount} × ${gText.match(/(\d+)\s*GB/i)[1]} GB` : ''), 'GB'),
    cpuGame: cs?.[0] ?? null, cpuMulti: cs?.[1] ?? null,
    cores: c?.cores || a.cores || +(specOf(p, 'Processor').match(/(\d+)\s*cores/i)?.[1] || 0) || null,
    ram: r?.capacity ? r.capacity * (r.n || 1) : sizeIn(specOf(p, 'Memory', 'RAM'), 'GB'),
    storage: st?.capacity ? st.capacity * (st.n || 1) : sizeIn(specOf(p, 'Storage'), 'TB'),
    psu: ps?.watt || +(specOf(p, 'Power supply', 'Power').match(/(\d{3,4})\s*W\b/)?.[1] || 0) || null,
  };
  PCI.set(p, info);
  return info;
}

// ── what each kind is measured on ──────────────────────────────────────────────────────────────────────────────
// dir: 1 higher is better, -1 lower is better, 0 just shown. norm: shown as an index, the best = 100.
// badge: the winner gets that badge on its column. lead: counts toward the benchmark leader.
const priceOf = p => num(p.price);
const per = (a, b) => (a != null && b ? a / b : null);
const GB = v => (v >= 1024 && v % 1024 === 0 ? [N(v / 1024), 'TB'] : [N(v), 'GB']);
const TBf = v => (v < 1 ? [N(v * 1000), 'GB'] : [N(v, 1), 'TB']);
const IDX_NOTE = (en, ar) => [en, ar];
const METRICS = {
  'graphics-cards': [
    { en: 'Gaming performance', ar: 'أداء الألعاب', dir: 1, badge: 'fast', get: p => gpuScore(p.attrs?.chip || p.name),
      note: IDX_NOTE('Index: RTX 5090 = 100. GILTRO estimate from published reviews.', 'مؤشر: RTX 5090 = 100. تقدير GILTRO من المراجعات المنشورة.') },
    { en: 'Video memory', ar: 'ذاكرة الرسوميات', dir: 1, unit: 'GB', get: p => num(p.attrs?.vram) },
    { en: 'Efficiency', ar: 'الكفاءة', dir: 1, norm: true, get: p => per(gpuScore(p.attrs?.chip || p.name), num(p.attrs?.power)),
      note: IDX_NOTE('Performance per watt, the best = 100.', 'الأداء لكل واط، والأفضل = 100.') },
    { en: 'Board power', ar: 'استهلاك الطاقة', dir: -1, unit: 'W', get: p => num(p.attrs?.power) },
    { en: 'Value for money', ar: 'القيمة مقابل السعر', dir: 1, norm: true, badge: 'value', get: p => per(gpuScore(p.attrs?.chip || p.name), priceOf(p)),
      note: IDX_NOTE('Performance per price, the best = 100.', 'الأداء مقابل السعر، والأفضل = 100.') },
    { en: 'Card length', ar: 'طول البطاقة', dir: -1, unit: 'mm', lead: false, get: p => num(p.attrs?.length),
      note: IDX_NOTE('Shorter cards fit more cases.', 'البطاقة الأقصر تناسب صناديق أكثر.') },
  ],
  processors: [
    { en: 'Gaming performance', ar: 'أداء الألعاب', dir: 1, badge: 'fast', get: p => cpuScores(p.name)?.[0] ?? null,
      note: IDX_NOTE('Index: Ryzen 7 9800X3D = 100. GILTRO estimate from published reviews.', 'مؤشر: Ryzen 7 9800X3D = 100. تقدير GILTRO من المراجعات المنشورة.') },
    { en: 'Multi-core performance', ar: 'أداء الأنوية المتعددة', dir: 1, get: p => cpuScores(p.name)?.[1] ?? null,
      note: IDX_NOTE('Index: Ryzen 9 9950X = 100. Rendering, compiling, encoding.', 'مؤشر: Ryzen 9 9950X = 100. الإظهار والترجمة البرمجية والترميز.') },
    { en: 'Cores', ar: 'الأنوية', dir: 1, get: p => num(p.attrs?.cores) },
    { en: 'Threads', ar: 'المسارات', dir: 1, get: p => num(p.attrs?.threads) },
    { en: 'Boost clock', ar: 'التردد الأقصى', dir: 1, unit: 'GHz', dec: 1, get: p => num(p.attrs?.boost) },
    { en: 'Package power', ar: 'استهلاك الطاقة', dir: -1, unit: 'W', get: p => num(p.attrs?.power) },
    { en: 'Value for money', ar: 'القيمة مقابل السعر', dir: 1, norm: true, badge: 'value',
      get: p => { const s = cpuScores(p.name); return s ? per((s[0] + s[1]) / 2, priceOf(p)) : null; },
      note: IDX_NOTE('Gaming and multi-core together, per price. The best = 100.', 'الألعاب والأنوية المتعددة معاً مقابل السعر. والأفضل = 100.') },
  ],
  memory: [
    { en: 'Capacity', ar: 'السعة', dir: 1, badge: 'fast', fmt: GB, get: p => num(p.attrs?.capacity) },
    { en: 'Speed', ar: 'السرعة', dir: 1, unit: 'MT/s', get: p => num(p.attrs?.speed) },
    { en: 'CAS latency', ar: 'زمن الاستجابة CAS', dir: -1, unit: 'CL', get: p => num(p.attrs?.cl) },
    { en: 'True latency', ar: 'زمن الاستجابة الفعلي', dir: -1, unit: 'ns', dec: 2, get: p => (num(p.attrs?.cl) && num(p.attrs?.speed) ? p.attrs.cl * 2000 / p.attrs.speed : null),
      note: IDX_NOTE('CL × 2000 ÷ speed: what you feel in games.', 'CL × 2000 ÷ السرعة: ما تشعر به في الألعاب.') },
    { en: 'Price per GB', ar: 'السعر لكل غيغابايت', dir: -1, badge: 'value', money: true, get: p => per(priceOf(p), num(p.attrs?.capacity)) },
  ],
  storage: [
    { en: 'Capacity', ar: 'السعة', dir: 1, badge: 'fast', fmt: TBf, get: p => num(p.attrs?.capacity) },
    { en: 'PCIe generation', ar: 'جيل PCIe', dir: 1, pre: 'Gen ', get: p => num(p.attrs?.gen) },
    { en: 'Price per TB', ar: 'السعر لكل تيرابايت', dir: -1, badge: 'value', money: true, get: p => per(priceOf(p), num(p.attrs?.capacity)) },
  ],
  hdd: [
    { en: 'Capacity', ar: 'السعة', dir: 1, badge: 'fast', fmt: TBf, get: p => num(p.attrs?.capacity) },
    { en: 'Spindle speed', ar: 'سرعة الدوران', dir: 1, unit: 'rpm', get: p => num(p.attrs?.rpm) },
    { en: 'Cache', ar: 'الذاكرة المؤقتة', dir: 1, unit: 'MB', get: p => num(p.attrs?.cache) },
    { en: 'Price per TB', ar: 'السعر لكل تيرابايت', dir: -1, badge: 'value', money: true, get: p => per(priceOf(p), num(p.attrs?.capacity)) },
  ],
  pcs: [
    { en: 'Graphics performance', ar: 'أداء الرسوميات', dir: 1, badge: 'fast', get: p => pcInfo(p).gpu,
      note: IDX_NOTE('Index: one RTX 5090 = 100; several cards add up. GILTRO estimate from published reviews.', 'مؤشر: بطاقة RTX 5090 واحدة = 100، وتُجمع البطاقات المتعددة. تقدير GILTRO من المراجعات المنشورة.') },
    { en: 'Processor: gaming', ar: 'المعالج: الألعاب', dir: 1, get: p => pcInfo(p).cpuGame,
      note: IDX_NOTE('Index: Ryzen 7 9800X3D = 100.', 'مؤشر: Ryzen 7 9800X3D = 100.') },
    { en: 'Processor: multi-core', ar: 'المعالج: الأنوية المتعددة', dir: 1, get: p => pcInfo(p).cpuMulti,
      note: IDX_NOTE('Index: Ryzen 9 9950X = 100.', 'مؤشر: Ryzen 9 9950X = 100.') },
    { en: 'Processor cores', ar: 'أنوية المعالج', dir: 1, get: p => pcInfo(p).cores },
    { en: 'Memory', ar: 'الذاكرة', dir: 1, fmt: GB, get: p => pcInfo(p).ram },
    { en: 'Graphics memory', ar: 'ذاكرة الرسوميات', dir: 1, fmt: GB, get: p => pcInfo(p).vram },
    { en: 'Storage', ar: 'التخزين', dir: 1, fmt: TBf, get: p => pcInfo(p).storage },
    { en: 'Power supply', ar: 'مزود الطاقة', dir: 0, unit: 'W', lead: false, get: p => pcInfo(p).psu },
    { en: 'Value for money', ar: 'القيمة مقابل السعر', dir: 1, norm: true, badge: 'value', get: p => { const i = pcInfo(p); return per(i.gpu ?? i.cpuMulti, priceOf(p)); },
      note: IDX_NOTE('Graphics performance per price (processor performance when a PC has no scored graphics card). The best = 100.', 'أداء الرسوميات مقابل السعر (أو أداء المعالج إن لم تكن للجهاز بطاقة مقيّمة). والأفضل = 100.') },
  ],
};
// any other kind: its numeric attributes, with a direction where the meaning is clear, then the price
const DIRS = { capacity: 1, watt: 1, wattage: 1, refresh: 1, hz: 1, dpi: 1, size: 1, fans: 1, rad: 1, maxGpu: 1, maxCooler: 1, m2: 1, slots: 1, maxMem: 1, speed: 1,
  power: -1, weight: -1, noise: -1, latency: -1, response: -1, cl: -1, length: -1 };
const UNITS = { watt: 'W', wattage: 'W', power: 'W', refresh: 'Hz', hz: 'Hz', weight: 'g', length: 'mm', maxGpu: 'mm', maxCooler: 'mm', rad: 'mm', size: '″', response: 'ms', noise: 'dB' };
const pretty = k => k.replace(/([a-z])([A-Z])/g, '$1 $2').replace(/^./, c => c.toUpperCase());
function genericMetrics(items) {
  const keys = [];
  items.forEach(p => Object.entries(p.attrs || {}).forEach(([k, v]) => { if (num(v) != null && !keys.includes(k)) keys.push(k); }));
  const ms = keys.filter(k => items.filter(p => num(p.attrs?.[k]) != null).length >= Math.min(2, items.length))
    .map(k => ({ en: pretty(k), ar: pretty(k), dir: DIRS[k] ?? 0, unit: UNITS[k], dec: 1, get: p => num(p.attrs?.[k]) }));
  return [...ms, { en: 'Price', ar: 'السعر', dir: -1, badge: 'value', money: true, get: priceOf }];
}
const metricsFor = (g, items) => METRICS[g] || genericMetrics(items);

// ── measure ─────────────────────────────────────────────────────────────────────────────────────────────────────
function measure(g, items) {
  return metricsFor(g, items).map(m => {
    let vals = items.map(p => { try { return num(m.get(p)); } catch { return null; } });
    const nums = vals.filter(v => v != null);
    if (!nums.length) return null;
    if (m.norm) { const mx = Math.max(...nums); vals = vals.map(v => (v == null ? null : v / mx * 100)); }
    const ok = vals.filter(v => v != null), max = Math.max(...ok), min = Math.min(...ok);
    const best = ok.length > 1 && max !== min && m.dir ? (m.dir > 0 ? max : min) : null;
    return { ...m, vals, max, min, best, winners: best == null ? [] : vals.map((v, i) => (v === best ? i : -1)).filter(i => i >= 0) };
  }).filter(Boolean);
}
const fmtVal = (m, v) => {
  if (v == null) return '<span class="dash">—</span>';
  if (m.money) return `<bdi>${esc(money(v))}</bdi>`;
  if (m.fmt) { const [a, u] = m.fmt(v); return `<span class="v">${esc(a)}<em>${esc(u)}</em></span>`; }
  return `<span class="v">${esc(m.pre || '')}${N(v, m.norm ? 0 : m.dec ?? 0)}${m.unit ? `<em>${esc(m.unit)}</em>` : ''}</span>`;
};

// ── render ──────────────────────────────────────────────────────────────────────────────────────────────────────
const root = $('[data-cmpx-root]'), page = $('[data-cmpx]');
let strip = null;

function headHTML(p, i, badges, lead) {
  const buy = p.price == null
    ? `<a class="btn btn-sm btn-ghost" href="${hrefOf(p)}">${tr('Request a quote', 'اطلب عرض سعر')}</a>`
    : `<button class="btn btn-sm cmpx-buy" type="button" data-add="${esc(p.id)}">${tr('Add to cart', 'أضف إلى السلة')}</button>`;
  const conf = p.build ? `<a class="btn btn-sm btn-ghost" href="configure.html?preset=${encodeURIComponent(p.id)}">${tr('Configure', 'خصّص')}</a>` : '';
  return `<article class="cmpx-head${lead ? ' is-lead' : ''}" style="--k:${K[i]}">
    <a class="cmpx-media" href="${hrefOf(p)}" tabindex="-1" aria-hidden="true">${mediaHTML(p.photo || p.media, { size: 420, alt: p.name, box: isWide(p) ? CARD_BOX : 1 })}</a>
    <span class="cmpx-num" style="--k:${K[i]}">${i + 1}</span>
    <button class="cmpx-x" type="button" data-cmpx-remove="${esc(p.id)}" aria-label="${esc(tr('Remove', 'إزالة'))}: ${esc(p.name)}" title="${esc(tr('Remove', 'إزالة'))}">${ICON.close}</button>
    ${stockLabel(p.stock) ? `<span class="cmpx-stock stock-${esc(p.stock)}">${stockLabel(p.stock)}</span>` : ''}
    <h2 class="cmpx-name"><a href="${hrefOf(p)}" title="${esc(p.name)}">${esc(cardName(p))}</a></h2>
    <div class="cmpx-badges">${badges}</div>
    <div class="cmpx-price">${p.price == null ? tr('Price on request', 'السعر عند الطلب') : esc(money(p.price))}</div>
    <div class="cmpx-acts">${buy}${conf}</div>
  </article>`;
}
const addTile = g => `<a class="cmpx-add" href="${shopHref(g)}"><i>${ICON.plus}</i><b>${tr('Add a product', 'أضف منتجاً')}</b><small>${esc(groupName(g))}</small></a>`;

function benchHTML(ms, items) {
  if (!ms.length) return `<p class="cmpx-bench-empty">${tr('No benchmark figures for these products yet: see the specifications below.', 'لا توجد أرقام قياس لهذه المنتجات بعد: راجع المواصفات أدناه.')}</p>`;
  return `<div class="cmpx-bench">${ms.map(m => {
    const hint = m.dir > 0 ? tr('Higher is better', 'الأعلى أفضل') : m.dir < 0 ? tr('Lower is better', 'الأقل أفضل') : '';
    const rows = items.map((p, i) => {
      const v = m.vals[i], isBest = m.winners.includes(i);
      const w = v == null || m.max <= 0 ? 0 : Math.max(3, v / m.max * 100);
      let delta = '';
      if (m.best != null && v != null && !isBest && m.best) {
        const pct = m.dir > 0 ? (m.best - v) / m.best * 100 : (v - m.best) / m.best * 100;
        if (pct >= 0.5) delta = `<span class="cmpx-delta">${m.dir > 0 ? '−' : '+'}${N(pct)}%</span>`;
      }
      return `<div class="cmpx-r${isBest ? ' best' : ''}${v == null ? ' none' : ''}" style="--i:${i}">
        <span class="cmpx-num" style="--k:${K[i]}">${i + 1}</span><span class="cmpx-r-name" title="${esc(p.name)}">${esc(cardName(p))}</span>
        <span class="cmpx-r-val">${delta}${fmtVal(m, v)}</span><span class="cmpx-track"><i class="cmpx-fill" style="--w:${w.toFixed(1)}%"></i></span></div>`;
    }).join('');
    const note = m.note ? `<p class="cmpx-m-note">${esc(tr(...m.note))}</p>` : '';
    return `<section class="cmpx-m"><header class="cmpx-m-h"><h3>${esc(tr(m.en, m.ar))}</h3><small>${hint}</small></header>${note}<div class="cmpx-rows">${rows}</div></section>`;
  }).join('')}</div>`;
}

function verdictHTML(ms, items, wins, leader) {
  if (items.length < 2) return '';
  const cell = (label, i, line) => `<div class="cmpx-v"><small>${label}</small><strong><span class="cmpx-num" style="--k:${K[i]}">${i + 1}</span>${esc(cardName(items[i]))}</strong><span>${line}</span></div>`;
  const out = [];
  const scored = ms.filter(m => m.best != null && m.lead !== false).length;
  if (leader != null && scored >= 2) out.push(cell(tr('Benchmark leader', 'متصدر القياسات'), leader, esc(tr(`Leads ${wins[leader]} of ${scored} benchmarks`, `يتصدر ${wins[leader]} من ${scored} قياسات`))));
  const fast = ms.find(m => m.badge === 'fast' && m.winners.length === 1);
  if (fast) {
    const i = fast.winners[0], rest = fast.vals.filter((v, j) => j !== i && v != null), next = fast.dir > 0 ? Math.max(...rest) : Math.min(...rest);
    const pct = rest.length && next ? Math.abs(fast.vals[i] - next) / next * 100 : 0;
    out.push(cell(esc(tr(fast.en, fast.ar)), i, pct >= 1 ? esc(tr(`${N(pct)}% ahead of the next best`, `متقدم بنسبة ${N(pct)}% على التالي`)) : esc(tr('Top of the group', 'الأعلى في المجموعة'))));
  }
  const val = ms.find(m => m.badge === 'value' && m.winners.length === 1);
  if (val) out.push(cell(VALUE(), val.winners[0], esc(tr('Most for your money', 'الأكثر مقابل ما تدفعه'))));
  const priced = items.map((p, i) => [p.price, i]).filter(([v]) => v != null);
  if (priced.length > 1) {
    const [lo, i] = priced.reduce((a, b) => (b[0] < a[0] ? b : a));
    out.push(cell(tr('Lowest price', 'أقل سعر'), i, esc(money(lo))));
  }
  return out.length ? `<div class="cmpx-verdict">${out.join('')}</div>` : '';
}

function specsHTML(items, cols) {
  const keys = [];
  items.forEach(p => Object.keys(p.specs || {}).forEach(k => keys.includes(k) || keys.push(k)));
  if (!keys.length) return '';
  const norm = v => String(v ?? '').trim().toLowerCase().replace(/\s+/g, ' ');
  const pad = '<div></div>'.repeat(cols - items.length);
  return keys.map(k => {
    const vals = items.map(p => p.specs?.[k]);
    const same = items.length > 1 && new Set(vals.map(norm)).size === 1;
    return `<div class="cmpx-spec cmpx-grid ${same ? 'same' : 'diff'}" style="--n:${cols}"><div class="cmpx-lab">${esc(k)}</div>${vals.map(v => `<div>${v == null || v === '' ? '<span class="dash">—</span>' : esc(v)}</div>`).join('')}${pad}</div>`;
  }).join('');
}

function emptyHTML() {
  const links = [['shop.html?cat=gaming-pcs', 'gaming-pcs'], ['workstations.html', 'workstations'], ['shop.html?cat=graphics-cards', 'graphics-cards'],
    ['shop.html?cat=processors', 'processors'], ['shop.html?cat=memory', 'memory'], ['shop.html?cat=storage', 'storage']]
    .map(([h, c]) => catOf(c) && `<a class="btn btn-sm btn-ghost" href="${h}">${esc(L(catOf(c)))}</a>`).filter(Boolean).join('');
  return `<div class="cmpx-empty"><span class="cmpx-empty-ic">${ICON.chart}</span>
    <h2>${tr('Nothing to compare yet', 'لا شيء للمقارنة بعد')}</h2>
    <p>${tr('Tap the chart icon on any product to add it here. Compare up to four of the same kind: graphics cards with graphics cards, PCs with PCs.',
      'اضغط على أيقونة الرسم البياني في أي منتج لإضافته هنا. قارن حتى أربعة منتجات من النوع نفسه: بطاقات الرسوميات معاً، والأجهزة معاً.')}</p>
    <nav aria-label="${esc(tr('Shop', 'المتجر'))}">${links}</nav></div>`;
}

function current(groups) {
  const h = decodeURIComponent(location.hash.slice(1));
  if (groups.includes(h)) return h;
  return [...groups].sort((a, b) => cmpIds(b).length - cmpIds(a).length)[0];
}

function render() {
  strip?.remove(); strip = null;
  // drop anything no longer in the catalogue
  cmpGroups().forEach(g => cmpIds(g).forEach(id => { if (!byId(id)) removeCmp(id); }));
  const groups = cmpGroups();
  const lead = $('[data-cmpx-lead]');
  if (!groups.length) {
    lead.textContent = tr('Benchmarks, value and every specification, for up to four products of the same kind.', 'القياسات والقيمة وكل المواصفات، لما يصل إلى أربعة منتجات من النوع نفسه.');
    root.innerHTML = emptyHTML();
    return;
  }
  const g = current(groups), items = cmpIds(g).map(byId).filter(Boolean), n = items.length;
  const cols = n + (n < CMP_MAX ? 1 : 0);
  lead.textContent = tr(`${n} ${groupName(g)} side by side: benchmarks, value and every specification.`, `${groupName(g)}: ${n} جنباً إلى جنب، القياسات والقيمة وكل المواصفات.`);

  const ms = measure(g, items);
  const wins = items.map(() => 0);
  ms.filter(m => m.lead !== false).forEach(m => m.winners.forEach(i => { wins[i]++; }));
  const top = Math.max(...wins), leaders = wins.map((w, i) => (w === top ? i : -1)).filter(i => i >= 0);
  const leader = n > 1 && top > 0 && leaders.length === 1 ? leaders[0] : null;
  const badges = items.map((p, i) => ms.filter(m => m.badge && m.winners.length === 1 && m.winners[0] === i)
    .map(m => (m.badge === 'fast' ? `<span class="cmpx-badge">${esc(m.en === 'Capacity' ? tr('Largest', 'الأكبر') : FASTEST())}</span>` : `<span class="cmpx-badge value">${esc(VALUE())}</span>`)).join(''));

  const tabs = `<div class="cmpx-tabs" role="tablist" aria-label="${esc(tr('Product kinds', 'أنواع المنتجات'))}">${groups.map(x => `<button class="cmpx-tab" type="button" role="tab" aria-selected="${x === g}" data-cmpx-tab="${esc(x)}">${esc(groupName(x))}<b>${cmpIds(x).length}</b></button>`).join('')}
    <button class="cmpx-clear" type="button" data-cmpx-clear="${esc(g)}">${tr('Clear this list', 'امسح هذه القائمة')}</button></div>`;
  const heads = `<div class="cmpx-scroll"><div class="cmpx-grid cmpx-heads" style="--n:${cols}"><div class="cmpx-lab"><small>${esc(tr(`Up to ${CMP_MAX} ${groupName(g)}`, `حتى ${CMP_MAX} من ${groupName(g)}`))}</small></div>
    ${items.map((p, i) => headHTML(p, i, badges[i], i === leader)).join('')}${n < CMP_MAX ? addTile(g) : ''}</div></div>`;
  const hint = n < 2 ? `<p class="cmpx-hint">${tr('Add one more to see who wins.', 'أضف منتجاً آخر لترى من يفوز.')} <a href="${shopHref(g)}">${esc(tr(`Browse ${groupName(g)}`, `تصفح ${groupName(g)}`))}</a></p>` : '';
  const bench = `<section class="cmpx-sec" aria-labelledby="cmpx-bench-h"><header class="cmpx-sec-h"><div><p class="eyebrow">${tr('Benchmark', 'القياس')}</p><h2 id="cmpx-bench-h">${tr('Who wins, and by how much.', 'من يفوز، وبأي فارق.')}</h2></div>
    <p>${tr('Bars compare each figure; the leader glows. Scores are GILTRO estimates from published reviews, the same as on our product pages.', 'تقارن الأشرطة كل رقم، ويضيء المتصدر. النتائج تقديرات GILTRO من المراجعات المنشورة، كما في صفحات منتجاتنا.')}</p></header>
    ${verdictHTML(ms, items, wins, leader)}${benchHTML(ms, items)}</section>`;
  const specRows = specsHTML(items, cols);
  const specs = specRows ? `<section class="cmpx-sec" aria-labelledby="cmpx-spec-h"><header class="cmpx-sec-h"><div><p class="eyebrow">${tr('Specifications', 'المواصفات')}</p><h2 id="cmpx-spec-h">${tr('Every detail, line by line.', 'كل التفاصيل، سطراً بسطر.')}</h2></div>
    ${n > 1 ? `<label class="cmpx-tools"><input type="checkbox" data-cmpx-diff${page.classList.contains('only-diff') ? ' checked' : ''}>${tr('Only differences', 'الاختلافات فقط')}</label>` : ''}</header>
    <div class="cmpx-scroll"><div class="cmpx-specs">${specRows}</div></div></section>` : '';
  root.innerHTML = tabs + heads + hint + (n > 1 ? bench : '') + specs;
  hydrateMedia(root);

  // the sticky strip: names and prices stay in view once the columns scroll away (desktop)
  strip = document.createElement('div');
  strip.className = 'cmpx-strip'; strip.setAttribute('aria-hidden', 'true');
  strip.innerHTML = `<div class="container"><div class="cmpx-grid" style="--n:${cols}"><div></div>${items.map((p, i) => `<a class="cmpx-chip" href="${hrefOf(p)}" tabindex="-1"><span class="cmpx-num" style="--k:${K[i]}">${i + 1}</span><span><b>${esc(cardName(p))}</b><small>${p.price == null ? tr('Price on request', 'السعر عند الطلب') : esc(money(p.price))}</small></span></a>`).join('')}${n < CMP_MAX ? '<div></div>' : ''}</div></div>`;
  document.body.append(strip);
  placeStrip();

  // bars grow when they come into view
  const bars = $$('.cmpx-m', root);
  if (reduceMotion || !('IntersectionObserver' in window)) bars.forEach(b => b.classList.add('in'));
  else { const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .25 }); bars.forEach(b => io.observe(b)); }

  // phones: the product columns of the heads and the spec table scroll sideways together
  const scrollers = $$('.cmpx-scroll', root);
  scrollers.forEach(s => s.addEventListener('scroll', () => { if (s._sync) { s._sync = 0; return; } scrollers.forEach(o => { if (o !== s && o.scrollLeft !== s.scrollLeft) { o._sync = 1; o.scrollLeft = s.scrollLeft; } }); }, { passive: true }));
}

function placeStrip() {
  if (!strip) return;
  const heads = $('.cmpx-heads', root), hdr = $('#site-header');
  if (!heads) return;
  const r = heads.getBoundingClientRect(), top = Math.max(0, hdr ? hdr.getBoundingClientRect().bottom : 0);
  strip.style.top = `${top}px`;
  strip.classList.toggle('on', r.bottom < top + 40 && $('.cmpx-specs, .cmpx-bench', root)?.getBoundingClientRect().bottom > top + 120);
}
let raf = 0;
addEventListener('scroll', () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; placeStrip(); }); }, { passive: true });

document.addEventListener('click', e => {
  const tab = e.target.closest('[data-cmpx-tab]'), rm = e.target.closest('[data-cmpx-remove]'), clr = e.target.closest('[data-cmpx-clear]');
  if (tab) { history.replaceState(null, '', `#${tab.dataset.cmpxTab}`); render(); }
  else if (rm) removeCmp(rm.dataset.cmpxRemove);
  else if (clr) { clearCmp(clr.dataset.cmpxClear); history.replaceState(null, '', location.pathname + location.search); }
});
document.addEventListener('change', e => { if (e.target.matches('[data-cmpx-diff]')) page.classList.toggle('only-diff', e.target.checked); });
document.addEventListener('compare:change', render);
document.addEventListener('market:change', render);
addEventListener('hashchange', render);

// page text, crumbs and title in the reader's language
$('[data-cmpx-eyebrow]').textContent = tr('Compare', 'قارن');
$('[data-cmpx-title]').textContent = tr('Side by side.', 'جنباً إلى جنب.');
$('[data-crumbs]').innerHTML = `<a href="index.html">${tr('Home', 'الرئيسية')}</a><span aria-hidden="true">/</span><span>${tr('Compare', 'قارن')}</span>`;
document.title = `${tr('Compare', 'قارن')} — ${BRAND.name}`;
render();
