// GILTRO AK workstations — landing page (owner, 2026-11-29: "Workstations page … like HYPERPC's, in our own words").
// Four families (AK5, AK7, AK9, AKX) × Plus / Pro / Max / Ultra / AI, from ak-range.js: twenty models, each family's five
// in one row, cheapest first (owner, 2026-12-03: "5 each category and then 5 in the row"). Every model is a real build of
// catalogue parts: its card shows the case it ships in (the case maker's photo of the empty case, until the owner's own
// photos arrive), its price is the shop's, and "Configure" opens it in the PC builder.
import { initPage, $, $$, esc, money, taxNote, refreshPrices, PRODUCTS, byId, ICON } from './ui.js?v=a1937222a7';
import { inCmp } from './compare.js?v=a1937222a7';   // the compare list (owner, 2026-11-29); ui.js handles every [data-cmp] button
import { tr } from './i18n.js?v=a1937222a7';
import { part, fullName } from './parts.js?v=a1937222a7';
import { AK_SERIES, AK_FAMILIES, AK_TIERS } from './ak-range.js?v=a1937222a7';
import { WARRANTY_YEARS } from './config.js?v=a1937222a7';
import { APP_LOGOS } from './app-logos.js?v=a1937222a7';   // Simple Icons marks (tools/catalog/app_logos.py)

initPage();
const root = $('[data-ws]');
const MODELS = PRODUCTS.filter(p => p.cat === 'workstations' && AK_SERIES[p.series]);
// a family's five in the ladder's order (Plus → AI), which is also their price order (ak-range.js)
const rung = p => { const i = AK_TIERS.indexOf(p.tier); return i < 0 ? AK_TIERS.length : i; };
const fam = f => MODELS.filter(p => p.series === f).sort((a, b) => rung(a) - rung(b) || a.price - b.price);
// Full audit 2026-12: the AK AI models (merged in from the Seshat range) are catalogue products with a written spec sheet
// and no parts list (p.build); the page stopped at the first of them and showed nothing below the header. Their key facts
// are read from the spec sheet instead (Processor "… · 12 cores / 24 threads", Graphics "… 32 GB", Memory "32 GB DDR5-6000" …).
const num = (s, rx) => { const m = String(s || '').match(rx); return m ? +m[1] : undefined; };
const fromSpecs = (p, k) => {
  const s = p.specs || {};
  const text = String({ cpu: s.Processor, gpu: s.Graphics, ram: s.Memory, storage: s.Storage, cooling: s.Cooling, psu: s['Power supply'], case: s.Case }[k] || '');
  const name = text.split(' · ')[0];
  if (k === 'cpu') return { src: 'catalog', name, cores: num(text, /(\d+)\s*cores/i) ?? '—', threads: num(text, /(\d+)\s*threads/i) ?? '—' };
  if (k === 'gpu') return { src: 'catalog', name, n: num(text, /^(\d+)\s*[×x]\s/) || 1, chip: name.replace(/^\d+\s*[×x]\s*/, '').replace(/\s+\d+\s*GB\b.*$/i, ''), vram: num(text, /(\d+)\s*GB/i) || 0 };
  if (k === 'ram') return { src: 'catalog', name, capacity: num(text, /(\d+)\s*GB/i) || 0, type: text, speed: num(text, /DDR\d-(\d+)/i) };
  if (k === 'storage') { const tb = num(text, /(\d+(?:\.\d+)?)\s*TB/i); return { src: 'catalog', name, capacity: tb ?? (num(text, /(\d+)\s*GB/i) || 0), gen: num(text, /PCIe\s*(\d)/i) }; }
  if (k === 'psu') return { src: 'catalog', name, watt: num(text, /(\d+)\s*W\b/), efficiency: (text.match(/80 PLUS \w+/i) || [''])[0] };
  return { src: 'catalog', name };
};
const P = (p, k) => (p.build ? part(k, p.build[k]) : fromSpecs(p, k));
const nOf = x => x?.n || 1;
const one = (k, x) => (x?.of ? part(k, x.of) : x);
const gb = v => (v >= 1024 ? `${v / 1024} TB` : `${v} GB`);
const cpuShort = c => fullName(c).replace(/^(AMD|Intel)\s+/, '').replace(/\s+(Desktop\s+)?Processor.*$/i, '').replace(/,.*$/, '');
const gpuShort = g => `${nOf(g) > 1 ? `${nOf(g)} × ` : ''}${one('gpu', g)?.chip || fullName(g)}`;
const vram = g => (one('gpu', g)?.vram || 0) * nOf(g);
const priceOf = p => `<b class="ws-price" data-price="${p.price}">${money(p.price)}</b>`;
const FROM = f => Math.min(...fam(f).map(p => p.price));
const L = (en, ar) => esc(tr(en, ar));
const href = { cfg: p => `configure.html?preset=${encodeURIComponent(p.id)}`, pdp: p => `product.html?id=${encodeURIComponent(p.id)}` };
const img = (p, cls = '') => { const ph = p.photo?.src ? p.photo : p.media?.kind === 'img' && p.media.src ? p.media : null;   // AK AI: the case's cut-out
  return ph ? `<img class="${cls}" src="${esc(ph.src)}" alt="${esc(ph.caseName || ph.alt || p.name)}" loading="lazy" decoding="async" width="${ph.w || 600}" height="${ph.h || 900}">` : ''; };
const SVG = d => `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const IC = {
  cpu: '<rect x="6" y="6" width="12" height="12" rx="1.5"/><rect x="9.5" y="9.5" width="5" height="5"/><path d="M9 3v3M15 3v3M9 18v3M15 18v3M3 9h3M3 15h3M18 9h3M18 15h3"/>',
  gpu: '<rect x="3" y="7" width="18" height="10" rx="1.5"/><circle cx="9" cy="12" r="2.5"/><circle cx="15.5" cy="12" r="2.5"/>',
  ram: '<rect x="3" y="8" width="18" height="7" rx="1"/><path d="M6 15v2M10 15v2M14 15v2M18 15v2"/>',
  ssd: '<rect x="5" y="3" width="14" height="18" rx="1.5"/><path d="M8 7h8M8 11h8M12 17h.01"/>',
  hand: '<path d="M7 11V6a1.5 1.5 0 0 1 3 0v4M10 10V4.5a1.5 1.5 0 0 1 3 0V10M13 10V5.5a1.5 1.5 0 0 1 3 0V11M16 11V8a1.5 1.5 0 0 1 3 0v6a7 7 0 0 1-7 7h-1a6 6 0 0 1-5-2.7L3.5 14a1.5 1.5 0 0 1 2.4-1.8L7 13.5"/>',
  test: '<path d="M4 18h16M6 18V9M10 18V5M14 18v-7M18 18v-4"/>',
  shield: '<path d="M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6z"/><path d="M9 12l2 2 4-4"/>',
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>',
  arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
};

// ── What each field and each program needs (our recommendations) ─────────────────────────────────────────────────
const FIELDS = [
  { id: 'ai', en: 'AI & machine learning', ar: 'الذكاء الاصطناعي وتعلم الآلة', d: ['Train, fine-tune and run models locally, with professional graphics memory and ECC memory for long jobs.', 'درّب النماذج واضبطها وشغّلها محلياً، بذاكرة رسوميات احترافية وذاكرة ECC للمهام الطويلة.'], ids: ['ak5-ai', 'ak7-ai', 'ak9-ai', 'akx-ai'] },
  { id: 'vfx', en: '3D, VFX & rendering', ar: 'ثلاثي الأبعاد والمؤثرات والتصيير', d: ['Heavy scenes, simulations and final frames on RTX 5090 and RTX PRO graphics.', 'مشاهد ثقيلة ومحاكاة وإطارات نهائية على RTX 5090 وRTX PRO.'], ids: ['ak5-max', 'ak7-pro', 'ak7-max', 'ak9-max', 'akx-max'] },
  { id: 'video', en: 'Video & colour', ar: 'الفيديو وتدرج الألوان', d: ['Smooth 4K–8K timelines, fast exports and colour grading without proxies.', 'خطوط زمنية سلسة من 4K إلى 8K وتصدير سريع وتدرج ألوان دون ملفات بديلة.'], ids: ['ak5-plus', 'ak5-pro', 'ak5-max'] },
  { id: 'eng', en: 'Engineering & simulation', ar: 'الهندسة والمحاكاة', d: ['CAE, CFD and finite-element work that scales with every core and every memory channel.', 'أعمال CAE وCFD والعناصر المحدودة التي تتسارع مع كل نواة وكل قناة ذاكرة.'], ids: ['ak7-plus', 'ak7-ultra', 'ak9-plus', 'ak9-pro', 'ak9-ultra', 'akx-pro'] },
  { id: 'cad', en: 'Design & CAD', ar: 'التصميم والرسم الهندسي', d: ['High clock speeds keep 2D/3D modelling and Adobe work instant.', 'الترددات العالية تبقي النمذجة ثنائية وثلاثية الأبعاد وأعمال Adobe فورية.'], ids: ['ak5-plus', 'ak5-pro', 'ak7-plus'] },
  { id: 'game', en: 'Game development', ar: 'تطوير الألعاب', d: ['Fast shader compiles, light builds and play-in-editor at full quality.', 'ترجمة سريعة للمظللات وبناء الإضاءة والتشغيل داخل المحرر بأعلى جودة.'], ids: ['ak5-max', 'ak7-pro', 'ak9-plus'] },
];
const APP_CATS = [['all', 'All programs', 'كل البرامج'], ['3d', '3D & VFX', 'ثلاثي الأبعاد والمؤثرات'], ['video', 'Video', 'الفيديو'],
  ['game', 'Game development', 'تطوير الألعاب'], ['eng', 'Engineering & CAD', 'الهندسة والتصميم'], ['ai', 'AI & data', 'الذكاء الاصطناعي والبيانات']];
const A = (name, logos, cats, pts, ids) => ({ name, logos, cats, pts, ids: ids.filter(id => byId(id)) });
const APPS = [
  A('Blender', ['blender'], ['3d'], [['Cycles renders on the GPU with OptiX, so the graphics card sets the pace.', 'يعمل Cycles على المعالج الرسومي عبر OptiX، فبطاقة الرسوميات تحدد السرعة.'],
    ['Heavy scenes and simulations fit in 32 GB of graphics memory and up.', 'المشاهد والمحاكاة الثقيلة تتسع في 32 جيجا من ذاكرة الرسوميات وأكثر.']], ['ak5-pro', 'ak5-max', 'ak7-pro']),
  A('Autodesk Maya', ['autodeskmaya'], ['3d'], [['Fast cores keep rigging and animation playback smooth.', 'الأنوية السريعة تبقي التحريك وتشغيل الرسوم المتحركة سلساً.'],
    ['Arnold GPU and the viewport run on NVIDIA RTX graphics.', 'يعمل Arnold GPU ونافذة العرض على رسوميات NVIDIA RTX.']], ['ak5-max', 'ak7-pro']),
  A('Autodesk 3ds Max', ['autodesk'], ['3d'], [['Modelling leans on single-core speed: high-clock processors first.', 'النمذجة تعتمد على سرعة النواة الواحدة: المعالجات عالية التردد أولاً.'],
    ['V-Ray GPU and Arnold render on RTX cards; more memory, bigger scenes.', 'يصيّر V-Ray GPU وArnold على بطاقات RTX؛ ذاكرة أكبر لمشاهد أكبر.']], ['ak5-max', 'ak7-max']),
  A('SideFX Houdini', ['houdini'], ['3d'], [['Pyro, FLIP and Vellum simulations use every core and plenty of memory.', 'محاكاة Pyro وFLIP وVellum تستخدم كل نواة وذاكرة كبيرة.'],
    ['Karma XPU renders on the processor and graphics together.', 'يصيّر Karma XPU على المعالج والرسوميات معاً.']], ['ak7-max', 'ak9-max', 'akx-max']),
  A('Cinema 4D & Redshift', ['cinema4d'], ['3d'], [['Redshift renders on the GPU: graphics memory and CUDA cores decide the speed.', 'يصيّر Redshift على المعالج الرسومي: ذاكرة الرسوميات وأنوية CUDA تحدد السرعة.'],
    ['Multi-GPU builds also suit OctaneRender and V-Ray GPU.', 'الأجهزة متعددة المعالجات الرسومية تناسب أيضاً OctaneRender وV-Ray GPU.']], ['ak5-max', 'ak7-max', 'ak9-max']),
  A('Unreal Engine 5', ['unrealengine'], ['game', '3d'], [['Shader compiles and light builds scale with processor cores.', 'ترجمة المظللات وبناء الإضاءة تتسارع مع عدد أنوية المعالج.'],
    ['Lumen, Nanite and virtual production want a strong RTX card.', 'Lumen وNanite والإنتاج الافتراضي تحتاج بطاقة RTX قوية.']], ['ak5-max', 'ak7-pro', 'ak9-plus']),
  A('Unity', ['unity'], ['game'], [['High clocks keep the editor quick; more cores shorten builds.', 'الترددات العالية تبقي المحرر سريعاً، والأنوية الأكثر تختصر وقت البناء.'],
    ['RTX graphics for real-time lighting and play-testing at full quality.', 'رسوميات RTX للإضاءة الفورية واختبار اللعب بأعلى جودة.']], ['ak5-pro', 'ak5-max']),
  A('DaVinci Resolve', ['davinciresolve'], ['video'], [['Colour, effects and noise reduction run on the GPU.', 'تدرج الألوان والمؤثرات وإزالة التشويش تعمل على المعالج الرسومي.'],
    ['4K grades run well on 16 GB of graphics memory; 8K and heavy Fusion work want 32 GB.', 'تدرج 4K يعمل جيداً بذاكرة رسوميات 16 جيجا، و8K وأعمال Fusion الثقيلة تحتاج 32 جيجا.']], ['ak5-pro', 'ak5-max']),
  A('Adobe Premiere Pro', [['Pr', '#9999FF']], ['video'], [['Hardware decoding and GPU effects keep 4K timelines in real time.', 'فك الترميز بالعتاد ومؤثرات المعالج الرسومي تبقي خطوط 4K الزمنية فورية.'],
    ['32 GB for HD and 4K edits; 64 GB for multicam with After Effects open.', '32 جيجا لتحرير HD و4K، و64 جيجا لتحرير متعدد الكاميرات مع فتح After Effects.']], ['ak5-plus', 'ak5-pro']),
  A('AutoCAD', ['autocad'], ['eng'], [['Mostly single-threaded: the highest clock speed matters most.', 'يعمل غالباً على نواة واحدة: أعلى تردد هو الأهم.'],
    ['An AK5 handles large drawings, with room to grow.', 'يتعامل AK5 مع الرسومات الكبيرة، مع مساحة للتوسع.']], ['ak5-plus', 'ak5-pro']),
  A('SolidWorks', ['dassaultsystemes'], ['eng'], [['Rebuilds run on high-clock cores; simulation uses many more.', 'إعادة البناء تعتمد على أنوية عالية التردد، والمحاكاة تستخدم عدداً أكبر منها.'],
    ['Large assemblies want plenty of memory and fast storage.', 'التجميعات الكبيرة تحتاج ذاكرة كبيرة وتخزيناً سريعاً.']], ['ak5-plus', 'ak7-plus', 'akx-pro']),
  A('Ansys', ['ansys'], ['eng'], [['Mechanical and Fluent solvers scale across cores and memory channels.', 'محللات Mechanical وFluent تتسارع عبر الأنوية وقنوات الذاكرة.'],
    ['ECC memory keeps long runs correct.', 'ذاكرة ECC تحافظ على دقة الحسابات الطويلة.']], ['ak7-plus', 'ak9-plus', 'akx-pro']),
  A('Siemens NX & STAR-CCM+', ['siemens'], ['eng'], [['CFD meshes grow with core count and memory bandwidth.', 'شبكات CFD تكبر مع عدد الأنوية وعرض نطاق الذاكرة.'],
    ['Digital twins and multiphysics on Threadripper PRO and EPYC.', 'التوائم الرقمية والمحاكاة متعددة الفيزياء على Threadripper PRO وEPYC.']], ['ak9-pro', 'akx-pro']),
  A('COMSOL', ['comsol'], ['eng'], [['Multiphysics models are memory-hungry: up to a terabyte of ECC.', 'نماذج المحاكاة متعددة الفيزياء تستهلك الذاكرة: حتى تيرابايت من ECC.'],
    ['Eight memory channels keep the solver fed.', 'ثماني قنوات ذاكرة تغذي المحلل باستمرار.']], ['akx-pro', 'ak9-pro']),
  A('PyTorch & TensorFlow', ['pytorch', 'tensorflow'], ['ai'], [['Graphics memory sets how big a model and batch you can train.', 'ذاكرة الرسوميات تحدد حجم النموذج والدفعة التي يمكنك تدريبها.'],
    ['From two 72 GB RTX PRO 5000s to three 96 GB RTX PRO 6000s for serious training.', 'من بطاقتي RTX PRO 5000 بذاكرة 72 جيجا حتى ثلاث RTX PRO 6000 بذاكرة 96 جيجا للتدريب الجاد.']], ['ak5-ai', 'ak7-ai', 'akx-ai']),
  A('Local LLMs & Hugging Face', ['huggingface', 'nvidia'], ['ai'], [['Run large open models on your own desk, with no data leaving it.', 'شغّل النماذج المفتوحة الكبيرة على مكتبك، دون أن تغادر بياناتك.'],
    ['Up to 288 GB of graphics memory and 2 TB of system memory.', 'حتى 288 جيجا من ذاكرة الرسوميات و2 تيرابايت من ذاكرة النظام.']], ['ak5-ai', 'ak9-ai', 'akx-ai']),
];
// a mark on a tile in its brand colour; a brand too dark to read on our dark cards fills its tile instead
const WORDMARK = { ansys: '-0.5 7.8 25 8.4', siemens: '-0.5 9.6 25 4.8', comsol: '-0.5 10.5 25 3' };   // their letters' bounds in the 24 × 24 box
const lum = h => { const n = parseInt(h.slice(1), 16); return (.2126 * (n >> 16 & 255) + .7152 * (n >> 8 & 255) + .0722 * (n & 255)) / 255; };
const logo = l => {
  if (Array.isArray(l)) return `<span class="ws-logo is-mono" style="--brand:${l[1]}" aria-hidden="true"><b>${esc(l[0])}</b></span>`;
  const m = APP_LOGOS[l]; if (!m) return '';
  const wide = WORDMARK[l];   // a wordmark is drawn wide, cropped to its letters, or it reads as a thin line
  return `<span class="ws-logo${lum(m.hex) < .3 ? ' is-solid' : ''}${wide ? ' is-wide' : ''}" style="--brand:${m.hex}"><svg viewBox="${wide || '0 0 24 24'}" role="img" aria-label="${esc(m.title)}"><path d="${m.path}"/></svg></span>`;
};

// ── Sections ─────────────────────────────────────────────────────────────────────────────────────────────────────
const hero = () => `
  <section class="ws-hero" aria-labelledby="ws-h1">
    <div class="ws-hero-glow" aria-hidden="true"></div>
    <div class="container ws-hero-in">
      <p class="eyebrow">${L('GILTRO AK workstations', 'محطات عمل GILTRO AK')}</p>
      <h1 id="ws-h1" class="ws-h1">${L('Built for the work', 'مصممة للعمل')} <em class="gold-ink">${L('that pays the bills.', 'الذي يصنع دخلك.')}</em></h1>
      <p class="lead ws-lead">${L('Twenty workstations in four families, five in each — from a fast creator desk to server silicon with two terabytes of memory. Hand-built in Dubai, tested before they ship, and open to change part by part.', 'عشرون محطة عمل في أربع عائلات، خمس في كل منها — من مكتب سريع للمبدعين إلى معالجات الخوادم مع 2 تيرابايت من الذاكرة. تُجمَّع يدوياً في دبي وتُختبر قبل الشحن، ويمكنك تغيير أي قطعة فيها.')}</p>
      <div class="ws-cta">
        <a class="btn btn-gold" href="#ws-families">${L('Choose your AK', 'اختر محطة AK')}</a>
        <a class="btn btn-ghost" href="configure.html?preset=ak7-pro">${L('Open the configurator', 'افتح أداة التهيئة')}</a>
      </div>
    </div>
    <div class="container ws-stage" role="list">
      ${AK_FAMILIES.map(f => { const S = AK_SERIES[f], p = fam(f)[0]; return `
        <a class="ws-stage-item" role="listitem" href="#ws-${f}" style="--ac:var(--ws-${f})">
          <span class="ws-stage-img">${p ? img(p) : ''}</span>
          <span class="ws-stage-name">${esc(S.name)}</span>
          <span class="ws-stage-sub">${L(S.epithet, S.epithetAr)}</span>
          <span class="ws-stage-from">${L('from', 'ابتداءً من')} <b data-price="${FROM(f)}">${money(FROM(f))}</b></span>
        </a>`; }).join('')}
    </div>
  </section>`;

const famNav = () => `
  <nav class="ws-famnav" aria-label="${L('Workstation families', 'عائلات محطات العمل')}">
    <div class="container ws-famnav-in">
      ${AK_FAMILIES.map(f => `<a href="#ws-${f}" data-famlink="ws-${f}">${esc(AK_SERIES[f].name)}</a>`).join('')}
      <a href="#ws-field" data-famlink="ws-field">${L('By field', 'حسب المجال')}</a><a href="#ws-apps" data-famlink="ws-apps">${L('By software', 'حسب البرنامج')}</a><a href="#ws-compare" data-famlink="ws-compare">${L('Compare', 'قارن')}</a>
    </div>
  </nav>`;

const keyParts = p => {
  const c = P(p, 'cpu'), g = P(p, 'gpu'), r = P(p, 'ram'), s = P(p, 'storage');
  const hdd = Object.keys(p.extras || {}).length && /\+/.test(p.specs?.Storage || '') ? ` + ${esc((p.specs.Storage.split(' + ')[1] || '').replace(/\s*Hard Drive.*$/i, '').replace(/NAS\s*/i, ''))}` : '';
  return `<ul class="ws-parts">
    <li>${SVG(IC.cpu)}<span><bdi>${esc(cpuShort(c))}</bdi><small>${c.cores} ${L('cores', 'نواة')} · ${c.threads} ${L('threads', 'مسار')}</small></span></li>
    <li>${SVG(IC.gpu)}<span><bdi>${esc(gpuShort(g))}</bdi><small><bdi>${gb(vram(g))}</bdi> ${L('graphics memory', 'ذاكرة رسوميات')}</small></span></li>
    <li>${SVG(IC.ram)}<span><bdi>${gb(r.capacity)} ${/RDIMM|ECC/i.test(`${r.type} ${fullName(r)}`) ? 'DDR5 ECC' : 'DDR5'}</bdi><small><bdi>${esc(r.speed ? `${r.speed} MT/s` : '')}</bdi></small></span></li>
    <li>${SVG(IC.ssd)}<span><bdi>${gb(s.capacity * (s.capacity < 50 ? 1024 : 1))} NVMe${hdd}</bdi><small><bdi>${s.gen ? `PCIe ${s.gen}.0` : ''}</bdi></small></span></li>
  </ul>`;
};
const card = p => `
  <article class="ws-card" id="m-${esc(p.id)}" data-model="${esc(p.id)}">
    <a class="ws-card-img" href="${href.pdp(p)}" tabindex="-1" aria-hidden="true">${img(p)}
      <span class="ws-card-tags"><b>${P(p, 'cpu').cores} ${L('cores', 'نواة')}</b><b><bdi>${gb(vram(P(p, 'gpu')))}</bdi> ${L('graphics', 'رسوميات')}</b></span></a>
    <button class="card-cmp ws-cmp" type="button" data-cmp="${esc(p.id)}" aria-pressed="${inCmp(p.id)}" aria-label="${L('Compare', 'قارن')}: ${esc(p.name)}" title="${L('Add to compare', 'أضف إلى المقارنة')}">${ICON.chart}</button>
    <div class="ws-card-body">
      <p class="ws-tier">${esc(p.tier || p.name.replace(AK_SERIES[p.series]?.name || '', '').trim())}</p>
      <h3 class="ws-name"><a href="${href.pdp(p)}">${esc(p.name)}</a></h3>
      <p class="ws-purpose">${p.overview ? L(p.overview, p.overviewAr) : esc(p.specs?.['Made for'] || p.short || '')}</p>
      ${keyParts(p)}
      <div class="ws-buy">
        <span class="ws-from">${priceOf(p)}<small data-tax-note>${esc(taxNote())}</small></span>
        <span class="ws-btns">${p.build ? `<a class="btn btn-gold" href="${href.cfg(p)}">${L('Configure', 'خصّص')}</a><a class="btn btn-ghost" href="${href.pdp(p)}">${L('Details', 'التفاصيل')}</a>`
          : `<a class="btn btn-gold" href="${href.pdp(p)}">${L('Details', 'التفاصيل')}</a>`}</span>
      </div>
    </div>
  </article>`;
const family = f => { const S = AK_SERIES[f]; return `
  <section class="section ws-family" id="ws-${f}" style="--ac:var(--ws-${f})" aria-labelledby="ws-${f}-h">
    <div class="container">
      <header class="ws-fam-head">
        <div>
          <p class="eyebrow">${L(S.epithet, S.epithetAr)}</p>
          <h2 class="ws-fam-name" id="ws-${f}-h">${esc(S.name)}</h2>
          <p class="lead">${L(S.desc, S.descAr)}</p>
        </div>
        <ul class="ws-highlights">${S.highlights.map((h, i) => `<li>${L(h, S.highlightsAr[i])}</li>`).join('')}</ul>
      </header>
      <div class="ws-grid" data-track-list="Workstations: ${esc(S.name)}">${fam(f).map(card).join('')}</div>
    </div>
  </section>`; };

const fields = () => `
  <section class="section ws-fields" id="ws-field" aria-labelledby="ws-field-h">
    <div class="container">
      <header class="sec-head"><p class="eyebrow">${L('Choose by field', 'اختر حسب المجال')}</p>
        <h2 class="h-1 ink" id="ws-field-h">${L('Start from', 'ابدأ من')} <em class="gold-ink">${L('what you do.', 'طبيعة عملك.')}</em></h2></header>
      <div class="ws-field-grid">
        ${FIELDS.map(x => `<article class="ws-field">
          <h3>${L(x.en, x.ar)}</h3><p class="muted">${L(...x.d)}</p>
          <ul>${x.ids.map(byId).filter(Boolean).map(p => `<li><a href="#m-${esc(p.id)}" data-jump="${esc(p.id)}"><span>${esc(p.name)}</span><b data-price="${p.price}">${money(p.price)}</b></a></li>`).join('')}</ul>
        </article>`).join('')}
      </div>
    </div>
  </section>`;

const apps = () => `
  <section class="section ws-apps" id="ws-apps" aria-labelledby="ws-apps-h">
    <div class="container">
      <header class="sec-head split"><div><p class="eyebrow">${L('Choose by software', 'اختر حسب البرنامج')}</p>
        <h2 class="h-1 ink" id="ws-apps-h">${L('Pick your program.', 'اختر برنامجك.')} <em class="gold-ink">${L('We pick the machine.', 'ونحن نختار الجهاز.')}</em></h2></div>
      </header>
      <div class="ws-appcats" role="tablist" aria-label="${L('Fields', 'المجالات')}">
        ${APP_CATS.map(([id, en, ar], i) => `<button type="button" role="tab" aria-selected="${i === 0}" data-appcat="${id}">${L(en, ar)}</button>`).join('')}
      </div>
      <div class="ws-app-grid">
        ${APPS.map(a => `<article class="ws-app" data-cats="${a.cats.join(' ')}">
          <div class="ws-app-logos">${a.logos.map(logo).join('')}</div>
          <h3><bdi>${esc(a.name)}</bdi></h3>
          <ul class="ws-app-pts">${a.pts.map(([en, ar]) => `<li>${L(en, ar)}</li>`).join('')}</ul>
          <p class="ws-app-h">${L('Our picks', 'اختياراتنا')}</p>
          <div class="ws-app-models">${a.ids.map(byId).filter(Boolean).map(p => `<a href="#m-${esc(p.id)}" data-jump="${esc(p.id)}" style="--ac:var(--ws-${p.series})"><span>${esc(p.name)}</span><b data-price="${p.price}">${money(p.price)}</b></a>`).join('')}</div>
        </article>`).join('')}
      </div>
    </div>
  </section>`;

const ROWS = [
  [['Processor', 'المعالج'], p => cpuShort(P(p, 'cpu'))],
  [['Cores / threads', 'الأنوية / المسارات'], p => `${P(p, 'cpu').cores} / ${P(p, 'cpu').threads}`],
  [['Graphics', 'الرسوميات'], p => gpuShort(P(p, 'gpu'))],
  [['Graphics memory', 'ذاكرة الرسوميات'], p => gb(vram(P(p, 'gpu')))],
  [['Memory', 'الذاكرة'], p => `${gb(P(p, 'ram').capacity)} DDR5${/RDIMM/i.test(P(p, 'ram').type || '') ? ' ECC' : ''}`],
  [['Storage', 'التخزين'], p => { const s = P(p, 'storage'), hdd = (p.specs?.Storage || '').split(' + ')[1]; return `${gb(s.capacity * (s.capacity < 50 ? 1024 : 1))} NVMe${hdd ? ` + ${hdd.match(/(\d+)\s*TB/i)?.[1] || ''} TB HDD` : ''}`; }],
  [['Cooling', 'التبريد'], p => fullName(P(p, 'cooling')).replace(/,.*$/, '').replace(/\s+(\d{3}\s?mm\s+)?(All-in-One|AIO|CPU Cooler|Liquid).*$/i, '').replace('Custom hardline loop · ', `${tr('Custom water loop', 'دائرة تبريد مائي مخصصة')} · `)],
  [['Power supply', 'مزود الطاقة'], p => (P(p, 'psu').watt ? `${P(p, 'psu').watt} W ${P(p, 'psu').efficiency || ''}`.trim() : fullName(P(p, 'psu')))],
  [['Case', 'الهيكل'], p => fullName(P(p, 'case')).replace(/,.*$/, '').replace(/\s+(Super\s+)?(Full|Mid)-Tower.*$/i, '')],
];
const compare = () => `
  <section class="section ws-compare" id="ws-compare" aria-labelledby="ws-cmp-h">
    <div class="container">
      <header class="sec-head split"><div><p class="eyebrow">${L('Compare', 'قارن')}</p>
        <h2 class="h-1 ink" id="ws-cmp-h">${L('Every part,', 'كل قطعة،')} <em class="gold-ink">${L('side by side.', 'جنباً إلى جنب.')}</em></h2></div>
        <div class="seg" role="tablist" data-cmp-tabs>${AK_FAMILIES.map((f, i) => `<button role="tab" aria-selected="${i === 0}" data-cmptab="${f}">${esc(AK_SERIES[f].name)}</button>`).join('')}</div>
      </header>
      <div class="ws-table-wrap" data-cmp-out></div>
    </div>
  </section>`;
const table = f => { const ms = fam(f); return `
  <table class="ws-table">
    <thead><tr><th scope="col"><span class="sr-only">${L('Part', 'القطعة')}</span></th>${ms.map(p => `<th scope="col"><a href="${href.pdp(p)}">${esc(p.name)}</a></th>`).join('')}</tr></thead>
    <tbody>
      ${ROWS.map(([[en, ar], fn]) => `<tr><th scope="row">${L(en, ar)}</th>${ms.map(p => `<td><bdi>${esc(fn(p))}</bdi></td>`).join('')}</tr>`).join('')}
      <tr class="ws-row-price"><th scope="row">${L('Price', 'السعر')}</th>${ms.map(p => `<td><b data-price="${p.price}">${money(p.price)}</b></td>`).join('')}</tr>
      <tr class="ws-row-act"><th scope="row"><span class="sr-only">${L('Actions', 'إجراءات')}</span></th>${ms.map(p => `<td><a class="btn btn-ghost" href="${href.cfg(p)}">${L('Configure', 'خصّص')}</a></td>`).join('')}</tr>
    </tbody>
  </table>`; };

const promise = () => `
  <section class="section ws-promise" aria-label="${L('How we build', 'كيف نبني')}">
    <div class="container ws-promise-grid">
      <div>${SVG(IC.hand)}<h3>${L('Hand-built', 'تجميع يدوي')}</h3><p class="muted">${L('Assembled and cable-managed by our technicians in Dubai, one machine at a time.', 'يجمّعها فنيونا في دبي جهازاً تلو الآخر مع ترتيب الكابلات.')}</p></div>
      <div>${SVG(IC.test)}<h3>${L('Burn-in tested', 'اختبار تحت الحمل')}</h3><p class="muted">${L('Every build runs under full load before it leaves us, so it arrives ready for work.', 'كل جهاز يعمل تحت الحمل الكامل قبل أن يغادرنا، ليصلك جاهزاً للعمل.')}</p></div>
      <div>${SVG(IC.shield)}<h3>${L(`${WARRANTY_YEARS === 1 ? '1-year' : `${WARRANTY_YEARS}-year`} warranty`, `ضمان ${WARRANTY_YEARS === 1 ? 'سنة' : `${WARRANTY_YEARS} سنوات`}`)}</h3><p class="muted">${L('Parts and labour, handled by us, extendable to 3 years.', 'القطع والعمالة، نتولاها بأنفسنا، وقابل للتمديد حتى 3 سنوات.')}</p></div>
      <div>${SVG(IC.globe)}<h3>${L('Delivered worldwide', 'توصيل لكل العالم')}</h3><p class="muted">${L('Insured delivery with tax and duties shown for your country before you pay.', 'توصيل مؤمَّن مع عرض الضرائب والرسوم لبلدك قبل الدفع.')}</p></div>
    </div>
    <div class="container ws-final">
      <h2 class="h-2">${L('Need something between two models?', 'تحتاج شيئاً بين طرازين؟')}</h2>
      <p class="muted">${L('Every AK opens in the configurator: change any part and the price and compatibility follow.', 'كل محطة AK تُفتح في أداة التهيئة: غيّر أي قطعة ويتبعها السعر والتوافق.')}</p>
      <span class="ws-cta"><a class="btn btn-gold" href="configure.html?preset=ak5-plus">${L('Build your own', 'ابنِ جهازك')}</a><a class="btn btn-ghost" href="page.html?id=business">${L('Studios & bulk orders', 'الاستوديوهات والطلبات الكبيرة')}</a></span>
    </div>
  </section>`;

root.innerHTML = hero() + famNav() + AK_FAMILIES.map(family).join('') + fields() + apps() + compare() + promise();

// program picker and compare tabs
const showCat = c => { $$('[data-appcat]', root).forEach(b => b.setAttribute('aria-selected', String(b.dataset.appcat === c))); $$('.ws-app', root).forEach(x => { x.hidden = c !== 'all' && !x.dataset.cats.split(' ').includes(c); }); };
const showCmp = f => { $$('[data-cmptab]', root).forEach(b => b.setAttribute('aria-selected', String(b.dataset.cmptab === f))); $('[data-cmp-out]', root).innerHTML = table(f); };
showCmp(AK_FAMILIES[0]);
root.addEventListener('click', e => {
  const a = e.target.closest('[data-appcat]'); if (a) return showCat(a.dataset.appcat);
  const c = e.target.closest('[data-cmptab]'); if (c) return showCmp(c.dataset.cmptab);
  const j = e.target.closest('[data-jump]');
  if (j) { const el = document.getElementById(`m-${j.dataset.jump}`); if (el) { e.preventDefault(); el.scrollIntoView({ behavior: 'smooth', block: 'center' }); el.classList.remove('is-flash'); void el.offsetWidth; el.classList.add('is-flash'); } }
});
// the section in view is marked in the sticky bar
const io = new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) $$('[data-famlink]', root).forEach(x => x.classList.toggle('on', x.dataset.famlink === en.target.id)); }), { rootMargin: '-45% 0px -50% 0px' });
$$('[data-famlink]', root).forEach(x => { const sec = document.getElementById(x.dataset.famlink); if (sec) io.observe(sec); });
// prices follow the visitor's country and currency
document.addEventListener('market:change', () => refreshPrices(root));
refreshPrices(root);
