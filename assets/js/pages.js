// Information pages behind the footer: page.html?id=warranty | returns | services | about | business.
// Written in English and Arabic in place (A = tr: other languages translate the English, see i18n.js) and laid out
// by policy.js — illustrated steps with Ka. Promises here match the rest of the site (config.js); confirm the details
// with operations before launch.
import { initPage, $, t, tr, esc } from './ui.js?v=b23a7f7b30';
import { BRAND, WARRANTY_YEARS, WARRANTY_MIN_PRICE } from './config.js?v=b23a7f7b30';
import { policyHTML, wakeScenes, F } from './policy.js?v=b23a7f7b30';

initPage();
const A = tr;
const wa = `https://wa.me/${BRAND.phone.replace(/\D/g, '')}`;
const mail = subject => `mailto:${BRAND.email}?subject=${encodeURIComponent(subject)}`;
const P = {
  warranty: () => ({
    eyebrow: A('Warranty & repairs', 'الضمان والإصلاح'),
    title: A('Covered worldwide, <em class="gold-ink">from day one.</em>', 'مشمول بالضمان حول العالم، <em class="gold-ink">من اليوم الأول.</em>'),
    lead: F('Every product comes with a {y}-year SEKHEM warranty against defects in materials, design and workmanship. It is valid wherever you are, it can be extended to 3 years when you order, and each product page shows its cover.',
      'كل منتج يأتي بضمان SEKHEM لمدة سنة ضد عيوب المواد والتصميم والتصنيع. يسري أينما كنت، ويمكن تمديده إلى 3 سنوات عند الطلب، وتظهر تغطية كل منتج في صفحته.', { y: WARRANTY_YEARS }),
    art: ['shield', 'wave'],
    sections: [
      { id: 'claim', h: A('How a claim works', 'كيف يتم طلب الضمان'), journey: [
        { art: ['chat', 'talk'], h: A('Tell us what is wrong', 'أخبرنا بالمشكلة'), p: A('Send your order number and a short description of the fault by WhatsApp, email or phone. A photo or video helps.', 'أرسل رقم الطلب ووصفاً قصيراً للعطل عبر واتساب أو البريد أو الهاتف. الصورة أو الفيديو تساعدنا.') },
        { art: ['clock', 'think'], h: A('We reply within 24 hours', 'نرد خلال 24 ساعة'), p: A('Our service team confirms the claim and troubleshoots with you first. Many issues are solved remotely.', 'يؤكد فريق الخدمة الطلب ويحاول الحل معك أولاً، وكثير من المشكلات تُحل عن بُعد.') },
        { art: ['van', 'wave'], h: A('Free collection', 'استلام مجاني'), p: A('Still not right? We send a courier to collect it from you, free of charge.', 'لم تُحل بعد؟ نرسل مندوباً لاستلامه منك مجاناً.') },
        { art: ['repair', 'think'], h: A('Repaired or replaced', 'إصلاح أو استبدال'), p: A('Our technicians or the maker’s approved repair centre fix it. If it cannot be repaired, we replace it, or refund you in full when no replacement exists.', 'يصلحه فنيّونا أو مركز الصيانة المعتمد من الشركة المصنعة. وإن تعذّر إصلاحه نستبدله، أو نعيد لك المبلغ كاملاً إن لم يتوفر بديل.') },
        { art: ['box', 'happy'], h: A('Back to you, tested', 'يعود إليك مختبَراً'), p: A('Tested again and delivered back to you, usually within 18 working days of reaching us.', 'نختبره مجدداً ونعيده إليك، عادةً خلال 18 يوم عمل من وصوله إلينا.') },
      ] },
      { id: 'answers', h: A('The short answers', 'إجابات سريعة'), cards: [
        { art: ['globe', 'happy'], h: A('Where am I covered?', 'أين يسري الضمان؟'), p: A('Everywhere. Your warranty travels with you.', 'في كل مكان. ضمانك يرافقك أينما ذهبت.') },
        { art: ['refund', 'idle'], h: A('What does a repair cost?', 'كم يكلّف الإصلاح؟'), p: A('Nothing, when the fault is covered and the warranty is intact. If it is not covered, you get a quote first. Say no and we return the item free of charge; say yes and the repair is paid before work starts.', 'لا شيء، إذا كان العطل مشمولاً والضمان سارياً. وإن لم يكن مشمولاً نرسل لك عرض سعر أولاً؛ إن رفضته نعيد المنتج مجاناً، وإن وافقت تُدفع تكلفة الإصلاح قبل البدء.') },
        { art: ['van', 'wave'], h: A('Who pays for shipping?', 'من يدفع تكلفة الشحن؟'), p: A('We do, both ways, when the item is sent from the country it was delivered to. If you have since moved to another country, shipping is yours.', 'نحن، ذهاباً وإياباً، عند إرسال المنتج من البلد الذي سُلّم فيه. وإن انتقلت بعدها إلى بلد آخر تكون تكلفة الشحن عليك.') },
        { art: ['track', 'talk'], h: A('Where is my repair?', 'أين وصل الإصلاح؟'), p: A('Every claim gets a reference by email. Reply to it, or message us, for an update at any time.', 'لكل طلب رقم مرجعي يصلك بالبريد. رد عليه أو راسلنا لمعرفة آخر التحديثات في أي وقت.') },
      ] },
      { id: 'extend', h: A('Extend to 2 or 3 years', 'التمديد إلى سنتين أو 3 سنوات'), text: F('On any electronic product over AED {min}, choose 2 or 3 years on the product page or in the PC builder. The price is shown before you add it to your cart.',
        'على أي منتج إلكتروني يزيد سعره على {min} درهم، اختر سنتين أو 3 سنوات من صفحة المنتج أو من مُجمِّع الأجهزة. يظهر السعر قبل إضافته إلى السلة.', { min: WARRANTY_MIN_PRICE }) },
      { id: 'before', h: A('Before you send it', 'قبل أن ترسله'), note: { art: ['backup', 'oops'], list: [
        A('Back up your files and remove passwords. A repair can wipe a drive, and a locked device cannot be repaired.', 'احفظ نسخة من ملفاتك واحذف كلمات المرور؛ قد يمسح الإصلاح محتوى القرص، والجهاز المقفل لا يمكن إصلاحه.'),
        A('Pack it in its original box, or wrap it well. Damage caused by loose packing is not covered, and the item comes back unrepaired.', 'غلّفه في علبته الأصلية أو غلّفه جيداً؛ الأضرار الناتجة عن سوء التغليف غير مشمولة، ويعود المنتج دون إصلاح.')] } },
      { id: 'excluded', h: A('Not covered', 'ما لا يشمله الضمان'), bad: true, list: [
        A('Damage from misuse, or from not following the maker’s instructions', 'الأضرار الناتجة عن سوء الاستخدام أو عدم اتباع تعليمات الشركة المصنعة'),
        A('Liquid spills, drops and accidental damage', 'انسكاب السوائل والسقوط والأضرار العرضية'),
        A('Repairs or changes made by anyone other than SEKHEM or an approved repairer', 'الإصلاحات أو التعديلات من غير SEKHEM أو مركز صيانة معتمد'),
        A('Use the product is not made for, such as graphics cards used for cryptocurrency mining', 'الاستخدام لغير الغرض المصنوع له، مثل استخدام كروت الرسوميات في تعدين العملات الرقمية'),
        A('Normal wear, cosmetic marks and consumables', 'الاستهلاك الطبيعي والخدوش التجميلية والمستهلكات')] },
      { id: 'terms', h: A('Good to know', 'معلومات مهمة'), list: [
        A('A repair or replacement does not extend or restart the warranty period.', 'الإصلاح أو الاستبدال لا يمدد فترة الضمان ولا يعيد بدءها.'),
        A('Time spent waiting for your details or approval is not counted in the repair time.', 'الوقت المستغرق في انتظار بياناتك أو موافقتك لا يُحتسب من مدة الإصلاح.'),
        A('We share your name, email and address with an approved repairer only to complete your repair, under data-protection law.', 'نشارك اسمك وبريدك وعنوانك مع مركز الصيانة المعتمد فقط لإتمام الإصلاح، وفق قوانين حماية البيانات.'),
        A('Please make sure the details in your claim are correct.', 'يرجى التأكد من صحة البيانات في طلبك.')] },
    ],
    cta: { h: A('Something not right? Start a claim.', 'هناك مشكلة؟ ابدأ طلب الضمان.'), p: A('Our service team answers on WhatsApp, phone and email, seven days a week.', 'يجيب فريق الخدمة عبر واتساب والهاتف والبريد طوال أيام الأسبوع.'),
      links: [[mail('Warranty claim'), A('Start a warranty claim', 'ابدأ طلب الضمان')], [wa, A('WhatsApp us', 'راسلنا على واتساب')]] },
  }),
  returns: () => ({
    eyebrow: A('Returns & exchanges', 'الإرجاع والاستبدال'),
    title: A('Changed your mind? <em class="gold-ink">That is fine.</em>', 'غيّرت رأيك؟ <em class="gold-ink">لا مشكلة.</em>'),
    lead: A('Return unopened items within 14 days of delivery. In the UAE we collect from your door for free, and refunds go back the way you paid.', 'أرجع المنتجات غير المفتوحة خلال 14 يوماً من التسليم. داخل الإمارات نستلمها من بابك مجاناً، ويُعاد المبلغ بطريقة الدفع نفسها.'),
    art: ['open', 'happy'],
    sections: [
      { id: 'how', h: A('How a return works', 'كيف يتم الإرجاع'), journey: [
        { art: ['chat', 'talk'], h: A('Ask for a return', 'اطلب الإرجاع'), p: A('Message us with your order number within 14 days of delivery. We confirm straight away what can be returned.', 'راسلنا برقم الطلب خلال 14 يوماً من التسليم، ونؤكد لك فوراً ما يمكن إرجاعه.') },
        { art: ['box', 'idle'], h: A('Pack it', 'غلّفه'), p: A('Put the item back in its original box with every accessory, manual and gift that came with it.', 'أعد المنتج إلى علبته الأصلية مع كل الملحقات والأدلة والهدايا المرفقة.') },
        { art: ['van', 'wave'], h: A('We collect it', 'نستلمه منك'), p: A('In the UAE a courier collects it from your door, free. From abroad, we send you the return address and label.', 'داخل الإمارات يستلمه مندوبنا من بابك مجاناً. ومن خارجها نرسل لك عنوان الإرجاع وملصق الشحن.') },
        { art: ['inspect', 'think'], h: A('We check it', 'نفحصه'), p: A('Our team checks that it is complete and unused, usually within 2 working days of arrival.', 'يتأكد فريقنا من أنه كامل وغير مستخدم، عادةً خلال يومي عمل من وصوله.') },
        { art: ['refund', 'happy'], h: A('Refunded', 'نعيد المبلغ'), p: A('Card, Apple Pay and Google Pay refunds are issued within 7 working days of the check. Bank-transfer and crypto refunds go to the account or wallet you confirm.', 'نعيد مبالغ البطاقات وApple Pay وGoogle Pay خلال 7 أيام عمل من الفحص، ومبالغ التحويل البنكي والعملات الرقمية إلى الحساب أو المحفظة التي تؤكدها.') },
      ] },
      { id: 'cases', h: A('Every case, covered', 'لكل حالة حل'), cards: [
        { art: ['crack', 'oops'], h: A('Faulty or damaged on arrival?', 'تالف أو معطّل عند الاستلام؟'), p: A('Tell us within 48 hours with photos of the box and the item. We collect it and repair or replace it at no cost.', 'أخبرنا خلال 48 ساعة مع صور للعلبة والمنتج. نستلمه ونصلحه أو نستبدله دون أي تكلفة.') },
        { art: ['swap', 'happy'], h: A('Prefer another model?', 'تفضّل طرازاً آخر؟'), p: A('Exchange it within the same 14 days. We refund or charge only the difference.', 'استبدله خلال الأيام الـ14 نفسها، ونعيد لك الفرق أو نحتسبه فقط.') },
        { art: ['build', 'think'], h: A('Custom-built PCs', 'الأجهزة المجمّعة حسب الطلب'), p: A('A system built to your configuration is made for you, so it cannot be returned for a change of mind. It is fully covered by warranty, and if something feels wrong, talk to us and we will find the fairest option.', 'الجهاز المجمّع حسب مواصفاتك يُصنع لك خصيصاً، لذا لا يُرجع لتغيير الرأي. لكنه مشمول بالضمان بالكامل، وإن شعرت بأي مشكلة تواصل معنا وسنجد الحل الأنسب.') },
        { art: ['plane', 'wave'], h: A('Returning from abroad', 'الإرجاع من خارج الإمارات'), p: A('For change-of-mind returns from outside the UAE, return shipping and any duties are yours. Faulty items are on us.', 'في حالات تغيير الرأي من خارج الإمارات تكون تكلفة الشحن وأي رسوم جمركية عليك، أما المنتجات المعطّلة فعلينا.') },
      ] },
      { id: 'not', h: A('What cannot be returned', 'ما لا يمكن إرجاعه'), bad: true, list: [
        A('Software, games and licence keys once revealed or activated', 'البرامج والألعاب ومفاتيح الترخيص بعد كشفها أو تفعيلها'),
        A('Items customised for you: engraving, custom paint or wraps', 'المنتجات المخصصة لك: النقش أو الطلاء أو التغليف المخصص'),
        A('In-ear headphones and other hygiene items once opened', 'سماعات الأذن الداخلية وغيرها من منتجات النظافة الشخصية بعد فتحها'),
        A('Gift cards', 'بطاقات الهدايا'),
        A('Items damaged after delivery, or missing parts, accessories or packaging', 'المنتجات المتضررة بعد التسليم أو الناقصة من القطع أو الملحقات أو العبوة')] },
      { id: 'refunds', h: A('About refunds', 'عن استرداد المبالغ'), list: [
        A('Refunds are made in the currency and to the method you paid with.', 'يُعاد المبلغ بالعملة وطريقة الدفع التي استخدمتها.'),
        A('Original delivery charges are refunded when the item was faulty or wrong.', 'تُعاد رسوم التوصيل الأصلية إذا كان المنتج معطّلاً أو غير مطابق.'),
        A('How fast the money appears depends on your bank; most cards show it within 5 to 10 days.', 'سرعة ظهور المبلغ تعتمد على مصرفك؛ وتظهر في معظم البطاقات خلال 5 إلى 10 أيام.')] },
    ],
    cta: { h: A('Ready to start a return?', 'جاهز لبدء الإرجاع؟'), p: A('Send us your order number and we will take it from there.', 'أرسل لنا رقم الطلب وسنتولى الباقي.'),
      links: [[mail('Return request'), A('Start a return', 'ابدأ الإرجاع')], [wa, A('WhatsApp us', 'راسلنا على واتساب')]] },
  }),
  services: () => ({
    eyebrow: A('Service centre', 'مركز الخدمة'),
    title: A('Looked after <em class="gold-ink">for years.</em>', 'رعاية تدوم <em class="gold-ink">لسنوات.</em>'),
    lead: A('Upgrades, maintenance, trade-in and customisation — by the same technicians who build our machines.', 'ترقيات وصيانة واستبدال وتخصيص — على يد الفنيين أنفسهم الذين يجمّعون أجهزتنا.'),
    art: ['repair', 'happy'],
    sections: [
      { id: 'upgrades', h: A('Upgrades', 'الترقيات'), text: A('Next-generation graphics cards, processors, memory and storage fitted, tuned and benchmarked — with your data left exactly where it was.', 'تركيب كروت الشاشة والمعالجات والذاكرة والتخزين من الجيل الجديد وضبطها واختبارها — مع بقاء بياناتك كما هي.') },
      { id: 'maintenance', h: A('Maintenance', 'الصيانة'), text: A('A deep clean, fresh thermal paste, cable check and a full diagnostic, so your PC runs as cool and quiet as the day it arrived.', 'تنظيف عميق ومعجون حراري جديد وفحص الكابلات وتشخيص كامل، ليعمل جهازك بهدوء وبرودة كيوم وصوله.') },
      { id: 'trade-in', h: A('Trade-in', 'الاستبدال بقيمة'), text: A('Bring your old PC or parts and put their value towards your next build. We give you a quote before anything changes hands.', 'أحضر جهازك أو قطعك القديمة واستخدم قيمتها في جهازك القادم. نعطيك عرض سعر قبل أي تبادل.') },
      { id: 'customisation', h: A('Customisation', 'التخصيص'), text: A('Vinyl wraps, custom paint, lighting and engraved glyph plates — made to order in our atelier.', 'تغليف وطلاء مخصص وإضاءة ولوحات منقوشة — تُصنع حسب الطلب في مشغلنا.') },
    ],
  }),
  business: () => ({
    eyebrow: A('For business', 'للأعمال'),
    title: A('Machines for teams <em class="gold-ink">that cannot stop.</em>', 'أجهزة لفرق عمل <em class="gold-ink">لا تتوقف.</em>'),
    lead: A('Workstations, servers and fleets of identical PCs — configured, tested and supported as one order.', 'محطات عمل وخوادم وأساطيل من الأجهزة المتطابقة — تُجهَّز وتُختبر وتُدعم كطلب واحد.'),
    art: ['build', 'think'],
    sections: [
      { id: 'studios', h: A('Studios & engineering', 'الاستوديوهات والهندسة'), text: A('Workstations for 3D, video, CAD and AI, built around the software you use and checked with it before delivery.', 'محطات عمل للتصميم ثلاثي الأبعاد والفيديو والهندسة والذكاء الاصطناعي، مبنية حول برامجك ومختبرة عليها قبل التسليم.') },
      { id: 'servers', h: A('Servers & AI', 'الخوادم والذكاء الاصطناعي'), text: A('Rack and tower servers with up to eight GPUs. Use the server configurator, or send us your workload and we will size it.', 'خوادم رف وبرج بما يصل إلى ثمانية كروت رسوميات. استخدم مُجمِّع الخوادم، أو أرسل لنا متطلباتك وسنحدد المواصفات.'), link: ['server.html', A('Open the server configurator', 'افتح مُجمِّع الخوادم')] },
      { id: 'esports', h: A('Game clubs & esports', 'صالات الألعاب والرياضات الإلكترونية'), text: A('Identical high-refresh systems in any quantity, labelled and imaged, with maintenance visits on a schedule you choose.', 'أجهزة متطابقة بمعدلات تحديث عالية وبأي كمية، مرقّمة ومجهّزة، مع زيارات صيانة بالجدول الذي تختاره.') },
      { id: 'orders', h: A('Corporate orders', 'طلبات الشركات'), list: [
        A('One quote, tax invoices in your company name', 'عرض سعر واحد وفواتير ضريبية باسم شركتك'),
        A('Bank transfer payments for large orders', 'الدفع بالتحويل البنكي للطلبات الكبيرة'),
        A('A named contact for delivery, setup and warranty', 'مسؤول مخصص للتوصيل والتركيب والضمان')] },
    ],
  }),
  about: () => ({
    eyebrow: A('About us', 'من نحن'),
    title: A('Power, <em class="gold-ink">forged by hand.</em>', 'قوّة <em class="gold-ink">تُصنع باليد.</em>'),
    lead: A('SEKHEM builds gaming PCs, workstations and servers for people everywhere — every one assembled by hand, burn-in tested and delivered to your door, wherever you are.', 'تجمّع SEKHEM أجهزة الألعاب ومحطات العمل والخوادم لعملائها في كل مكان — كل جهاز يُجمَّع يدوياً ويُختبر تحت الضغط ويصل إلى بابك أينما كنت.'),
    art: ['build', 'wave'],
    sections: [
      { id: 'how', h: A('How we build', 'كيف نجمّع'), list: [
        A('One technician builds your machine from start to finish', 'فنّي واحد يجمّع جهازك من البداية إلى النهاية'),
        A('Cables routed and tied by hand, firmware and drivers tuned', 'تمديد الكابلات وتنظيمها يدوياً، وضبط البرامج الثابتة والتعريفات'),
        A('A burn-in stress test before it is sealed and shipped', 'اختبار تحمّل قبل الإغلاق والشحن')] },
      { id: 'promise', h: A('What we promise', 'ما نعد به'), list: [
        A('Delivery to almost every country in the world, tracked and insured', 'توصيل إلى معظم دول العالم، مع التتبع والتأمين'),
        F('{y}-year warranty, extendable to 3 years', 'ضمان سنة قابل للتمديد حتى 3 سنوات', { y: WARRANTY_YEARS }),
        A('Five ways to pay: card, bank transfer, crypto, Apple Pay and Google Pay', 'خمس طرق للدفع: بطاقة، تحويل بنكي، عملات رقمية، Apple Pay وGoogle Pay')] },
      { id: 'contact', h: A('Contact', 'تواصل معنا'), contact: true },
    ],
  }),
};

const id = new URLSearchParams(location.search).get('id');
const page = P[id]?.();
const root = $('[data-page]');
if (!page) {
  root.innerHTML = `<header class="page-hero"><p class="eyebrow">${t('nf.eyebrow', 'Error 404')}</p><h1 class="h-1 ink">${t('nf.title', 'This page took a wrong turn.')}</h1>
    <p class="lead">${t('nf.text', 'The link may be old, or the page has moved. Everything we build is one click away from here.')}</p><p><a class="btn btn-gold" href="index.html">${t('nf.home', 'Back to the home page')}</a></p></header>`;
} else {
  document.title = `${page.eyebrow} — ${BRAND.name}`;
  page.cta ||= { h: A('Questions? Talk to a person.', 'لديك سؤال؟ تحدّث مع شخص حقيقي.'), p: A('Our team answers on WhatsApp, phone and email, seven days a week.', 'يجيب فريقنا عبر واتساب والهاتف والبريد الإلكتروني طوال أيام الأسبوع.'),
    links: [[`mailto:${BRAND.email}`, A('Contact us', 'تواصل معنا')], [wa, A('WhatsApp us', 'راسلنا على واتساب')]] };
  const contact = `<div class="pg-contact"><a href="tel:${esc(BRAND.phone.replace(/\s/g, ''))}"><small>${A('Phone & WhatsApp', 'الهاتف وواتساب')}</small><b dir="ltr">${esc(BRAND.phone)}</b></a>
    <a href="mailto:${esc(BRAND.email)}"><small>${A('Email', 'البريد الإلكتروني')}</small><b>${esc(BRAND.email)}</b></a><div><small>${A('Atelier', 'المشغل')}</small><b>${esc(F('{city}, United Arab Emirates', 'دبي، الإمارات العربية المتحدة', { city: BRAND.city }))}</b></div></div>`;
  root.innerHTML = policyHTML(page, { contact });
  wakeScenes(root);
  if (location.hash) requestAnimationFrame(() => document.getElementById(location.hash.slice(1))?.scrollIntoView({ block: 'start' }));
}
