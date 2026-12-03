// Home FAQ (owner, 2026-11-29: "make mine clear also more detailed Like Hyper PC as the details you know and Make it Look
// Premium and Minamilist"). Questions grouped by topic, one topic at a time; every answer states only what the shop
// actually does (config.js, the settings, the information pages): change it there first, then here. English and Arabic in
// place (tr); other languages translate the English (i18n.js). The accordion itself is the site's ([data-acc], ui.js).
// Layout (owner, 2026-11-29: "orient it more and spaces make it so perfect"): the topics stand in a column under the
// heading on the left (a strip on a phone), the questions are numbered on the right, and an answer can carry rows (the
// delivery times: owner, "make it with nicer way, it looks too much number").
import { esc, ICON } from './ui.js?v=a1937222a7';
import { tr } from './i18n.js?v=a1937222a7';
import { BRAND } from './config.js?v=a1937222a7';

const Q = (q, a, link, eta) => ({ q, a, link, eta });
const TOPICS = [
  ['pricing', ['Money & pricing', 'الأسعار والدفع'], [
    Q(['Why do GILTRO PCs cost what they do?', 'لماذا تُسعَّر أجهزة GILTRO بهذا الشكل؟'],
      ['Every GILTRO PC is assembled by hand by one technician, cable-managed and burn-in tested before it ships. The parts are new, from authorised distributors, and the warranty is handled by our own team. Prices are shown in your currency, and checkout lists every line before you pay, including any tax for your country.',
        'يُجمَّع كل جهاز GILTRO يدوياً على يد فنيّ واحد، مع ترتيب الكابلات واختباره تحت الحمل قبل الشحن. القطع جديدة ومن موزعين معتمدين، ويتولى فريقنا الضمان بنفسه. تظهر الأسعار بعملتك، وتعرض صفحة الدفع كل البنود قبل أن تدفع، بما فيها أي ضريبة خاصة ببلدك.']),
    Q(['How can I pay?', 'كيف يمكنني الدفع؟'],
      ['By credit or debit card, bank transfer, crypto, Apple Pay or Google Pay. Card and wallet payments are confirmed by your bank or device; bank transfers and crypto payments are confirmed before your build starts.',
        'بالبطاقة الائتمانية أو بطاقة الخصم، أو بالتحويل البنكي، أو بالعملات الرقمية، أو Apple Pay أو Google Pay. يؤكد البنك أو جهازك الدفع بالبطاقة والمحافظ، ونؤكد التحويلات البنكية والعملات الرقمية قبل بدء تجميع جهازك.']),
    Q(['Can I pay in instalments?', 'هل يمكنني الدفع بالتقسيط؟'],
      ['Yes, with your bank. Pay by credit card, then split the payment into monthly instalments in your bank’s app, by SMS or with a call. Your bank sets the months, the rate and any fee, and we are paid in full, so your order ships as usual.',
        'نعم، مع بنكك. ادفع ببطاقتك الائتمانية، ثم قسّط المبلغ شهرياً عبر تطبيق البنك أو برسالة نصية أو باتصال. يحدد البنك عدد الأشهر والنسبة وأي رسوم، ونستلم نحن المبلغ كاملاً فيُشحن طلبك كالمعتاد.'], ['page.html?id=instalments', ['How instalments work', 'كيف يعمل التقسيط']]),
    Q(['Are prices shown with VAT?', 'هل الأسعار شاملة ضريبة القيمة المضافة؟'],
      ['In the UAE every price includes 5% VAT. In Saudi Arabia, Kuwait, Qatar, Bahrain and Oman prices are shown without VAT and your country’s VAT is added at checkout. Everywhere else we charge no VAT; your country may charge import duties or taxes on arrival.',
        'في الإمارات تشمل كل الأسعار ضريبة القيمة المضافة 5%. وفي السعودية والكويت وقطر والبحرين وعُمان تظهر الأسعار دون الضريبة وتُضاف ضريبة بلدك عند الدفع. وفي باقي الدول لا نفرض ضريبة، وقد يفرض بلدك رسوماً جمركية أو ضرائب عند الوصول.']),
    // ("Is there a fee at checkout?" removed, owner 2026-12-02: the processing fee shows only in the checkout's last step)
  ]],
  ['hardware', ['Hardware', 'العتاد'], [
    Q(['Are the parts new and genuine?', 'هل القطع جديدة وأصلية؟'],
      ['Yes. Every part is new, from the makers’ authorised distributors, and keeps the maker’s own warranty inside ours.',
        'نعم. كل القطع جديدة ومن الموزعين المعتمدين لدى الشركات المصنّعة، وتحتفظ بضمان الشركة المصنّعة ضمن ضماننا.']),
    Q(['Can I change the parts in a PC?', 'هل يمكنني تغيير قطع الجهاز؟'],
      ['Any part. Open a PC in the configurator and swap the graphics card, processor, memory, storage, cooling, power supply or case: compatibility is checked as you go and the price updates with every change.',
        'أي قطعة. افتح الجهاز في أداة التخصيص وبدّل كرت الشاشة أو المعالج أو الذاكرة أو التخزين أو التبريد أو مزود الطاقة أو الهيكل: يُفحص التوافق أثناء التغيير ويتحدث السعر مع كل تعديل.'], ['configure.html', ['Open the configurator', 'افتح أداة التخصيص']]),
    Q(['Is Windows included?', 'هل يأتي الجهاز مع Windows؟'],
      ['Our PCs come with Windows 11 Home or Pro, installed and activated, or without an operating system: you choose in the configurator.',
        'تأتي أجهزتنا مع Windows 11 Home أو Pro مثبتاً ومفعّلاً، أو دون نظام تشغيل: تختار ذلك في أداة التخصيص.']),
    Q(['Is every PC tested before it ships?', 'هل يُختبر كل جهاز قبل الشحن؟'],
      ['Every one. It is built by hand, cable-managed and run under full load before it leaves us, so it arrives ready to use.',
        'كل جهاز. يُجمَّع يدوياً مع ترتيب الكابلات ويعمل تحت الحمل الكامل قبل أن يغادرنا، ليصلك جاهزاً للاستخدام.']),
    Q(['Can I upgrade later?', 'هل يمكنني الترقية لاحقاً؟'],
      ['Any time. Our upgrade center fits new graphics cards, processors, memory and storage, checks power and clearance first, and returns your old parts with the PC.',
        'في أي وقت. يركّب مركز الترقية كروت شاشة ومعالجات وذاكرة وتخزيناً جديداً، ويفحص الطاقة والمساحة أولاً، ويعيد إليك قطعك القديمة مع الجهاز.'], ['page.html?id=upgrade', ['Upgrade Center', 'مركز الترقية']]),
  ]],
  ['warranty', ['Warranty & returns', 'الضمان والإرجاع'], [
    Q(['What warranty do I get?', 'ما الضمان الذي أحصل عليه؟'],
      ['Everything we sell comes with a 1-year warranty from us, handled by our own service team, wherever you are. On electronics over AED 500 you can extend it to 2 or 3 years when you order; gaming chairs and PC cases are not included in the extension.',
        'كل ما نبيعه يأتي بضمان لمدة سنة منا، يتولاه فريق الخدمة لدينا أينما كنت. وعلى الأجهزة الإلكترونية التي يزيد سعرها عن 500 درهم يمكنك تمديده إلى سنتين أو ثلاث عند الطلب، ولا يشمل التمديد كراسي الألعاب وهياكل الأجهزة.'], ['page.html?id=warranty', ['Warranty & repairs', 'الضمان والإصلاح']]),
    Q(['How does a warranty claim work?', 'كيف يتم طلب الضمان؟'],
      ['Send your order number and a short description of the fault; we reply within 24 hours and try to solve it with you remotely first. If it needs the workshop, we collect it free of charge, then repair or replace it.',
        'أرسل رقم الطلب ووصفاً قصيراً للعطل، فنرد خلال 24 ساعة ونحاول حله معك عن بُعد أولاً. وإن احتاج للورشة نستلمه مجاناً ثم نصلحه أو نستبدله.']),
    Q(['Can I return a product?', 'هل يمكنني إرجاع منتج؟'],
      ['Unopened items can be returned within 14 days. In the UAE we collect them free of charge, and refunds go back the way you paid.',
        'يمكن إرجاع المنتجات غير المفتوحة خلال 14 يوماً. وفي الإمارات نستلمها مجاناً، ويُعاد المبلغ بطريقة الدفع نفسها.'], ['page.html?id=returns', ['Returns & exchanges', 'الإرجاع والاستبدال']]),
  ]],
  ['delivery', ['Delivery', 'التوصيل'], [
    Q(['Which countries do you deliver to?', 'إلى أي الدول توصلون؟'],
      ['Almost every country in the world; the full list of exceptions is on our shipping page. Choose where we deliver in the bar at the top and every price, tax line and delivery estimate updates.',
        'إلى معظم دول العالم، وقائمة الاستثناءات الكاملة في صفحة الشحن. اختر بلد التوصيل من الشريط في الأعلى فتتحدث كل الأسعار وسطور الضريبة ومدد التوصيل.'], ['shipping.html', ['Payment & delivery', 'الدفع والتوصيل']]),
    Q(['How long does delivery take?', 'كم يستغرق التوصيل؟'],
      ['The estimate for your country shows on every product and at checkout.', 'وتظهر المدة الخاصة ببلدك في كل منتج وعند الدفع.'], null,
      [[['The UAE', 'الإمارات'], ['About a week', 'نحو أسبوع'], ['3–7 working days, assembly and testing included', '3–7 أيام عمل، شاملة التجميع والاختبار'], 3, 7],
        [['The rest of the Gulf', 'باقي دول الخليج'], ['One to two weeks', 'من أسبوع إلى أسبوعين'], ['5–11 working days', '5–11 يوم عمل'], 5, 11],
        [['Most other countries', 'معظم الدول الأخرى'], ['One to three weeks', 'من أسبوع إلى ثلاثة أسابيع'], ['5–13 working days', '5–13 يوم عمل'], 5, 13]]),
    Q(['How much is delivery?', 'كم تكلفة التوصيل؟'],
      ['Free in the UAE. Elsewhere the charge for your country is shown before you pay, and delivery is free above an order value set for each country.',
        'مجاني في الإمارات. وفي الدول الأخرى تظهر رسوم بلدك قبل الدفع، ويصبح التوصيل مجانياً فوق قيمة طلب محددة لكل دولة.']),
    Q(['Can I follow my order?', 'هل يمكنني متابعة طلبي؟'],
      ['Yes. Your order page shows each step, from payment to dispatch, and the courier’s tracking number once it ships.',
        'نعم. تعرض صفحة طلبك كل خطوة من الدفع حتى الشحن، ورقم تتبع شركة الشحن بعد إرساله.']),
  ]],
  ['service', ['Service', 'الخدمة'], [
    Q(['What services do you offer?', 'ما الخدمات التي تقدمونها؟'],
      ['Upgrades, maintenance, repairs and modding, by the technicians who build our machines.', 'الترقيات والصيانة والإصلاح والتعديل، على يد الفنيين الذين يجمّعون أجهزتنا.'],
      ['page.html?id=services', ['Our services', 'خدماتنا']]),
    Q(['Do you service PCs you did not build?', 'هل تصلحون أجهزة لم تجمّعوها؟'],
      ['Yes. We diagnose the PC first and send you a quote before any work starts.', 'نعم. نشخّص الجهاز أولاً ونرسل لك عرض سعر قبل بدء أي عمل.'],
      ['page.html?id=service-center', ['Service Center', 'مركز الخدمة']]),
    Q(['How do I book a service?', 'كيف أحجز خدمة؟'],
      ['Message us on WhatsApp, call or email. Bring the PC to our atelier in Dubai or we collect it, and it comes back tested, with a short report of what we did.',
        'راسلنا على واتساب أو اتصل بنا أو أرسل بريداً. أحضر الجهاز إلى مشغلنا في دبي أو نستلمه منك، ويعود مختبراً مع تقرير قصير بما قمنا به.']),
  ]],
  ['custom', ['Customisation', 'التخصيص'], [
    Q(['Can I personalise how my PC looks?', 'هل يمكنني تخصيص شكل جهازي؟'],
      ['Yes. In the configurator choose the accent colour, the glyph, the cable style and an engraving; many series also come in black or white.',
        'نعم. اختر في أداة التخصيص لون الإبراز والرمز ونمط الكابلات والنقش، وتتوفر كثير من السلاسل باللونين الأسود والأبيض.'], ['configure.html', ['Open the configurator', 'افتح أداة التخصيص']]),
    Q(['Do you do custom paint and water cooling?', 'هل تقدمون الطلاء المخصص والتبريد المائي؟'],
      ['Our atelier makes vinyl wraps and custom paint, lighting designed around your build, sleeved cables in your colours, hardline liquid-cooling loops and engraved glyph plates.',
        'يصنع مشغلنا التغليف والطلاء المخصص، وإضاءة مصممة حول جهازك، وكابلات مغلّفة بألوانك، ودوائر تبريد مائي بأنابيب صلبة، ولوحات رموز منقوشة.'], ['page.html?id=modding', ['Modding', 'التعديل والتخصيص']]),
  ]],
];

function ensureStyles() {
  if (document.querySelector('link[data-faq-css]')) return;
  const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = new URL('../css/faq.css', import.meta.url).href; l.dataset.faqCss = '';
  document.head.append(l);
}
const T = ([en, ar]) => esc(tr(en, ar));
const topic = k => TOPICS.find(x => x[0] === k);
const WA = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 11.5a8 8 0 0 1-11.8 7L4 20l1.5-4.1A8 8 0 1 1 20 11.5Z"/><path d="M9 9.5c0 3 2.5 5.5 5.5 5.5l1-1.4-1.8-1-1 .8a4 4 0 0 1-2.1-2.1l.8-1-1-1.8z"/></svg>';
// a time on a 0–15 working-day track: where it starts and ends
const eta = rows => `<ul class="fq-eta">${rows.map(([r, f, d, a, b]) => `<li>
    <span class="fq-eta-r">${T(r)}</span><b class="fq-eta-f">${T(f)}</b>
    <span class="fq-eta-bar" style="--a:${a};--b:${b}" aria-hidden="true"><i></i></span><small class="fq-eta-d">${T(d)}</small></li>`).join('')}</ul>`;
const items = (k, open = 0) => topic(k)[2].map((x, i) => `<div class="acc fq-item" style="--i:${i}">
  <button class="acc-btn" data-acc aria-expanded="${i === open}" aria-controls="fq-${k}-${i}"><span class="fq-n" aria-hidden="true">${String(i + 1).padStart(2, '0')}</span><span class="fq-q">${T(x.q)}</span><i class="fq-ico" aria-hidden="true"></i></button>
  <div class="acc-panel" id="fq-${k}-${i}"><div class="fq-a">${x.eta ? eta(x.eta) : ''}<p>${T(x.a)}</p>${x.link ? `<a class="fq-link" href="${esc(x.link[0])}">${T(x.link[1])} ${ICON.arrow}</a>` : ''}</div></div></div>`).join('');
const headOf = k => { const [, name, list] = topic(k); return `<b>${T(name)}</b><span>${esc(tr(`${list.length} questions`, `${list.length} أسئلة`))}</span>`; };

export function mountFaq(el) {
  if (!el) return;
  ensureStyles();
  const wa = `https://wa.me/${BRAND.phone.replace(/\D/g, '')}`;
  const wrap = el.closest('.faq-in'), head = wrap?.querySelector('.sec-head');
  const tabs = `<div class="fq-tabs" role="tablist" aria-label="${esc(tr('Topics', 'المواضيع'))}">
      ${TOPICS.map(([k, name, list], i) => `<button type="button" role="tab" aria-selected="${i === 0}" aria-controls="fq-panel" data-fq="${k}"><span>${T(name)}</span><small>${list.length}</small></button>`).join('')}
    </div>`;
  const more = cls => `<a class="fq-wa ${cls}" href="${esc(wa)}" target="_blank" rel="noopener"><span class="fq-wa-i">${WA}</span>
      <span class="fq-wa-t"><small>${esc(tr('Still have a question?', 'لديك سؤال آخر؟'))}</small><b>${esc(tr('Ask us on WhatsApp', 'اسألنا على واتساب'))}</b></span>${ICON.arrow}</a>`;
  el.classList.add('fq');
  if (head && wrap) {   // the topics under the heading, on the left
    wrap.classList.add('fq-layout');
    head.querySelector('.fq-side')?.remove();
    head.insertAdjacentHTML('beforeend', `<nav class="fq-side" aria-label="${esc(tr('Topics', 'المواضيع'))}">${tabs}${more('fq-wa-side')}</nav>`);
  }
  el.innerHTML = `${head ? '' : tabs}<p class="fq-head" data-fq-head>${headOf(TOPICS[0][0])}</p>
    <div class="fq-list" id="fq-panel" role="tabpanel" data-acc-single data-fq-list>${items(TOPICS[0][0])}</div>${more('fq-wa-end')}`;
  const list = el.querySelector('[data-fq-list]'), hd = el.querySelector('[data-fq-head]');
  (wrap || el).addEventListener('click', e => {
    const b = e.target.closest('[data-fq]'); if (!b) return;
    (wrap || el).querySelectorAll('[data-fq]').forEach(x => x.setAttribute('aria-selected', String(x === b)));
    hd.innerHTML = headOf(b.dataset.fq);
    list.classList.remove('swap'); list.innerHTML = items(b.dataset.fq); void list.offsetWidth; list.classList.add('swap');
    // on a phone the topics scroll sideways: bring the chosen one to the middle (only the strip moves, never the page)
    const strip = b.parentElement, r = b.getBoundingClientRect(), sr = strip.getBoundingClientRect();
    if (strip.scrollWidth > strip.clientWidth) strip.scrollBy({ left: r.left + r.width / 2 - (sr.left + sr.width / 2), behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    // on a phone, after choosing a topic, its questions come into view
    if (matchMedia('(max-width: 900px)').matches && hd.getBoundingClientRect().top > innerHeight * .8) hd.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
}
