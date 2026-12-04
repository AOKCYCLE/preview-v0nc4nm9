// GILTRO AK workstations (owner, 2026-11-29): four families — AK5, AK7, AK9, AKX — each in Plus, Pro, Max, Ultra and AI.
// The first 16 parts lists follow the AMPERE workstations at hyperpc.ae/workstation (facts only: no text or photos of
// theirs), built from parts sold in the UAE (data/import/source/ak-workstations.json says where a sold part replaced theirs).
// Twenty models, five per family (owner, 2026-12-03: "20 AKs, 5 each category, 5 in the row, orient them, fix them on the
// configurator"): the AI workstations merged in from Seshat on 2026-12-02 (spec sheets with no parts list, so they never
// opened in the configurator) are now one real build per family, "AI", the family's top model with the most graphics
// memory; and inside every family the price climbs with the name, Plus → Pro → Max → Ultra → AI (AK9 Plus, AK9 Max and
// AKX Max were rebuilt for that: each cost more than the model above it).
// Every model is a real build of catalogue parts, so it opens in the configurator; its price is its parts' shop prices
// (the owner's rule: UAE market price + 25 %, or twice the maker's price when out of stock) plus assembly.
// Until the owner's own photos arrive, each model is shown in its case — the case maker's photo of the empty case.
import { PARTS, part, fullName } from './parts.js?v=58a73bcc83';

export const AK_SERIES = {
  ak5: {
    name: 'AK5', ar: 'AK5', glyph: 'djed', accent: 'crimson', cat: 'workstations',
    epithet: 'Precision for creators', epithetAr: 'دقة للمبدعين',
    desc: 'Creator workstations for CAD, design, 4K video, photoreal rendering and local AI — Core, Ryzen and RTX up to two RTX PRO cards.',
    descAr: 'محطات عمل للمبدعين: التصميم الهندسي والجرافيك وفيديو 4K والتصيير الواقعي والذكاء الاصطناعي المحلي — من Core وRyzen حتى بطاقتي RTX PRO.',
    highlights: ['Core i7 to Ryzen 9 9950X3D2', 'RTX 5060 Ti to RTX PRO 6000 96 GB', 'Up to 144 GB graphics memory', 'ASUS ProArt cooling'],
    highlightsAr: ['من Core i7 حتى Ryzen 9 9950X3D2', 'من RTX 5060 Ti حتى RTX PRO 6000 بذاكرة 96 جيجا', 'حتى 144 جيجا ذاكرة رسوميات', 'تبريد ASUS ProArt'],
  },
  ak7: {
    name: 'AK7', ar: 'AK7', glyph: 'eye', accent: 'lapis', cat: 'workstations',
    epithet: 'Threadripper PRO, unleashed', epithetAr: 'Threadripper PRO بلا حدود',
    desc: 'Threadripper PRO workstations for industrial design, visualisation, GPU rendering and engineering calculation.',
    descAr: 'محطات عمل Threadripper PRO للتصميم الصناعي والتصوير المرئي والتصيير بالمعالج الرسومي والحسابات الهندسية.',
    highlights: ['Threadripper PRO 7955WX to 7995WX', 'Up to 96 cores', 'Up to 1 TB ECC memory', 'RTX 5080 to 2 × RTX PRO 6000'],
    highlightsAr: ['Threadripper PRO من 7955WX حتى 7995WX', 'حتى 96 نواة', 'حتى 1 تيرابايت ذاكرة ECC', 'من RTX 5080 حتى 2 × RTX PRO 6000'],
  },
  ak9: {
    name: 'AK9', ar: 'AK9', glyph: 'ankh', accent: 'gold', cat: 'workstations',
    epithet: 'Water-cooled multi-GPU power', epithetAr: 'قوة متعددة المعالجات الرسومية بتبريد مائي',
    desc: 'Threadripper PRO 9000 on WRX90, up to four GPUs on a custom hardline loop — for simulation, big data and AI research.',
    descAr: 'Threadripper PRO 9000 على WRX90 وحتى أربعة معالجات رسومية بدائرة تبريد مائية صلبة — للمحاكاة والبيانات الضخمة وأبحاث الذكاء الاصطناعي.',
    highlights: ['Threadripper PRO 9985WX / 9995WX', '4 × RTX 5090 or 3 × RTX PRO 6000', 'Up to 2 TB ECC memory', 'Custom hardline water loop'],
    highlightsAr: ['Threadripper PRO 9985WX / 9995WX', '4 × RTX 5090 أو 3 × RTX PRO 6000', 'حتى 2 تيرابايت ذاكرة ECC', 'دائرة تبريد مائية صلبة مخصصة'],
  },
  akx: {
    name: 'AKX', ar: 'AKX', glyph: 'was', accent: 'teal', cat: 'workstations',
    epithet: 'Server silicon on your desk', epithetAr: 'معالجات الخوادم على مكتبك',
    desc: 'Intel Xeon W and AMD EPYC workstations with server-class memory bandwidth, for deep learning and the heaviest simulations.',
    descAr: 'محطات عمل Intel Xeon W وAMD EPYC بعرض نطاق ذاكرة بمستوى الخوادم، للتعلم العميق وأثقل عمليات المحاكاة.',
    highlights: ['Xeon w9-3595X or EPYC 9754', 'Up to 128 cores', 'Up to 2 TB ECC memory', 'RTX PRO 4000 to 2 × RTX PRO 6000'],
    highlightsAr: ['Xeon w9-3595X أو EPYC 9754', 'حتى 128 نواة', 'حتى 2 تيرابايت ذاكرة ECC', 'من RTX PRO 4000 حتى 2 × RTX PRO 6000'],
  },
};

const ID = {
  i7: 'cpu-intel-bx8071514700k', r9x: 'cpu-amd-amd-ryzen-9-9900x-desktop-processor-12-cores-24-threads-up-t', u9: 'cpu-intel-bx80768285k',
  x3d2: 'cpu-amd-100-100001978wof', tr7955: 'cpu-amd-100-100000886wof', tr7965: 'cpu-amd-100-100000885wof', tr7975: 'cpu-amd-100-100000453wof',
  tr7995: 'cpu-amd-100-000000884', tr9985: 'cpu-amd-100-100000722woz', tr9995: 'cpu-amd-100-100001361wof', w9: 'cpu-intel-pk8071305501100',
  epyc: 'cpu-amd-100-000001234',
  g5060: 'gpu-asus-asus-prime-geforce-rtx-5060-ti-16gb-gddr7-oc-edition-graphic', g5080: 'gpu-asus-asus-prime-geforce-rtx-5080-16gb-gddr7-oc-edition-graphics-c',
  g5090: 'gpu-asus-asus-rog-astral-geforce-rtx-5090-32gb-gddr7-oc-edition-graph', p6000: 'gpu-pny-vcnrtxpro6000-sb', p5000: 'gpu-nvidia-rtx-pro-5000-48',
  p5000x: 'gpu-pny-vcnrtxpro5000-72-sb', p4000: 'gpu-nvidia-nvidia-rtx-pro-4000-blackwell-24gb-gddr7-professional-graphi',
  z790: 'mobo-msi-msi-pro-z790-a-max-wifi-intel-lga1700-atx-motherboard-ddr5-w', x870p: 'mobo-asus-90mb1is0-m0eay0', z890: 'mobo-msi-z890-gaming-plus-wifi',
  z890pa: 'mobo-asus-90mb1jd0-m0eay0', k128: 'ram-kingston-kf556c40bbak2-128',
  x870e: 'mobo-asus-90mb1ig0-m0eay0', trx50: 'mobo-asus-asus-pro-ws-trx50-sage-wifi-amd-str5-ceb-workstation-motherb', wrx90: 'mobo-asus-90mb1fw0-m0eay0',
  w790: 'mobo-asus-90mb1c20-m0eay0', sp5: 'mobo-asrock-rack-genoad8ud-2t-x550',
  m32: 'ram-corsair-corsair-vengeance-ddr5-ram-32gb-2x16gb-6000mhz-cl30-amd-expo', m64: 'ram-corsair-cmh64gx5m2b6000c30', m128: 'ram-corsair-cmk128gx5m4b5600c40',
  r128: 'ram-kingston-kingston-server-premier-ddr5-128gb-4x32gb-5600mt-s-ecc-regis', r64: 'ram-kingston-kingston-server-premier-ddr5-64gb-5600mt-s-ecc-registered-di',
  r256k: 'ram-kingston-kf564r32rbe2k8-256', r128m: 'ram-micron-mtc40f2047s1rc56bb1r', r256s: 'ram-samsung-m321rbga0b40-cwk',
  s1: 'storage-samsung-mz-v9p1t0bw', s2: 'storage-samsung-mz-v9p2t0bw', s2g5: 'storage-samsung-mz-vap2t0bw', hdd: 'hdd-toshiba-hdwg780ezsta',
  proart: 'cooler-asus-90rc0120-m0uay0', xetr5: 'cooler-silverstone-sst-xe360-tr5-v2', xesp5: 'cooler-silverstone-sst-xe360-sp5', nh4677: 'cooler-noctua-nh-u14s-dx-4677',
  p850: 'psu-asus-90ye00u0-b0na00', p1200: 'psu-asus-asus-rog-thor-1200w-platinum-iii-80-plus-platinum-atx-3-1-fu', p1250: 'psu-msi-mag-a1250gl-pcie5',
  p1600: 'psu-asus-90ye00z2-b0na00', p2200: 'psu-asus-90ye00z1-b0aa00', p3000: 'psu-asus-90ye00z0-b0ea00',
  lancool: 'case-lian-li-g99-lan3rx-00', meshify: 'case-fractal-design-fd-c-mes3x-03', c9000d: 'case-corsair-cc-9011273-ww', solid: 'case-fractal-design-fd-c-mes3x-01',
  fans: 'fan-thermaltake-cl-f210-pl12sw-a',
};

// ── Builder parts the families need ────────────────────────────────────────────────────────────────────────────
// Several identical cards or memory modules in one machine are one choice in the builder ("2 × RTX 5090", "8 × 64 GB"):
// their price is always that many times the single part's shop price.
const SETS = [
  ['gpu', 'ak-2x-rtx5090', ID.g5090, 2], ['gpu', 'ak-4x-rtx5090', ID.g5090, 4], ['gpu', 'ak-2x-rtxpro6000', ID.p6000, 2],
  ['gpu', 'ak-3x-rtxpro6000', ID.p6000, 3], ['gpu', 'ak-2x-rtxpro5000-72', ID.p5000x, 2],
  ['ram', 'ak-4x64-rdimm', ID.r64, 4], ['ram', 'ak-8x64-rdimm', ID.r64, 8], ['ram', 'ak-4x128-rdimm', ID.r128m, 4],
  ['ram', 'ak-8x128-rdimm', ID.r128m, 8], ['ram', 'ak-4x256-rdimm', ID.r256s, 4], ['ram', 'ak-8x256-rdimm', ID.r256s, 8],
];
for (const [step, id, of, n] of SETS) {
  const b = part(step, of); if (!b || part(step, id)) continue;
  const x = { ...b, id, of, n, src: 'set', brand: '—', name: `${n} × ${fullName(b)}`, price: b.price * n, net: (b.net ?? b.price) * n, was: null };
  if (step === 'gpu') Object.assign(x, { power: (b.power || 300) * n, vram: b.vram });
  else Object.assign(x, { sticks: (b.sticks || 1) * n, capacity: (b.capacity || 0) * n });
  PARTS[step].push(x);
}
// AK9's custom hardline loop on Threadripper PRO (sTR5): CPU block plus a block on every graphics card (house service).
for (const [id, gpus, price] of [['ak-loop-1', 1, 9499], ['ak-loop-2', 2, 12999], ['ak-loop-3', 3, 15499], ['ak-loop-4', 4, 17999]]) {
  if (!part('cooling', id)) PARTS.cooling.push({ id, brand: 'house', name: `Custom hardline loop · CPU + ${gpus} GPU${gpus > 1 ? 's' : ''}`, type: 'aio', rad: 480,
    rating: 700, sockets: ['sTR5'], price, net: price, src: 'house' });
}
// maker facts the catalogue did not carry yet: the ProArt LC 360 also fits Intel LGA1851 (ASUS spec sheet) and is a 360 mm
// AIO, rated like the builder's other 360 mm AIOs (300 W); the workstation
// coolers are made for 350 W-class processors (SilverStone, Noctua)
{ const pa = part('cooling', ID.proart); if (pa) { if (!pa.sockets.includes('LGA1851')) pa.sockets.push('LGA1851'); pa.rating = Math.max(pa.rating || 0, 300); } }
for (const [id, rating] of [[ID.xetr5, 400], [ID.xesp5, 400], [ID.nh4677, 400]]) { const c = part('cooling', id); if (c && (c.rating || 0) < rating) c.rating = rating; }

// ── The 20 models, five per family, cheapest first ──────────────────────────────────────────────────────────────
// (no comment lines between the models: tools/qa/ak_prices_2026_11_29.py reads them one "{ id: … }," entry at a time)
const B = (cpu, gpu, mobo, ram, storage, cooling, psu, kase) => ({ cpu, mobo, ram, gpu, storage, cooling, psu, case: kase, os: 'win11-pro' });
const S = (tier, en, ar) => ({ tier, en, ar });
export const AK_TIERS = ['Plus', 'Pro', 'Max', 'Ultra', 'AI'];   // each family's five, in price order
export const AK_MODELS = [
  { id: 'ak5-plus', series: 'ak5', ...S('Plus', 'For CAD, 2D/3D design and Adobe work: high clocks keep every viewport instant.', 'للتصميم الهندسي وثنائي وثلاثي الأبعاد وتطبيقات Adobe: ترددات عالية تبقي كل نافذة عمل فورية.'),
    build: B(ID.i7, ID.g5060, ID.z790, ID.m32, ID.s1, ID.proart, ID.p850, ID.lancool), extras: { [ID.fans]: 1 } },
  { id: 'ak5-pro', series: 'ak5', ...S('Pro', 'For 3D modelling, colour grading and first renders in Blender, DaVinci Resolve and ZBrush.', 'للنمذجة ثلاثية الأبعاد وتدرج الألوان والتصيير في Blender وDaVinci Resolve وZBrush.'),
    build: B(ID.r9x, ID.g5080, ID.x870p, ID.m64, ID.s1, ID.proart, ID.p850, ID.lancool), extras: { [ID.fans]: 1 } },
  { id: 'ak5-max', series: 'ak5', ...S('Max', 'For game development, VFX and 8K renders in Unreal Engine 5 and Cinema 4D.', 'لتطوير الألعاب والمؤثرات البصرية وتصيير 8K في Unreal Engine 5 وCinema 4D.'),
    build: B(ID.u9, ID.g5090, ID.z890, ID.m64, ID.s1, ID.proart, ID.p1200, ID.lancool), extras: { [ID.fans]: 1 } },
  { id: 'ak5-ultra', series: 'ak5', ...S('Ultra', 'For machine learning and data science: 96 GB of professional graphics memory on your desk.', 'للتعلم الآلي وعلوم البيانات: 96 جيجا من ذاكرة الرسوميات الاحترافية على مكتبك.'),
    build: B(ID.x3d2, ID.p6000, ID.x870e, ID.m128, ID.s1, ID.proart, ID.p1200, ID.lancool), extras: { [ID.fans]: 1 } },
  { id: 'ak5-ai', series: 'ak5', ...S('AI', 'For running and fine-tuning large language models on your desk: two 72 GB RTX PRO 5000s, 144 GB of graphics memory.', 'لتشغيل النماذج اللغوية الكبيرة وضبطها على مكتبك: بطاقتا RTX PRO 5000 بذاكرة 72 جيجا، أي 144 جيجا من ذاكرة الرسوميات.'),
    build: B(ID.u9, 'ak-2x-rtxpro5000-72', ID.z890pa, ID.k128, ID.s2, ID.proart, ID.p1600, ID.lancool), extras: { [ID.fans]: 1 } },
  { id: 'ak7-plus', series: 'ak7', ...S('Plus', 'For CAE and finite-element analysis in ANSYS: sixteen Threadripper PRO cores at full speed.', 'لتحليل CAE والعناصر المحدودة في ANSYS: ست عشرة نواة Threadripper PRO بأقصى سرعة.'),
    build: B(ID.tr7955, ID.g5080, ID.trx50, ID.r128, ID.s2, ID.xetr5, ID.p1250, ID.meshify), extras: { [ID.fans]: 1 }, adds: { [ID.hdd]: 1 } },
  { id: 'ak7-pro', series: 'ak7', ...S('Pro', 'For virtual production and VFX: fast shader compiles and simulations in Unreal, Blender and Maya.', 'للإنتاج الافتراضي والمؤثرات: ترجمة سريعة وتشغيل محاكاة في Unreal وBlender وMaya.'),
    build: B(ID.tr7965, ID.g5090, ID.trx50, 'ak-4x64-rdimm', ID.s2, ID.xetr5, ID.p1600, ID.meshify), extras: { [ID.fans]: 1 }, adds: { [ID.hdd]: 1 } },
  { id: 'ak7-max', series: 'ak7', ...S('Max', 'For physics, fluids and 8K: Houdini, Cinema 4D and 3ds Max without throttling.', 'للفيزياء والسوائل و8K: Houdini وCinema 4D و3ds Max دون تراجع في الأداء.'),
    build: B(ID.tr7975, ID.p5000, ID.trx50, 'ak-4x128-rdimm', ID.s2, ID.xetr5, ID.p2200, ID.meshify), extras: { [ID.fans]: 1 }, adds: { [ID.hdd]: 1 } },
  { id: 'ak7-ultra', series: 'ak7', ...S('Ultra', 'For big-data analytics and the heaviest simulations: 96 cores and a terabyte of ECC memory.', 'لتحليل البيانات الضخمة وأثقل عمليات المحاكاة: 96 نواة وتيرابايت من ذاكرة ECC.'),
    build: B(ID.tr7995, ID.p6000, ID.trx50, 'ak-4x256-rdimm', ID.s2, ID.xetr5, ID.p3000, ID.meshify), extras: { [ID.fans]: 1 }, adds: { [ID.hdd]: 1 } },
  { id: 'ak7-ai', series: 'ak7', ...S('AI', 'For training and serving AI models in-house: 96 cores, two 96 GB RTX PRO 6000s and a terabyte of ECC memory.', 'لتدريب نماذج الذكاء الاصطناعي وتشغيلها داخل شركتك: 96 نواة واثنتان من RTX PRO 6000 بذاكرة 96 جيجا وتيرابايت من ذاكرة ECC.'),
    build: B(ID.tr7995, 'ak-2x-rtxpro6000', ID.trx50, 'ak-4x256-rdimm', ID.s2, ID.xetr5, ID.p3000, ID.meshify), extras: { [ID.fans]: 1 }, adds: { [ID.hdd]: 1 } },
  { id: 'ak9-plus', series: 'ak9', ...S('Plus', 'For CFD and thermal simulation: 64 cores and a water-cooled RTX 5090.', 'لمحاكاة الموائع والحرارة: 64 نواة وبطاقة RTX 5090 بتبريد مائي.'),
    build: B(ID.tr9985, ID.g5090, ID.wrx90, ID.r256k, ID.s2g5, 'ak-loop-1', ID.p3000, ID.c9000d), extras: { [ID.fans]: 7 }, adds: { [ID.hdd]: 1 } },
  { id: 'ak9-pro', series: 'ak9', ...S('Pro', 'For digital twins and multiphysics in Siemens NX, OpenFOAM and STAR-CCM+.', 'للتوائم الرقمية والمحاكاة متعددة الفيزياء في Siemens NX وOpenFOAM وSTAR-CCM+.'),
    build: B(ID.tr9995, ID.p6000, ID.wrx90, 'ak-8x64-rdimm', ID.s2g5, 'ak-loop-1', ID.p3000, ID.c9000d), extras: { [ID.fans]: 7 }, adds: { [ID.hdd]: 1 } },
  { id: 'ak9-max', series: 'ak9', ...S('Max', 'For photogrammetry, GIS and heavy VFX: four water-cooled RTX 5090s and 512 GB of ECC memory.', 'للمسح التصويري ونظم المعلومات الجغرافية والمؤثرات الثقيلة: أربع RTX 5090 بتبريد مائي و512 جيجا ذاكرة ECC.'),
    build: B(ID.tr9995, 'ak-4x-rtx5090', ID.wrx90, 'ak-8x64-rdimm', ID.s2g5, 'ak-loop-4', ID.p3000, ID.c9000d), extras: { [ID.fans]: 7 }, adds: { [ID.hdd]: 1 } },
  { id: 'ak9-ultra', series: 'ak9', ...S('Ultra', 'For the largest datasets and simulations: 96 cores and two terabytes of ECC memory.', 'لأضخم البيانات وعمليات المحاكاة: 96 نواة و2 تيرابايت من ذاكرة ECC.'),
    build: B(ID.tr9995, ID.p6000, ID.wrx90, 'ak-8x256-rdimm', ID.s2g5, 'ak-loop-1', ID.p3000, ID.c9000d), extras: { [ID.fans]: 7 }, adds: { [ID.hdd]: 1 } },
  { id: 'ak9-ai', series: 'ak9', ...S('AI', 'For training and serving large language models locally: three water-cooled 96 GB RTX PRO 6000s (288 GB) and two terabytes of ECC memory.', 'لتدريب النماذج اللغوية الكبيرة وتشغيلها محلياً: ثلاث RTX PRO 6000 بذاكرة 96 جيجا وتبريد مائي (288 جيجا) و2 تيرابايت من ذاكرة ECC.'),
    build: B(ID.tr9995, 'ak-3x-rtxpro6000', ID.wrx90, 'ak-8x256-rdimm', ID.s2g5, 'ak-loop-3', ID.p3000, ID.c9000d), extras: { [ID.fans]: 7 }, adds: { [ID.hdd]: 1 } },
  { id: 'akx-plus', series: 'akx', ...S('Plus', 'For AI-assisted 3D and visualisation: 60 Xeon cores with a professional RTX PRO card.', 'للتصميم ثلاثي الأبعاد والتصوير بمساعدة الذكاء الاصطناعي: 60 نواة Xeon مع RTX PRO احترافية.'),
    build: B(ID.w9, ID.p4000, ID.w790, 'ak-8x64-rdimm', ID.s2g5, ID.nh4677, ID.p1600, ID.solid), extras: { [ID.fans]: 1 }, adds: { [ID.hdd]: 1 } },
  { id: 'akx-pro', series: 'akx', ...S('Pro', 'For CAD/CAE and physical simulation in ANSYS, SolidWorks and COMSOL: 128 EPYC cores.', 'للتصميم والتحليل الهندسي والمحاكاة الفيزيائية في ANSYS وSolidWorks وCOMSOL: ‏128 نواة EPYC.'),
    build: B(ID.epyc, ID.p5000, ID.sp5, ID.r256k, ID.s2g5, ID.xesp5, ID.p1600, ID.solid), extras: { [ID.fans]: 1 }, adds: { [ID.hdd]: 1 } },
  { id: 'akx-max', series: 'akx', ...S('Max', 'For final-frame rendering in Houdini, Redshift and V-Ray: a 72 GB RTX PRO and 512 GB of ECC memory.', 'للتصيير النهائي في Houdini وRedshift وV-Ray: RTX PRO بذاكرة 72 جيجا و512 جيجا من ذاكرة ECC.'),
    build: B(ID.w9, ID.p5000x, ID.w790, 'ak-8x64-rdimm', ID.s2g5, ID.nh4677, ID.p2200, ID.solid), extras: { [ID.fans]: 1 }, adds: { [ID.hdd]: 1 } },
  { id: 'akx-ultra', series: 'akx', ...S('Ultra', 'For GPU rendering and model training at scale: 128 EPYC cores and two 96 GB RTX PRO 6000s.', 'للتصيير بالمعالج الرسومي وتدريب النماذج على نطاق واسع: 128 نواة EPYC واثنتان من RTX PRO 6000 بذاكرة 96 جيجا.'),
    build: B(ID.epyc, 'ak-2x-rtxpro6000', ID.sp5, 'ak-8x64-rdimm', ID.s2g5, ID.xesp5, ID.p3000, ID.solid), extras: { [ID.fans]: 1 }, adds: { [ID.hdd]: 1 } },
  { id: 'akx-ai', series: 'akx', ...S('AI', 'For the biggest AI models: 60 Xeon cores with built-in AI engines, two 96 GB RTX PRO 6000s and two terabytes of ECC memory.', 'لأكبر نماذج الذكاء الاصطناعي: 60 نواة Xeon بمسرّعات ذكاء اصطناعي مدمجة واثنتان من RTX PRO 6000 بذاكرة 96 جيجا و2 تيرابايت من ذاكرة ECC.'),
    build: B(ID.w9, 'ak-2x-rtxpro6000', ID.w790, 'ak-8x256-rdimm', ID.s2g5, ID.nh4677, ID.p3000, ID.solid), extras: { [ID.fans]: 1 }, adds: { [ID.hdd]: 1 } },
];
export const AK_FAMILIES = ['ak5', 'ak7', 'ak9', 'akx'];
export const AK_ADD_IDS = ID;
