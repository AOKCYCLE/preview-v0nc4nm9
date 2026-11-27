// Ka, the SEKHEM mascot, as an offline chat assistant on every page (owner, 2026-11-28: "build him as a chat bot from all
// the website's data; whatever I add, he learns; he looks like AI but only talks about our platform: what we have, what
// we do, products and pricing — and talks about quality, not price; no AI tokens, offline, in every language").
//
// How Ka "knows" things — no AI service, nothing leaves the browser:
//   1. data/ka/knowledge.json — answers written by the owner (company, quality, warranty, delivery, payment …) in
//      en / ar / fr / es. Add an entry and Ka uses it on the next page load.
//   2. the live catalogue (catalog.js) — every product, price, category, series and PC filter on the site. Add a product
//      and Ka can find, compare and recommend it at once.
// Understanding = normalised words + synonyms in four languages, scored against both sources (a small search engine),
// plus a few intents with their own logic: product search, "a PC for <game / resolution> under <budget>", series,
// categories. Questions he could not answer are kept on this device (localStorage "ka.unanswered") so the owner can see
// what to teach him next: open the browser console and run kaUnanswered().
import { $, $$, t, esc, money, mediaHTML, hydrateMedia, ICON } from './ui.js?v=c8ebbb45a6';
import { PRODUCTS, CATEGORIES, SERIES, cat, catCount, catsFor, PC_FINDER, pcMatches, pcBuilds } from './catalog.js?v=c8ebbb45a6';
import { search } from './search.js?v=c8ebbb45a6';
import { kaSVG, setMood, trackEyes } from './ka.js?v=c8ebbb45a6';
import { BRAND, WARRANTY_YEARS, PAYMENTS, MARKETS } from './config.js?v=c8ebbb45a6';
import { PROMISE } from './finder.js?v=c8ebbb45a6';
import { WTY_MAX } from './warranty.js?v=c8ebbb45a6';

const KB = await fetch(new URL('../../data/ka/knowledge.json?v=c8ebbb45a6', import.meta.url)).then(r => (r.ok ? r.json() : { entries: [] })).catch(() => ({ entries: [] }));
// 3. the site's news and blog feed (data/news.json, refreshed by tools/news/fetch_news.py): Ka stays up to date with
//    every launch, leak and trend the news section carries (owner, 2026-11-28: "learn from the blogs so he's always trendy").
const NEWS = await fetch(new URL('../../data/news.json?v=c8ebbb45a6', import.meta.url)).then(r => (r.ok ? r.json() : { items: [] })).then(j => j.items || []).catch(() => []);
const siteLang = () => document.documentElement.lang || 'en';
let lang = siteLang();
const L4 = (o, l = lang) => (typeof o === 'string' ? o : o?.[l] || o?.en || '');
const UI = {
  role: { en: 'SEKHEM guide · online', ar: 'دليل سِخِم · متصل', fr: 'Guide SEKHEM · en ligne', es: 'Guía SEKHEM · en línea' },
  ph: { en: 'Ask Ka about PCs, parts, delivery…', ar: 'اسأل كا عن الأجهزة والقطع والتوصيل…', fr: 'Demandez à Ka : PC, pièces, livraison…', es: 'Pregunta a Ka: PC, piezas, envíos…' },
  ask: { en: 'Ask Ka', ar: 'اسأل كا', fr: 'Demander à Ka', es: 'Pregunta a Ka' },
  hello: { en: 'Hey! I’m <b>Ka</b>, the {brand} mascot. Ask me anything about our PCs, parts, delivery or warranty.', ar: 'أهلاً! أنا <b>كا</b>، تميمة {brand}. اسألني أي شيء عن أجهزتنا وقطعنا والتوصيل والضمان.',
    fr: 'Bonjour ! Je suis <b>Ka</b>, la mascotte {brand}. Posez-moi vos questions sur nos PC, pièces, livraison ou garantie.', es: '¡Hola! Soy <b>Ka</b>, la mascota de {brand}. Pregúntame por nuestros PC, piezas, envíos o garantía.' },
  found: { en: 'Here’s what I found in our catalogue:', ar: 'هذا ما وجدته في كتالوجنا:', fr: 'Voici ce que j’ai trouvé dans notre catalogue :', es: 'Esto es lo que encontré en nuestro catálogo:' },
  more: { en: 'See all {n} results', ar: 'عرض كل النتائج ({n})', fr: 'Voir les {n} résultats', es: 'Ver los {n} resultados' },
  pcs: { en: 'These builds fit what you asked for. Each one is hand-assembled and burn-in tested:', ar: 'هذه الأجهزة تناسب طلبك، وكل واحد مجمّع يدوياً ومختبر تحت الضغط:',
    fr: 'Ces configurations correspondent à votre demande, montées à la main et testées en charge :', es: 'Estos equipos encajan con lo que pides, montados a mano y probados a fondo:' },
  nopc: { en: 'Nothing matches all of that exactly. The closest builds are below, or the PC builder can make it to measure.', ar: 'لا يوجد ما يطابق كل ذلك تماماً. هذه أقرب الأجهزة، أو يمكن لمُجمِّع الأجهزة أن يصممه حسب الطلب.',
    fr: 'Rien ne correspond exactement. Voici les plus proches, ou le configurateur peut le faire sur mesure.', es: 'Nada encaja exactamente. Estos son los más cercanos, o el configurador puede hacerlo a medida.' },
  quality: { en: 'What you’re paying for is the build quality: one technician, hand-routed cables and a burn-in test.', ar: 'ما تدفع مقابله هو جودة التجميع: فنّي واحد وكابلات منظمة يدوياً واختبار تحمّل.',
    fr: 'Vous payez la qualité de montage : un technicien, des câbles rangés à la main et un test de charge.', es: 'Pagas la calidad del montaje: un técnico, cables organizados a mano y una prueba de estrés.' },
  series: { en: 'Our series, each built for a different player:', ar: 'سلاسلنا، كل واحدة لنوع مختلف من اللاعبين:', fr: 'Nos séries, chacune pour un joueur différent :', es: 'Nuestras series, cada una para un jugador distinto:' },
  cats: { en: 'Everything we sell, by category:', ar: 'كل ما نبيعه حسب الفئة:', fr: 'Tout ce que nous vendons, par catégorie :', es: 'Todo lo que vendemos, por categoría:' },
  news: { en: 'Here’s what’s new from our news desk:', ar: 'إليك آخر الأخبار من قسم الأخبار لدينا:', fr: 'Les dernières nouvelles de notre rubrique :', es: 'Lo último de nuestra sección de noticias:' },
  nonews: { en: 'Nothing on that in our news yet — here’s the latest instead:', ar: 'لا أخبار عن ذلك بعد، وهذه آخر الأخبار:', fr: 'Rien là-dessus pour l’instant, voici les dernières :', es: 'Aún nada sobre eso; esto es lo último:' },
  trend: { en: 'Trending', ar: 'رائج الآن', fr: 'Tendance', es: 'Tendencia' },
  unknown: { en: 'I only know about {brand}: our PCs, workstations, servers, parts, delivery, warranty and payments. Try one of these, or ask our engineers.',
    ar: 'أعرف فقط ما يخص {brand}: الأجهزة ومحطات العمل والخوادم والقطع والتوصيل والضمان والدفع. جرّب أحد هذه الخيارات، أو اسأل مهندسينا.',
    fr: 'Je ne connais que {brand} : PC, stations, serveurs, pièces, livraison, garantie et paiement. Essayez l’une de ces questions.',
    es: 'Solo sé de {brand}: PC, estaciones, servidores, piezas, envíos, garantía y pagos. Prueba una de estas preguntas.' },
  from: { en: 'from', ar: 'من', fr: 'dès', es: 'desde' },
  peekRole: { en: 'Your AI mascot · online', ar: 'تميمتك الذكية · متصل', fr: 'Votre mascotte IA · en ligne', es: 'Tu mascota IA · en línea' },
  peek: { en: 'Hey, I’m <b>Ka</b>! I’m the {brand} AI mascot, and your new best friend here. Want me to help you find the perfect build?',
    ar: 'أهلاً، أنا <b>كا</b>! تميمة {brand} الذكية وصديقك الجديد هنا. هل تريد أن أساعدك في إيجاد الجهاز المثالي؟',
    fr: 'Salut, je suis <b>Ka</b> ! La mascotte IA de {brand}, et votre nouveau meilleur ami ici. On cherche ensemble la config parfaite ?',
    es: '¡Hola, soy <b>Ka</b>! La mascota IA de {brand} y tu nuevo mejor amigo aquí. ¿Te ayudo a encontrar el equipo perfecto?' },
  peekYes: { en: 'Yes, help me', ar: 'نعم، ساعدني', fr: 'Oui, aidez-moi', es: 'Sí, ayúdame' },
  later: { en: 'Later', ar: 'لاحقاً', fr: 'Plus tard', es: 'Luego' },
  chips: { recommend: { en: 'Recommend a gaming PC', ar: 'اقترح جهاز ألعاب', fr: 'Conseillez-moi un PC', es: 'Recomiéndame un PC' },
    series: { en: 'Compare your series', ar: 'قارن السلاسل', fr: 'Comparer les séries', es: 'Comparar las series' },
    cats: { en: 'What do you sell?', ar: 'ماذا تبيعون؟', fr: 'Que vendez-vous ?', es: '¿Qué vendéis?' },
    quality: { en: 'Why SEKHEM?', ar: 'لماذا سِخِم؟', fr: 'Pourquoi SEKHEM ?', es: '¿Por qué SEKHEM?' },
    delivery: { en: 'Delivery', ar: 'التوصيل', fr: 'Livraison', es: 'Envío' }, warranty: { en: 'Warranty', ar: 'الضمان', fr: 'Garantie', es: 'Garantía' },
    returns: { en: 'Returns', ar: 'الإرجاع', fr: 'Retours', es: 'Devoluciones' }, payment: { en: 'Ways to pay', ar: 'طرق الدفع', fr: 'Paiement', es: 'Formas de pago' },
    configurator: { en: 'Build my own', ar: 'صمّم جهازي', fr: 'Configurer le mien', es: 'Configurar el mío' }, compat: { en: 'Will it fit?', ar: 'هل يتوافق؟', fr: 'Compatible ?', es: '¿Es compatible?' },
    server: { en: 'AI servers', ar: 'خوادم الذكاء الاصطناعي', fr: 'Serveurs IA', es: 'Servidores IA' }, contact: { en: 'Talk to an engineer', ar: 'تحدث مع مهندس', fr: 'Parler à un ingénieur', es: 'Hablar con un ingeniero' },
    news: { en: 'What’s new?', ar: 'ما الجديد؟', fr: 'Quoi de neuf ?', es: '¿Qué hay de nuevo?' },
    price: { en: 'About pricing', ar: 'عن الأسعار', fr: 'Les prix', es: 'Precios' } },
};
const fill = s => String(s).replace(/\{(\w+)\}/g, (_, k) => ({
  brand: BRAND.name, warranty: WARRANTY_YEARS, warrantyMax: WTY_MAX, returns: 14, days: PROMISE.deliveryDays, countries: Object.keys(MARKETS).length,
  payments: PAYMENTS.map(p => t('pay.' + p.key, p.en)).join(', '), phone: BRAND.phone, email: BRAND.email,
}[k] ?? `{${k}}`));

// ── understanding ────────────────────────────────────────────────────────────────────────────────────────────────
const AR_NORM = s => s.replace(/[إأآا]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').replace(/[ًٌٍَُِّْـ]/g, '');
const norm = s => AR_NORM(String(s || '').toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '')).replace(/[^\p{L}\p{N}.+ ]+/gu, ' ').replace(/\s+/g, ' ').trim();
const AR_PRE = /^(وال|بال|كال|فال|لل|ال|و|ب|ل|ف)(?=[\u0600-\u06FF]{3,})/;
const stem = w => (/[\u0600-\u06FF]/.test(w) ? w.replace(AR_PRE, '') : w);
const words = s => norm(s).split(' ').filter(w => w.length > 1 || /\d/.test(w)).flatMap(w => (stem(w) !== w ? [w, stem(w)] : [w]));
const KEYS = KB.entries.map(e => ({ e, keys: [...new Set((e.keys || []).map(norm).filter(Boolean).flatMap(k => (k.includes(' ') ? [k] : [k, stem(k)])))] }));
function knowledge(q) {
  const n = ` ${norm(q)} `, w = new Set(words(q));
  let best = null;
  for (const { e, keys } of KEYS) {
    let s = 0;
    for (const k of keys) if (k.includes(' ') ? n.includes(` ${k} `) : w.has(k)) s += k.includes(' ') ? 2.2 : 1;
    if (s && (!best || s > best.s)) best = { e, s };
  }
  return best;
}
const BUDGET = q => { const m = norm(q).replace(/(\d)[ ,.](?=\d{3}\b)/g, '$1').match(/(\d{3,6})\s?(k\b)?/); if (!m) return null; const v = +m[1] * (m[2] ? 1000 : 1); return v >= 1500 ? v : null; };
const RES = q => (/\b(4k|2160|uhd)\b/i.test(q) ? '4k' : /\b(1440|2k|qhd)\b/i.test(q) ? '2k' : /\b1080|fhd\b/i.test(q) ? 'fhd' : null);
const GAME = q => Object.entries({ cs2: /\bcs ?2|counter/i, valorant: /valorant|فالورانت/i, warzone: /warzone|call of duty|cod\b/i, gta5: /\bgta/i, cyberpunk: /cyberpunk/i, pubg: /pubg|ببجي/i, dota2: /dota/i, fortnite: /fortnite|فورتنايت/i })
  .find(([, rx]) => rx.test(q))?.[0];
const WANTS_PC = q => /\b(pc|computer|desktop|rig|build|tower|gaming pc|setup)\b|جهاز|كمبيوتر|تجميعه|ordinateur|ordenador|\bpc\b/i.test(q);
const WANTS_SERIES = q => /\bseries\b|سلسل|série|serie|difference|compare|فرق|قارن/i.test(q) || Object.keys(SERIES).some(k => new RegExp(`\\b${k}\\b`, 'i').test(q));
const WANTS_CATS = q => /what do you (sell|have|offer)|categories|catalog|catalogue|ماذا تبيع|الفئات|المنتجات|que vendez|qué vendéis|catálogo/i.test(q);
const PRODUCTISH = q => /\d{3,5}|rtx|rx ?\d|ryzen|core ?(i\d|ultra)|ddr\d|nvme|\b(ssd|ram|gpu|cpu|case|psu|fans?|hdd)\b|monitor|keyboard|mouse|headset|chair|cooler|asus|msi|gigabyte|corsair|kingston|samsung|nzxt|lian li|be quiet|noctua|logitech|razer|hyperx|كرت|معالج|رام|شاشه|ماوس|كيبورد|سماعه|كرسي/i.test(q);

// ── answers ─────────────────────────────────────────────────────────────────────────────────────────────────────
const productLine = p => `<a class="kb-p" href="product.html?id=${encodeURIComponent(p.id)}"><span class="kb-pm">${mediaHTML(p.photo || p.media, { size: 160, alt: '' })}</span>
  <span class="kb-pt"><b>${esc(p.name)}</b><small>${esc(String(p.short || '').split(' · ').slice(0, 3).join(' · '))}</small></span>
  <span class="kb-pp">${p.price != null ? `<small>${L4(UI.from)}</small><b data-price="${p.price}">${money(p.price)}</b>` : ''}</span></a>`;
function recommendPCs(q) {
  const budget = BUDGET(q), res = RES(q), game = GAME(q), work = /workstation|render|blender|cad|premiere|davinci|محطه عمل|مونتاج/i.test(q);
  const pool = PRODUCTS.filter(p => (work ? p.cat === 'workstations' : p.cat === 'gaming-pcs') && p.price != null);
  const need = res === '4k' ? 5 : res === '2k' ? 3 : game && ['cyberpunk'].includes(game) ? 4 : 1;
  const fits = p => pcBuilds(p).some(b => b.rank >= need && (!budget || b.price <= budget));
  let list = pool.filter(fits);
  const exact = list.length > 0;
  if (!exact) list = pool.filter(p => !budget || p.price <= budget * 1.25);
  list = list.sort((a, b) => (budget ? Math.abs(budget * .85 - a.price) - Math.abs(budget * .85 - b.price) : a.price - b.price)).slice(0, 3);
  return { html: `${L4(exact ? UI.pcs : UI.nopc)}<div class="kb-list">${list.map(productLine).join('')}</div>${budget ? `<p class="kb-note">${L4(UI.quality)}</p>` : ''}`,
    links: [[`shop.html?cat=${work ? 'workstations' : 'gaming-pcs'}${res === '4k' ? '&task=4k' : res === '2k' ? '&task=2k' : ''}${budget ? `&under=${[10000, 15000, 20000, 25000, 30000, 60000].find(v => v >= budget) || ''}` : ''}`, work ? 'Workstations' : 'Gaming PCs'], ['configure.html', t('nav.configure', 'Configure')]] };
}
function seriesAnswer(q) {
  const ks = Object.keys(SERIES).filter(k => new RegExp(`\\b${k}\\b`, 'i').test(q));
  const show = (ks.length ? ks : Object.keys(SERIES)).slice(0, 6);
  const fromOf = k => Math.min(...PRODUCTS.filter(p => p.series === k).map(p => p.price ?? Infinity));
  return { html: `${ks.length ? '' : L4(UI.series)}<div class="kb-series">${show.map(k => { const s = SERIES[k], f = fromOf(k);
    return `<a href="shop.html?series=${k}"><b>${esc(lang === 'ar' && s.nameAr ? s.nameAr : s.name)}</b><span>${esc(lang === 'ar' && s.descAr ? s.descAr : s.desc || '')}</span>${Number.isFinite(f) ? `<small>${L4(UI.from)} <span data-price="${f}">${money(f)}</span></small>` : ''}</a>`; }).join('')}</div>` };
}
function catsAnswer() {
  const groups = ['systems', 'components', 'peripherals', 'devices'];
  const list = CATEGORIES.filter(c => groups.includes(c.group) && catCount(c.id));
  return { html: `${L4(UI.cats)}<div class="kb-cats">${list.map(c => `<a href="shop.html?cat=${c.id}">${esc(lang === 'ar' ? c.ar : c.en)}<small>${catCount(c.id)}</small></a>`).join('')}</div>`, links: [['catalog.html', t('nav.catalog', 'Catalog')]] };
}
const CAT_HINT = [[/\b(cases?|chassis|tower)\b|كيس|هيكل/i, 'cases'], [/\b(graphics|gpu|video card|card)\b|كرت|rtx ?\d{4}|rx ?\d{4}/i, 'graphics-cards'],
  [/\b(ram|memory|ddr\d|dimm)\b|رام|ذاكره|ذاكرة/i, 'memory'], [/\b(ssd|nvme|m\.2)\b/i, 'storage'], [/\b(hdd|hard drive)\b/i, 'hdd'], [/\b(cpu|processor|ryzen|core i\d|core ultra|threadripper)\b|معالج/i, 'processors'],
  [/\b(motherboard|mobo|mainboard)\b|لوحه ام|لوحة أم/i, 'motherboards'], [/\b(monitor|screen|display)\b|شاشه|شاشة/i, 'monitors'], [/\bkeyboards?\b|كيبورد/i, 'keyboards'],
  [/\b(mouse|mice)\b|ماوس/i, 'mice'], [/\bheadsets?\b|سماعه|سماعة/i, 'headsets'], [/\bchairs?\b|كرسي/i, 'gaming-chairs'], [/\b(aio|cooler|cooling)\b|تبريد|مبرد/i, 'cooling'],
  [/\b(psu|power supply)\b|مزود/i, 'power-supplies'], [/\bfans?\b|مروحه|مروحة/i, 'case-fans'], [/thermal paste|معجون/i, 'thermal-paste']];
// the words that carry no product meaning ("do you have", "price of", "بكم") are dropped before searching the catalogue
const FILLER = new Set('do does you have has got any a an the is are what which whats price prices cost costs how much of for me i want need show find looking please your buy sell there in stock available can get some tell about hey hi هل عندكم لديكم عندك عندكو سعر اسعار بكم كم اريد ابغي ابي ابغى ممكن في من على عن اعطني avez vous prix le la les un une des du je cherche tienen tiene precio el los las una quiero busco'.split(' '));
const searchText = q => words(q).filter(w => !FILLER.has(w) && !FILLER.has(stem(w))).filter((w, i, a) => a.indexOf(w) === i && !(stem(w) !== w && a.includes(stem(w)) && w !== stem(w) && a.indexOf(stem(w)) < i)).join(' ');
function productAnswer(q) {
  const sq = searchText(q); if (!sq) return null;
  let hits = search(sq, PRODUCTS.filter(p => p.price != null || p.cat === 'servers'));
  // "a white case" means cases, "5090 card" means graphics cards — not every product that mentions the words
  const H = !WANTS_PC(q) && CAT_HINT.find(([rx]) => rx.test(q)), hint = H?.[1];
  if (hint) {
    const inCat = hits.filter(p => p.cat === hint);
    if (inCat.length) hits = inCat;
    else {   // names often leave the category word out ("ROG Hyperion White Tower"): search what's left inside the category
      const rest = searchText(q.replace(H[0], ' ')), pool = PRODUCTS.filter(p => p.cat === hint && p.price != null);
      const r = rest ? search(rest, pool) : pool; if (r.length) hits = r;
    }
  }
  if (!hits.length) return null;
  const priceQ = /price|cost|how much|سعر|بكم|prix|combien|precio|cuánto/i.test(q);
  const top = hits[0], buzz = top && newsFor(`${top.brand} ${top.attrs?.chip || top.attrs?.gpuChip || ''} ${sq}`, 1).hits[0];
  return { html: `${L4(UI.found)}<div class="kb-list">${hits.slice(0, 3).map(productLine).join('')}</div>${priceQ ? `<p class="kb-note">${L4(UI.quality)}</p>` : ''}${buzz ? `<p class="kb-trend">${L4(UI.trend)}</p><div class="kb-news">${newsLine(buzz)}</div>` : ''}`,
    links: hits.length > 3 ? [[`shop.html?q=${encodeURIComponent(sq)}`, fill(L4(UI.more)).replace('{n}', hits.length)]] : [] };
}
const DELIVERY = q => /deliver|shipping|\bship\b|توصيل|شحن|livraison|expédition|envío|entrega/i.test(norm(q)) || /توصيل|شحن/.test(q);
function marketOf(q) {
  const n = ` ${norm(q)} `, w = new Set(words(q));
  return Object.entries(MARKETS).find(([, m]) => (m.name && n.includes(` ${norm(m.name)} `)) || (m.ar && w.has(stem(norm(m.ar)))));
}
function deliveryTo([code, m]) {
  const country = lang === 'ar' ? m.ar : m.name;
  const cost = !m.ship ? { en: 'free', ar: 'مجاني', fr: 'offerte', es: 'gratis' }[lang] || 'free'
    : `${money(m.ship, { tax: false })}${m.freeShip ? ({ en: ', free on orders over ', ar: '، ومجاني للطلبات فوق ', fr: ', offerte dès ', es: ', gratis desde ' }[lang] || ', free over ') + money(m.freeShip, { tax: false }) : ''}`;
  const T = { en: `Delivery to <b>${esc(country)}</b>: about ${m.eta} working days, tracked and insured. Shipping: ${cost}.`,
    ar: `التوصيل إلى <b>${esc(country)}</b>: نحو ${m.eta} أيام عمل، مع التتبع والتأمين. الشحن: ${cost}.`,
    fr: `Livraison vers <b>${esc(country)}</b> : environ ${m.eta} jours ouvrés, suivie et assurée. Frais : ${cost}.`,
    es: `Envío a <b>${esc(country)}</b>: unos ${m.eta} días laborables, con seguimiento y seguro. Coste: ${cost}.` };
  return { html: T[lang] || T.en, links: [['shipping.html', t('tb.ship', 'Shipping')]], chips: ['payment', 'returns'] };
}
const NEWS_Q = q => /\b(news|latest|what'?s new|anything new|trend|trends|trending|announce\w*|release\w*|launch\w*|rumou?rs?|leaks?|blog|article)\b|اخبار|أخبار|خبر|جديد|ترند|اصدار|إصدار|actualit|nouveaut|noticias|novedad/i.test(q);
const ago = d => { const h = Math.max(1, Math.round((Date.now() - new Date(d)) / 36e5)); const T = { en: [`${h} h ago`, `${Math.round(h / 24)} d ago`], ar: [`قبل ${h} ساعة`, `قبل ${Math.round(h / 24)} يوم`], fr: [`il y a ${h} h`, `il y a ${Math.round(h / 24)} j`], es: [`hace ${h} h`, `hace ${Math.round(h / 24)} d`] }[lang] || [`${h} h ago`, `${Math.round(h / 24)} d ago`]; return h < 48 ? T[0] : T[1]; };
function newsFor(q, n = 3) {
  const w = words(q).filter(x => !FILLER.has(x) && !/^(news|latest|new|trend|trends|trending|blog|article|اخبار|خبر|جديد|ترند)$/.test(x));
  const score = it => { const hay = norm(`${it.title} ${it.blurb || ''} ${(it.brands || []).join(' ')} ${(it.tags || []).join(' ')}`); return w.reduce((s, x) => s + (hay.includes(x) ? (x.length > 3 ? 2 : 1) : 0), 0); };
  const recent = [...NEWS].sort((a, b) => new Date(b.date) - new Date(a.date));
  const hits = w.length ? recent.map(it => [score(it), it]).filter(([s]) => s > 0).sort((a, b) => b[0] - a[0] || new Date(b[1].date) - new Date(a[1].date)).map(([, it]) => it) : [];
  return { hits: hits.slice(0, n), latest: recent.slice(0, n), asked: w.length > 0 };
}
const newsLine = it => `<a class="kb-n" href="${esc(it.url)}" target="_blank" rel="noopener"><b>${esc(it.title)}</b><small>${esc(it.source || '')} · ${ago(it.date)}</small></a>`;
function newsAnswer(q) {
  const { hits, latest, asked } = newsFor(q);
  const list = hits.length ? hits : latest; if (!list.length) return null;
  return { html: `${L4(hits.length || !asked ? UI.news : UI.nonews)}<div class="kb-news">${list.map(newsLine).join('')}</div>`, links: [['index.html#news', t('nw.eyebrow', 'News')]], chips: ['recommend', 'cats'] };
}
function answer(q) {
  if (/[؀-ۿ]/.test(q)) lang = 'ar'; else lang = siteLang() === 'ar' && /[a-z]{3}/i.test(q) ? 'en' : siteLang();
  const k = knowledge(q), mk = DELIVERY(q) && marketOf(q);
  if (mk) return deliveryTo(mk);
  if (NEWS_Q(q) && !WANTS_PC(q) && !(k && k.s >= 2.2)) { const nw = newsAnswer(q); if (nw) return nw; }
  // a strong knowledge match (warranty, delivery, payment …) wins; otherwise the catalogue logic decides
  if (k && k.s >= 2 && !(WANTS_PC(q) && (BUDGET(q) || RES(q) || GAME(q)))) return kbAnswer(k.e);
  if (WANTS_CATS(q)) return catsAnswer();
  if (WANTS_PC(q) && (BUDGET(q) || RES(q) || GAME(q) || /recommend|suggest|best|which|اقترح|افضل|انسب|conseil|recomiend/i.test(q))) return recommendPCs(q);
  if (WANTS_SERIES(q) && !PRODUCTISH(q.replace(/\b(anubis|osiris|amun|bastet|thoth|ptah)\b/ig, ''))) return seriesAnswer(q);
  if (PRODUCTISH(q)) { const p = productAnswer(q); if (p) return p; }
  if (k) return kbAnswer(k.e);
  if (words(q).length <= 4) { const p = productAnswer(q); if (p) return p; }
  if (WANTS_PC(q)) return recommendPCs(q);
  remember(q);
  return { html: fill(L4(UI.unknown)), chips: ['recommend', 'cats', 'quality', 'contact'] };
}
function kbAnswer(e) {
  return { html: fill(esc(L4(e.a)).replace(/&lt;b&gt;|&lt;\/b&gt;/g, m => (m.includes('/') ? '</b>' : '<b>'))), links: e.links || [], chips: e.chips || [] };
}
function remember(q) {
  try { const a = JSON.parse(localStorage.getItem('ka.unanswered') || '[]'); a.unshift({ q, at: new Date().toISOString(), page: location.pathname }); localStorage.setItem('ka.unanswered', JSON.stringify(a.slice(0, 200))); } catch {}
}
window.kaUnanswered = () => { try { return JSON.parse(localStorage.getItem('ka.unanswered') || '[]'); } catch { return []; } };

// ── the chat ────────────────────────────────────────────────────────────────────────────────────────────────────
const chipLabel = id => L4(UI.chips[id]) || L4(KB.entries.find(e => e.id === id)?.keys?.[0] ? { en: cap(KB.entries.find(e => e.id === id).keys[0]) } : '') || id;
const cap = s => s[0].toUpperCase() + s.slice(1);
const CHIP_Q = { recommend: 'recommend a gaming pc', series: 'compare your series', cats: 'what do you sell', news: 'latest news' };
let box, log, busy = Promise.resolve();
const wait = ms => new Promise(r => setTimeout(r, matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : ms));
function push(html, me = false) {
  const m = document.createElement('div'); m.className = `kg-msg${me ? ' me' : ''}`; m.innerHTML = html;
  log.append(m); while (log.children.length > 40) log.firstChild.remove(); log.scrollTop = log.scrollHeight; hydrateMedia(m); return m;
}
function reply(r) {
  busy = busy.then(async () => {
    const dots = push('<i></i><i></i><i></i>'); dots.classList.add('kg-typing'); setMood('think'); await wait(520); dots.remove();
    const links = (r.links || []).map(([h, l]) => `<a class="kg-link" href="${esc(h)}">${esc(l)} ${ICON.arrow}</a>`).join('');
    push(`${r.html}${links ? `<div class="kb-links">${links}</div>` : ''}`); setMood(r.chips?.includes('contact') ? 'oops' : 'happy', 1200);
    $('[data-kb-chips]', box).innerHTML = (r.chips || []).slice(0, 4).map(id => `<button type="button" class="kg-chip" data-kb-chip="${id}">${esc(chipLabel(id))}</button>`).join('');
  });
}
function ask(q) {
  q = String(q || '').trim(); if (!q) return;
  $('[data-kb-chips]', box).innerHTML = ''; busy = busy.then(() => push(esc(q), true)); reply(answer(q));
}
export function mountKa() {
  if (document.body.matches('.page-catalog, .page-cfg') || $('[data-kb]')) return;   // those pages have Ka built in
  box = document.createElement('aside'); box.className = 'kg kb min'; box.dataset.kb = ''; box.setAttribute('aria-label', 'Ka');
  box.innerHTML = `<div class="kg-panel" role="log" aria-live="polite">
    <header class="kg-head"><span class="kg-av">${kaSVG(44)}</span><div class="kg-id"><b>Ka</b><small><i class="ka-dot"></i>${esc(L4(UI.role))}</small></div>
      <button class="kg-min" type="button" data-kb-min aria-label="${t('kg.min', 'Minimise')}">${ICON.close}</button></header>
    <div class="kg-log" data-kb-log></div><div class="kg-chips" data-kb-chips></div>
    <form class="kb-form" data-kb-form><input type="text" maxlength="200" autocomplete="off" placeholder="${esc(L4(UI.ph))}" aria-label="${esc(L4(UI.ph))}"><button type="submit" aria-label="Send">${ICON.arrow}</button></form>
  </div>
  <button class="kg-fab" type="button" data-kb-fab aria-label="${esc(L4(UI.ask))}">${kaSVG(58)}<span>${esc(L4(UI.ask))}</span></button>
  <div class="kb-peek" data-kb-peek role="status" hidden><span class="kb-peek-av">${kaSVG(52)}</span>
    <div class="kb-peek-t"><b>Ka</b><small><i class="ka-dot"></i>${esc(L4(UI.peekRole))}</small><p>${fill(L4(UI.peek))}</p>
      <span class="kb-peek-btns"><button type="button" class="kg-chip" data-kb-peek-yes>${esc(L4(UI.peekYes))}</button><button type="button" class="kb-peek-no" data-kb-peek-no>${esc(L4(UI.later))}</button></span></div>
    <button type="button" class="kb-peek-x" data-kb-peek-no aria-label="${esc(L4(UI.later))}">${ICON.close}</button></div>`;
  document.body.append(box); log = $('[data-kb-log]', box); trackEyes();
  let greeted = false;
  const open = () => { box.classList.remove('min'); box.classList.add('in'); setMood('wave', 1500); $('input', box).focus({ preventScroll: true });
    if (!greeted) { greeted = true; reply({ html: fill(L4(UI.hello)), chips: ['recommend', 'news', 'quality', 'delivery'] }); } };
  $('[data-kb-fab]', box).addEventListener('click', () => { open(); $('[data-kb-peek]', box)?.classList.remove('on'); });
  $('[data-kb-min]', box).addEventListener('click', () => { box.classList.add('min'); setMood('idle'); });
  $('[data-kb-form]', box).addEventListener('submit', e => { e.preventDefault(); const i = $('input', box); ask(i.value); i.value = ''; });
  box.addEventListener('click', e => { const c = e.target.closest('[data-kb-chip]'); if (c) ask(CHIP_Q[c.dataset.kbChip] || KB.entries.find(x => x.id === c.dataset.kbChip)?.keys?.[0] || c.textContent); });
  window.kaAsk = q => { open(); ask(q); };
  // a visitor who stays a while meets Ka: he waves and introduces himself (once per visit; never while the chat is open)
  const peek = $('[data-kb-peek]', box), PEEK_AFTER = 20000;
  const hidePeek = () => { peek.classList.remove('on'); setTimeout(() => { peek.hidden = true; }, 400); try { sessionStorage.setItem('ka.peek', '1'); } catch {} };
  $('[data-kb-peek-yes]', box).addEventListener('click', () => { hidePeek(); open(); });
  $$('[data-kb-peek-no]', box).forEach(b => b.addEventListener('click', hidePeek));
  peek.addEventListener('click', e => { if (!e.target.closest('button')) { hidePeek(); open(); } });
  let seen = false; try { seen = sessionStorage.getItem('ka.peek') === '1'; } catch {}
  if (!seen) setTimeout(() => {
    if (!box.classList.contains('min') || document.hidden) return;
    peek.hidden = false; requestAnimationFrame(() => peek.classList.add('on')); box.classList.add('peeking'); setMood('wave', 2200);
    setTimeout(() => { if (peek.classList.contains('on')) hidePeek(); box.classList.remove('peeking'); }, 16000);
  }, PEEK_AFTER);
}
