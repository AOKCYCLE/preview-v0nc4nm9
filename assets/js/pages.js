// Information pages behind the footer: page.html?id=warranty | returns | services | about | business.
// Written in English and Arabic in place (A = tr: other languages translate the English, see i18n.js) and laid out
// by policy.js — illustrated steps with Ra. Promises here match the rest of the site (config.js); confirm the details
// with operations before launch.
import { initPage, $, t, tr, esc, mediaHTML, hydrateMedia, ICON } from './ui.js?v=63a0d973d9';
import { PRODUCTS } from './catalog.js?v=63a0d973d9';
import { BRAND, WARRANTY_YEARS, WARRANTY_MIN_PRICE } from './config.js?v=63a0d973d9';
import { policyHTML, wakeScenes, F } from './policy.js?v=63a0d973d9';

initPage();
const A = tr;
const wa = `https://wa.me/${BRAND.phone.replace(/\D/g, '')}`;
const mail = subject => `mailto:${BRAND.email}?subject=${encodeURIComponent(subject)}`;

// Service cards (HYPERPC-style): a picture on top, a title bar underneath that lights up lime on hover. The pictures are
// licensed maker photos of the parts each service handles; put your own workshop photos in media/services/<id>.jpg and
// list them in SERVICE_IMG to replace them.
const SERVICE_IMG = {};   // e.g. { upgrade: 'media/services/upgrade.jpg' }
const SERVICE_FACE = { upgrade: 'gpu-asus-asus-rog-astral-geforce-rtx-5090', maintenance: 'cooler-asus-asus-rog-strix-lc-iii-360',
  'service-center': 'mobo-asus-asus-rog-maximus-z890-hero', modding: 'osiris-3' };
function serviceCards() {
  const face = id => { const want = SERVICE_FACE[id]; const p = PRODUCTS.find(x => x.id === want || x.id.startsWith(want)); return p ? (p.photo || p.media) : null; };
  const card = (id, h, sub) => `<a class="svc" href="page.html?id=${id}"><span class="svc-img">${SERVICE_IMG[id] ? `<img src="${SERVICE_IMG[id]}" alt="" loading="lazy">` : mediaHTML(face(id), { size: 640, alt: '' })}</span>
    <span class="svc-bar"><span><b>${esc(h)}</b><small>${esc(sub)}</small></span>${ICON.ext}</span></a>`;
  return `<div class="svc-grid">${card('upgrade', A('Upgrade Center', 'مركز الترقية'), A('Upgrade your PC', 'رقِّ جهازك'))}${card('maintenance', A('Maintenance', 'الصيانة'), A('Taking care of your PC', 'العناية بجهازك'))}
    ${card('service-center', A('Service Center', 'مركز الخدمة'), A('Professional workshop', 'ورشة احترافية'))}${card('modding', A('Modding', 'التعديل والتخصيص'), A('Personalise your PC', 'خصّص جهازك'))}</div>`;
}
const P = {
  warranty: () => ({
    eyebrow: A('Warranty & repairs', 'الضمان والإصلاح'),
    title: A('Covered worldwide, <em class="gold-ink">from day one.</em>', 'مشمول بالضمان حول العالم، <em class="gold-ink">من اليوم الأول.</em>'),
    lead: F('Every product comes with a {y}-year GILTRO warranty against defects in materials, design and workmanship. It is valid wherever you are, it can be extended to 3 years when you order, and each product page shows its cover.',
      'كل منتج يأتي بضمان GILTRO لمدة سنة ضد عيوب المواد والتصميم والتصنيع. يسري أينما كنت، ويمكن تمديده إلى 3 سنوات عند الطلب، وتظهر تغطية كل منتج في صفحته.', { y: WARRANTY_YEARS }),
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
        A('Repairs or changes made by anyone other than GILTRO or an approved repairer', 'الإصلاحات أو التعديلات من غير GILTRO أو مركز صيانة معتمد'),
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
  // Services (owner, 2026-11-28: "like HYPERPC's assistance page, the four cards, no trade-in"). Each card opens its own page.
  services: () => ({
    eyebrow: A('Services', 'الخدمات'),
    title: A('Looked after <em class="gold-ink">for years.</em>', 'رعاية تدوم <em class="gold-ink">لسنوات.</em>'),
    lead: A('Upgrades, maintenance, repairs and modding — by the same technicians who build our machines.', 'ترقيات وصيانة وإصلاح وتعديل — على يد الفنيين أنفسهم الذين يجمّعون أجهزتنا.'),
    sections: [
      { id: 'all', wide: true, html: serviceCards() },
      { id: 'how', h: A('How it works', 'كيف تعمل الخدمة'), steps: [A('Tell us what you need, by WhatsApp, phone or email.', 'أخبرنا بما تحتاجه عبر واتساب أو الهاتف أو البريد.'),
        A('Bring the PC to our atelier in Dubai, or we collect it.', 'أحضر الجهاز إلى مشغلنا في دبي، أو نستلمه منك.'),
        A('We diagnose it and send you a quote before any work starts.', 'نشخّص الجهاز ونرسل لك عرض سعر قبل بدء أي عمل.'),
        A('Your PC comes back tested, with a short report of what we did.', 'يعود جهازك مختبراً مع تقرير قصير بما قمنا به.')] },
      { id: 'contact', h: A('Book a service', 'احجز خدمة'), contact: true },
    ],
  }),
  upgrade: () => ({
    eyebrow: A('Upgrade Center', 'مركز الترقية'), art: ['box', 'happy'],
    title: A('More power, <em class="gold-ink">same machine.</em>', 'قوة أكبر <em class="gold-ink">في الجهاز نفسه.</em>'),
    lead: A('New graphics cards, processors, memory and storage, fitted, tuned and tested by the technicians who build our PCs.', 'كروت شاشة ومعالجات وذاكرة وتخزين جديدة، تُركّب وتُضبط وتُختبر على يد فنيي أجهزتنا.'),
    sections: [
      { id: 'what', h: A('What we upgrade', 'ما نرقّيه'), list: [A('Graphics cards, with a power and clearance check first', 'كروت الشاشة، مع فحص الطاقة والمساحة أولاً'),
        A('Processors and motherboards, with a BIOS update', 'المعالجات واللوحات الأم، مع تحديث BIOS'), A('Memory, set to its rated speed profile', 'الذاكرة، مضبوطة على سرعتها المصنّفة'),
        A('Storage: faster SSDs and more space, your data moved for you', 'التخزين: أقراص SSD أسرع ومساحة أكبر مع نقل بياناتك'), A('Power supplies and cooling to match the new parts', 'مزودات الطاقة والتبريد بما يناسب القطع الجديدة')] },
      { id: 'how', h: A('How an upgrade works', 'كيف تتم الترقية'), steps: [A('Tell us what you have and what you want to run.', 'أخبرنا بما لديك وما تريد تشغيله.'),
        A('We recommend parts that fit your case, board and power supply.', 'نقترح قطعاً تناسب الهيكل واللوحة ومزود الطاقة.'),
        A('We fit, update and stress-test everything.', 'نركّب ونحدّث ونختبر كل شيء تحت الضغط.'),
        A('You get the PC back with before-and-after results.', 'تستلم جهازك مع نتائج قبل وبعد.')] },
      { id: 'parts', h: A('Your old parts', 'قطعك القديمة'), text: A('Everything we take out is packed and returned to you with the PC.', 'كل ما نزيله يُغلّف ويُعاد إليك مع الجهاز.'), link: ['catalog.html', A('Browse parts', 'تصفّح القطع')] },
    ],
  }),
  maintenance: () => ({
    eyebrow: A('Maintenance', 'الصيانة'), art: ['repair', 'happy'],
    title: A('As cool and quiet <em class="gold-ink">as day one.</em>', 'بارد وهادئ <em class="gold-ink">كاليوم الأول.</em>'),
    lead: A('A full service for your PC: cleaned, re-pasted, checked and tested, so it keeps running the way it did when it arrived.', 'خدمة كاملة لجهازك: تنظيف وتغيير المعجون الحراري وفحص واختبار، ليبقى كما وصلك.'),
    sections: [
      { id: 'included', h: A('What is included', 'ما تشمله الخدمة'), list: [A('Deep clean of fans, filters, radiators and heatsinks', 'تنظيف عميق للمراوح والفلاتر والرادياتير والمشتتات'),
        A('Fresh thermal paste on the processor', 'معجون حراري جديد على المعالج'), A('Fan, pump and cable check', 'فحص المراوح والمضخة والكابلات'),
        A('BIOS, firmware and driver updates', 'تحديث BIOS والبرامج الثابتة والتعريفات'), A('Stress test with a temperature report', 'اختبار تحمّل مع تقرير درجات الحرارة')] },
      { id: 'when', h: A('How often', 'كل متى'), text: A('Once a year keeps most PCs at their best; sooner in dusty rooms or for machines that run day and night.', 'مرة في السنة تكفي لمعظم الأجهزة، وأبكر في الأماكن المغبرة أو للأجهزة التي تعمل ليلاً ونهاراً.') },
    ],
  }),
  'service-center': () => ({
    eyebrow: A('Service Center', 'مركز الخدمة'), art: ['shield', 'think'],
    title: A('Something wrong? <em class="gold-ink">We fix it.</em>', 'هناك مشكلة؟ <em class="gold-ink">نصلحها.</em>'),
    lead: A('Professional diagnosis and repair in our workshop, with a quote before any work and every repair tested before it goes back.', 'تشخيص وإصلاح احترافي في ورشتنا، مع عرض سعر قبل أي عمل واختبار كل إصلاح قبل التسليم.'),
    sections: [
      { id: 'problems', h: A('Problems we fix', 'مشكلات نصلحها'), list: [A('The PC will not turn on, or turns off on its own', 'الجهاز لا يعمل أو ينطفئ وحده'),
        A('Crashes, freezes and blue screens', 'الأعطال والتجمّد والشاشة الزرقاء'), A('No picture on the monitor', 'لا صورة على الشاشة'),
        A('Overheating, loud fans or a noisy pump', 'ارتفاع الحرارة أو ضجيج المراوح أو المضخة'), A('Slower than it used to be', 'أبطأ مما كان'),
        A('Wi-Fi, Bluetooth, USB or audio problems', 'مشكلات الواي فاي أو البلوتوث أو USB أو الصوت')] },
      { id: 'how', h: A('How repairs work', 'كيف يتم الإصلاح'), steps: [A('Describe the problem; we try to solve it remotely first.', 'صف المشكلة، ونحاول حلّها عن بُعد أولاً.'),
        A('If it needs the workshop, bring it in or we collect it.', 'إن احتاج للورشة، أحضره أو نستلمه منك.'),
        A('We diagnose it and quote before we repair anything.', 'نشخّص ونرسل عرض السعر قبل أي إصلاح.'),
        A('Repaired, stress-tested and returned with a report.', 'يُصلح ويُختبر ويُعاد مع تقرير.')] },
      { id: 'warranty', h: A('Under warranty?', 'ضمن الضمان؟'), text: A('Repairs covered by your GILTRO warranty cost nothing. For other machines, the diagnosis is quoted first.', 'الإصلاحات المشمولة بضمان جيلترو مجانية. وللأجهزة الأخرى نرسل عرض سعر للتشخيص أولاً.'), link: ['page.html?id=warranty', A('Warranty & service', 'الضمان والخدمة')] },
    ],
  }),
  modding: () => ({
    eyebrow: A('Modding', 'التعديل والتخصيص'), art: ['open', 'wow'],
    title: A('Make it <em class="gold-ink">unmistakably yours.</em>', 'اجعله <em class="gold-ink">لك وحدك.</em>'),
    lead: A('Personalisation made to order in our atelier: wraps, paint, lighting, cables and custom liquid cooling.', 'تخصيص حسب الطلب في مشغلنا: تغليف وطلاء وإضاءة وكابلات وتبريد مائي مخصص.'),
    sections: [
      { id: 'what', h: A('What we make', 'ما نصنعه'), list: [A('Vinyl wraps and custom paint for cases and panels', 'تغليف وطلاء مخصص للهياكل واللوحات'),
        A('Lighting designed around your build and your colours', 'إضاءة مصممة حول جهازك وألوانك'), A('Custom sleeved cables in your colours', 'كابلات مغلّفة بألوانك'),
        A('Hardline liquid-cooling loops with the coolant colour of your choice', 'دوائر تبريد مائي بأنابيب صلبة وسائل بالألوان التي تختارها'), A('Engraved glyph plates and name badges', 'لوحات منقوشة وشارات بالاسم')] },
      { id: 'how', h: A('How a mod works', 'كيف يتم التعديل'), steps: [A('Share your idea, a reference or a mood.', 'شاركنا فكرتك أو مرجعاً أو إحساساً تريده.'),
        A('We send a design and a quote.', 'نرسل لك التصميم وعرض السعر.'), A('Our atelier builds it by hand.', 'يصنعه مشغلنا يدوياً.'),
        A('Tested, photographed and delivered.', 'يُختبر ويُصوّر ويُسلّم.')] },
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
    lead: A('GILTRO builds gaming PCs, workstations and servers for people everywhere — every one assembled by hand, burn-in tested and delivered to your door, wherever you are.', 'تجمّع GILTRO أجهزة الألعاب ومحطات العمل والخوادم لعملائها في كل مكان — كل جهاز يُجمَّع يدوياً ويُختبر تحت الضغط ويصل إلى بابك أينما كنت.'),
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
  wakeScenes(root); hydrateMedia(root);
  if (location.hash) requestAnimationFrame(() => document.getElementById(location.hash.slice(1))?.scrollIntoView({ block: 'start' }));
}
