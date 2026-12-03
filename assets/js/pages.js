// Information pages behind the footer: page.html?id=warranty | returns | services | about | business.
// Written in English and Arabic in place (A = tr: other languages translate the English, see i18n.js) and laid out
// by policy.js — illustrated steps with Ra. Promises here match the rest of the site (config.js); confirm the details
// with operations before launch.
import { initPage, $, t, tr, esc, hydrateMedia } from './ui.js?v=b463840565';
import { BRAND, WARRANTY_YEARS, WARRANTY_MIN_PRICE } from './config.js?v=b463840565';
import { policyHTML, wakeScenes, F } from './policy.js?v=b463840565';
import { instalmentBanksHTML } from './instalments.js?v=b463840565';
import { market } from './ui.js?v=b463840565';
import { isService, serviceHTML, mountService } from './services-premium.js?v=b463840565';

initPage();
const A = tr;
const wa = `https://wa.me/${BRAND.phone.replace(/\D/g, '')}`;
const mail = subject => `mailto:${BRAND.email}?subject=${encodeURIComponent(subject)}`;

// Services: page.html?id=services and its four pages (upgrade, maintenance, service-center, modding) keep their words
// here but are laid out by services-premium.js (owner, 2026-11-29: "make the Page Look Premium ... with More Anime").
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
  // Bank instalments (owner, 2026-11-30): the customer splits a credit-card payment with the bank that issued the card.
  // GILTRO is paid in full and takes no part in the plan; the banks are in instalments.js.
  instalments: () => ({
    eyebrow: A('Instalments', 'التقسيط'),
    title: A('Own it today. <em class="gold-ink">Pay monthly.</em>', 'امتلكه اليوم. <em class="gold-ink">وادفع شهرياً.</em>'),
    lead: A('Pay for your order by credit card, then split the payment into monthly instalments with the bank that issued your card. We are paid in full, so your order is built and delivered as usual.',
      'ادفع قيمة طلبك ببطاقتك الائتمانية، ثم قسّط المبلغ على أشهر مع البنك الذي أصدر بطاقتك. نستلم المبلغ كاملاً، فيُجهَّز طلبك ويُسلَّم كالمعتاد.'),
    art: ['refund', 'happy'],
    sections: [
      { id: 'banks', h: A('Banks with instalment plans', 'بنوك تقدّم التقسيط'), sub: A('These banks offer instalment plans on their credit cards. Each bank sets its own months, rate, fees and minimum amount, and they change from time to time, so check the current terms with yours.', 'تقدّم هذه البنوك خطط تقسيط على بطاقاتها الائتمانية. يحدد كل بنك عدد الأشهر والنسبة والرسوم والحد الأدنى، وقد تتغير من وقت لآخر، لذا تأكد من الشروط الحالية مع بنكك.'),
        html: instalmentBanksHTML(market().country) },
      { id: 'how', h: A('How it works', 'كيف يعمل'), journey: [
        { art: ['build', 'happy'], h: A('Order as usual', 'اطلب كالمعتاد'), p: A('Choose your PC, parts or gear and place your order. Most banks split purchases above a minimum, usually between AED 500 and AED 1,500.', 'اختر جهازك أو قطعك أو ملحقاتك وأكمل طلبك. تقسّط معظم البنوك المشتريات التي تتجاوز حداً أدنى، يتراوح عادةً بين 500 و1,500 درهم.') },
        { art: ['refund', 'idle'], h: A('Pay by credit card', 'ادفع ببطاقتك الائتمانية'), p: A('Pay with the secure card payment link we send you. Your bank charges the full amount first.', 'ادفع عبر رابط الدفع الآمن الذي نرسله لك. يخصم البنك المبلغ كاملاً أولاً.') },
        { art: ['chat', 'talk'], h: A('Ask your bank to split it', 'اطلب من بنكك تقسيطه'), p: A('In your bank’s app, by SMS or with a call, turn the payment into an instalment plan and choose the number of months.', 'من تطبيق البنك أو برسالة نصية أو باتصال، حوّل المبلغ إلى خطة تقسيط واختر عدد الأشهر.') },
        { art: ['clock', 'think'], h: A('Pay month by month', 'ادفع شهراً بشهر'), p: A('Your bank confirms the plan, often within a few working days, and the instalments appear on your card statements.', 'يؤكد البنك الخطة، غالباً خلال أيام عمل قليلة، وتظهر الأقساط في كشوف بطاقتك.') },
        { art: ['box', 'happy'], h: A('Delivered as usual', 'يُسلَّم كالمعتاد'), p: A('Nothing changes on our side: your order is built, tested and delivered on the normal schedule.', 'لا يتغير شيء من جهتنا: يُجهَّز طلبك ويُختبر ويُسلَّم في موعده المعتاد.') },
      ] },
      { id: 'answers', h: A('The short answers', 'إجابات سريعة'), cards: [
        { art: ['refund', 'idle'], h: A('Does GILTRO add anything?', 'هل تضيف GILTRO أي مبلغ؟'), p: A('No. You pay our normal price. Any interest or fee is your bank’s, and your bank shows it before you confirm the plan.', 'لا. تدفع سعرنا المعتاد. أي فائدة أو رسوم تخص بنكك، ويعرضها عليك قبل أن تؤكد الخطة.') },
        { art: ['shield', 'happy'], h: A('Which payments can be split?', 'ما المدفوعات التي يمكن تقسيطها؟'), p: A('Credit-card payments. Debit cards, bank transfers and crypto are paid in one go.', 'المدفوعات بالبطاقة الائتمانية. أما بطاقات الخصم والتحويل البنكي والعملات الرقمية فتُدفع دفعة واحدة.') },
        { art: ['swap', 'think'], h: A('What if I return something?', 'ماذا لو أرجعت منتجاً؟'), p: A('We refund the full amount to your card. Then ask your bank to close the plan; some banks charge a fee for settling early.', 'نعيد المبلغ كاملاً إلى بطاقتك، ثم اطلب من بنكك إغلاق الخطة؛ بعض البنوك تفرض رسوماً على السداد المبكر.') },
        { art: ['globe', 'wave'], h: A('Ordering from another country?', 'تطلب من بلد آخر؟'), p: A('Many banks around the world can split a card purchase. Ask yours whether it can split an online payment to a shop in the UAE.', 'كثير من البنوك حول العالم تقسّط مشتريات البطاقات. اسأل بنكك إن كان يقسّط دفعة إلكترونية لمتجر في الإمارات.') },
      ] },
      { id: 'terms', h: A('Good to know', 'معلومات مهمة'), list: [
        A('The instalment plan is an agreement between you and your bank. GILTRO is not a lender and does not arrange credit.', 'خطة التقسيط اتفاق بينك وبين بنكك. GILTRO ليست جهة إقراض ولا ترتّب تمويلاً.'),
        A('Your bank decides whether a purchase can be split, over how many months, and at what rate or fee.', 'يقرر بنكك إن كان يمكن تقسيط المبلغ، وعلى كم شهراً، وبأي نسبة أو رسوم.'),
        A('Interest-free plans are often limited to certain shops or dates. Your bank tells you before you confirm.', 'خطط التقسيط بدون فوائد تقتصر غالباً على متاجر أو فترات معينة، ويخبرك بنكك بذلك قبل أن تؤكد.'),
        A('Interest and fees add to what you pay: split only what you can comfortably repay.', 'الفوائد والرسوم تزيد ما تدفعه: قسّط فقط ما تستطيع سداده براحة.')] },
    ],
    cta: { h: A('Want to check before you order?', 'تريد التأكد قبل الطلب؟'), p: A('Tell us what you would like to buy and we send you the exact total, so you can ask your bank how it splits.', 'أخبرنا بما تريد شراءه ونرسل لك المبلغ الإجمالي الدقيق، لتسأل بنكك عن طريقة تقسيطه.'),
      links: [[wa, A('WhatsApp us', 'راسلنا على واتساب')], [mail('Instalments question'), A('Email us', 'راسلنا بالبريد')]] },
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

// ── Privacy Policy and Terms (owner, 2026-11-29: "write them"; checkout asks buyers to agree to the terms). Written for
// how giltro.com really works: checkout collects contact and delivery details only (no card numbers, no gateway: GILTRO
// sends a payment link), visit statistics are first-party with random codes and no cookies (track.js), the cart and
// checkout details stay in the browser, chat / contact / compliance forms reach the help desk, fonts, icons and maker
// videos load from other servers, and the database runs on the hosting provider's server in Türkiye with backups in the
// UAE. A DRAFT in plain words: have a lawyer review it before launch. The company line appears once the owner sets
// BRAND.legal / address / licence (back office settings → brand); until then nothing is shown in its place.
const UPDATED = A('Last updated 29 November 2026.', 'آخر تحديث: 29 نوفمبر 2026.');
const whoWeAre = () => [
  A('GILTRO designs, builds and sells PCs, workstations, servers, components and accessories from Dubai, United Arab Emirates.', 'تصمّم GILTRO وتجمّع وتبيع أجهزة الكمبيوتر ومحطات العمل والخوادم والقطع والملحقات من دبي، الإمارات العربية المتحدة.'),
  ...(BRAND.legal ? [F('The shop is run by {e}{a}{l}.', 'يدير المتجر {e}{a}{l}.', { e: BRAND.legal, a: BRAND.address ? A(`, ${BRAND.address}`, `، ${BRAND.address}`) : '',
    l: BRAND.licence ? A(`, trade licence ${BRAND.licence}`, `، رخصة تجارية رقم ${BRAND.licence}`) : '' })] : []),
  F('You can reach us at {m} or {p}.', 'يمكنك التواصل معنا عبر {m} أو {p}.', { m: BRAND.email, p: BRAND.phone }),
];
P.privacy = () => ({
  eyebrow: A('Privacy Policy', 'سياسة الخصوصية'),
  title: A('Your data, <em class="gold-ink">handled with care.</em>', 'بياناتك <em class="gold-ink">في أيدٍ أمينة.</em>'),
  lead: A('What GILTRO collects when you use giltro.com and its country sites, why, who sees it, how long we keep it and the choices you have.', 'ما تجمعه GILTRO عند استخدامك giltro.com ومواقعها في الدول، ولماذا، ومن يطّلع عليه، وكم نحتفظ به، والخيارات المتاحة لك.') + ' ' + UPDATED,
  art: ['shield', 'think'],
  sections: [
    { id: 'who', h: A('Who we are', 'من نحن'), paras: [...whoWeAre(), A('GILTRO is responsible for the personal data described in this policy.', 'GILTRO مسؤولة عن البيانات الشخصية الموضحة في هذه السياسة.')] },
    { id: 'collect', h: A('What we collect', 'ما نجمعه'), paras: [A('Only what we need to sell, deliver and support your order:', 'نجمع فقط ما نحتاجه لبيع طلبك وتوصيله ودعمه:')], items: [
      A('Order details: your name, company if any, email, phone, delivery address, city and country, any note you add, the products you choose and how you want to pay.', 'تفاصيل الطلب: اسمك، والشركة إن وجدت، وبريدك الإلكتروني، وهاتفك، وعنوان التوصيل والمدينة والدولة، وأي ملاحظة تضيفها، والمنتجات التي تختارها وطريقة الدفع التي تفضّلها.'),
      A('Messages: what you write to us through the contact form, the chat with Ra and our team, email or WhatsApp, and any rating you give our help.', 'الرسائل: ما تكتبه لنا عبر نموذج التواصل، أو المحادثة مع رع وفريقنا، أو البريد الإلكتروني، أو واتساب، وأي تقييم تعطيه لخدمتنا.'),
      A('Compliance forms: for graphics cards and servers, the company, end-use and end-user details you send us.', 'نماذج الامتثال: لبطاقات الرسوميات والخوادم، بيانات الشركة والاستخدام النهائي والمستخدم النهائي التي ترسلها إلينا.'),
      A('Visit statistics: pages and products viewed, searches, items added to the cart and the website that sent you here. They are linked to random codes, not to your name.', 'إحصاءات الزيارة: الصفحات والمنتجات التي شاهدتها، وعمليات البحث، وما أضفته إلى السلة، والموقع الذي أحالك إلينا. ترتبط برموز عشوائية لا باسمك.'),
      A('Security records: your IP address, the time and the page requested, used to stop attacks and abuse.', 'سجلات الأمان: عنوان IP الخاص بك، والوقت، والصفحة المطلوبة، وتُستخدم لصد الهجمات وإساءة الاستخدام.')],
      after: [A('We never ask for or store card numbers. Card, Apple Pay and Google Pay payments are made on our payment provider’s secure page, through a link we send you.', 'لا نطلب أرقام البطاقات ولا نحفظها أبداً. تتم مدفوعات البطاقات وApple Pay وGoogle Pay على الصفحة الآمنة لمزوّد الدفع، عبر رابط نرسله إليك.')] },
    { id: 'use', h: A('How we use it', 'كيف نستخدمها'), items: [
      A('To confirm, prepare, deliver and invoice your order, and to keep you updated about it.', 'لتأكيد طلبك وتجهيزه وتوصيله وإصدار فاتورته، ولإطلاعك على مستجداته.'),
      A('To answer your questions and handle returns, repairs and warranty claims.', 'للإجابة عن أسئلتك ومعالجة طلبات الإرجاع والإصلاح والضمان.'),
      A('To meet our legal duties, including tax records and export and sanctions checks.', 'للوفاء بالتزاماتنا القانونية، بما فيها السجلات الضريبية وفحوص التصدير والعقوبات.'),
      A('To keep the website secure and working, and to learn which pages and products are useful so we can improve them.', 'للحفاظ على أمان الموقع وعمله، ولمعرفة الصفحات والمنتجات المفيدة لتحسينها.'),
      A('To send you offers, only if you asked for them. You can stop them at any time.', 'لإرسال العروض إليك، فقط إذا طلبتها. ويمكنك إيقافها في أي وقت.')],
      after: [A('We use your data because we need it to fulfil our agreement with you, because the law requires it, or for our legitimate interest in running a secure shop. Where we rely on your consent, you can withdraw it at any time.', 'نستخدم بياناتك لأننا نحتاجها لتنفيذ اتفاقنا معك، أو لأن القانون يفرض ذلك، أو لمصلحتنا المشروعة في إدارة متجر آمن. وحيث نعتمد على موافقتك، يمكنك سحبها في أي وقت.')] },
    { id: 'device', h: A('Stored on your device', 'ما يُحفظ على جهازك'), paras: [A('The shop uses no advertising or tracking cookies. To work, it keeps a few small items in your browser’s storage:', 'لا يستخدم المتجر ملفات تعريف ارتباط إعلانية أو للتتبع. ولكي يعمل، يحفظ بعض العناصر الصغيرة في مساحة تخزين متصفحك:')], items: [
      A('your cart, language, country and currency;', 'سلتك ولغتك ودولتك وعملتك؛'),
      A('the delivery details you typed at checkout, so you do not have to type them again;', 'بيانات التوصيل التي أدخلتها عند الدفع، حتى لا تكتبها مرة أخرى؛'),
      A('links to your recent orders, so you can follow them;', 'روابط طلباتك الأخيرة، لتتابعها؛'),
      A('random visit codes for our statistics.', 'رموز زيارة عشوائية لإحصاءاتنا.')],
      after: [A('You can clear them at any time in your browser settings. If your browser sends “Do Not Track” or “Global Privacy Control”, we collect no visit statistics at all.', 'يمكنك حذفها في أي وقت من إعدادات متصفحك. وإذا كان متصفحك يرسل إشارة «عدم التتبع» أو «التحكم العالمي في الخصوصية»، فلا نجمع أي إحصاءات زيارة إطلاقاً.')] },
    { id: 'share', h: A('Who we share it with', 'مع من نشاركها'), paras: [A('We never sell your personal data. We share it only with those who help us serve you, and only what they need:', 'لا نبيع بياناتك الشخصية أبداً. نشاركها فقط مع من يساعدوننا في خدمتك، وبالقدر الذي يحتاجونه:')], items: [
      A('Delivery companies, to bring your order to you: your name, address and phone.', 'شركات الشحن، لإيصال طلبك: اسمك وعنوانك وهاتفك.'),
      A('Payment providers, including card, buy-now-pay-later and licensed crypto payment providers, to take your payment.', 'مزودو الدفع، ومنهم مزودو البطاقات والشراء الآن والدفع لاحقاً ومزودو الدفع بالعملات الرقمية المرخّصون، لتحصيل مدفوعاتك.'),
      A('Our hosting and email providers, who store and send our data for us.', 'مزودو الاستضافة والبريد الإلكتروني الذين يخزّنون بياناتنا ويرسلونها نيابةً عنا.'),
      A('Customs and other authorities, when the law requires it, for example for international shipments and export checks.', 'الجمارك والجهات الرسمية الأخرى عندما يفرض القانون ذلك، كما في الشحنات الدولية وفحوص التصدير.')],
      after: [A('Some parts of the website load from other companies’ servers, which then see your IP address: fonts from Google Fonts, icons from jsDelivr, and makers’ product videos from the makers’ media servers when you play them. Links to WhatsApp or to a maker’s website take you to their own services and privacy terms.', 'تُحمَّل بعض أجزاء الموقع من خوادم شركات أخرى، فترى عنوان IP الخاص بك: الخطوط من Google Fonts، والأيقونات من jsDelivr، ومقاطع الفيديو للمنتجات من خوادم الشركات المصنّعة عند تشغيلها. وروابط واتساب أو مواقع الشركات المصنّعة تنقلك إلى خدماتها وشروط خصوصيتها.')] },
    { id: 'where', h: A('Where your data is kept', 'أين تُحفظ بياناتك'), paras: [
      A('Our website and its database run on a server in Türkiye operated by our hosting provider. Backups are kept by GILTRO in the United Arab Emirates. When your data leaves your country, we protect it with the safeguards the law requires.', 'يعمل موقعنا وقاعدة بياناته على خادم في تركيا يديره مزوّد الاستضافة لدينا، وتحتفظ GILTRO بالنسخ الاحتياطية في الإمارات العربية المتحدة. وعندما تغادر بياناتك بلدك، نحميها بالضمانات التي يفرضها القانون.')] },
    { id: 'keep', h: A('How long we keep it', 'مدة الاحتفاظ بها'), items: [
      A('Orders and invoices: as long as tax and accounting law requires, generally at least five years.', 'الطلبات والفواتير: المدة التي تفرضها قوانين الضرائب والمحاسبة، وهي عادةً خمس سنوات على الأقل.'),
      A('Messages and warranty history: as long as we need them to support your order and its warranty.', 'الرسائل وسجل الضمان: طالما احتجنا إليها لدعم طلبك وضمانه.'),
      A('Visit statistics: kept only as anonymous counts.', 'إحصاءات الزيارة: تُحفظ كأعداد مجهولة الهوية فقط.'),
      A('Security records: a short time, longer only when needed to stop an attack.', 'سجلات الأمان: مدة قصيرة، ولا تطول إلا عند الحاجة لصد هجوم.')],
      after: [A('When we no longer need your data, we delete it or make it anonymous.', 'عندما لا نعود بحاجة إلى بياناتك، نحذفها أو نجعلها مجهولة الهوية.')] },
    { id: 'rights', h: A('Your rights', 'حقوقك'), paras: [A('You can ask us to:', 'يمكنك أن تطلب منا:')], items: [
      A('show you the personal data we hold about you and give you a copy;', 'إطلاعك على بياناتك الشخصية لدينا وتزويدك بنسخة منها؛'),
      A('correct anything that is wrong or incomplete;', 'تصحيح أي بيانات خاطئة أو ناقصة؛'),
      A('delete your data, unless the law requires us to keep it;', 'حذف بياناتك، ما لم يُلزمنا القانون بالاحتفاظ بها؛'),
      A('stop or limit some uses of your data, or object to them;', 'إيقاف بعض استخدامات بياناتك أو تقييدها أو الاعتراض عليها؛'),
      A('send your data to you or to another service;', 'نقل بياناتك إليك أو إلى خدمة أخرى؛'),
      A('withdraw a consent you gave.', 'سحب موافقة سبق أن منحتها.')],
      after: [F('Write to {m}. We answer within 30 days and may ask you to confirm who you are. If you are not happy with our answer, you can complain to the data protection authority in your country; in the UAE, that is the UAE Data Office.', 'راسلنا على {m}. نرد خلال 30 يوماً، وقد نطلب منك تأكيد هويتك. وإذا لم يرضك ردنا، يمكنك تقديم شكوى إلى جهة حماية البيانات في بلدك؛ وفي الإمارات هي مكتب الإمارات للبيانات.', { m: BRAND.email })] },
    { id: 'security', h: A('How we protect it', 'كيف نحميها'), paras: [
      A('Your connection to giltro.com is encrypted (HTTPS). Our back office is protected by passwords and two-step sign-in, only team members who need your data can see it, and every change there is logged.', 'اتصالك بموقع giltro.com مشفّر (HTTPS). ونظامنا الداخلي محمي بكلمات مرور وبالتحقق بخطوتين، ولا يطّلع على بياناتك إلا من يحتاجها من فريقنا، وكل تغيير فيه مسجَّل.'),
      A('No system is perfectly secure. If we ever learn of a breach that puts you at risk, we will tell you and the authorities as the law requires.', 'لا يوجد نظام آمن تماماً. وإذا علمنا يوماً باختراق يعرّضك للخطر، فسنبلغك ونبلغ الجهات المختصة وفق ما يفرضه القانون.')] },
    { id: 'children', h: A('Children', 'الأطفال'), paras: [A('Our shop is meant for adults. If you are under 18, please ask a parent or guardian to order for you. We do not knowingly collect data from children.', 'متجرنا موجَّه للبالغين. إذا كان عمرك أقل من 18 عاماً، فاطلب من أحد والديك أو وليّ أمرك الطلب نيابةً عنك. ولا نجمع عن قصد بيانات من الأطفال.')] },
    { id: 'changes', h: A('Changes to this policy', 'التغييرات على هذه السياسة'), paras: [A('When we change this policy we update the date at the top. If a change matters to you, we tell you on the website or by email before it applies.', 'عند تغيير هذه السياسة نحدّث التاريخ في أعلاها. وإذا كان التغيير يهمّك، نبلغك به على الموقع أو بالبريد الإلكتروني قبل تطبيقه.')],
      links: [['page.html?id=terms', A('Terms of sale and use', 'شروط البيع والاستخدام')]] },
    { id: 'contact', h: A('Contact', 'تواصل معنا'), contact: true },
  ],
  cta: { h: A('A question about your data?', 'لديك سؤال عن بياناتك؟'), p: A('Write to us and a person will answer, usually within one working day.', 'راسلنا وسيرد عليك شخص حقيقي، عادةً خلال يوم عمل واحد.'),
    links: [[mail('Privacy request'), A('Email us', 'راسلنا بالبريد')], [wa, A('WhatsApp us', 'راسلنا على واتساب')]] },
});
P.terms = () => ({
  eyebrow: A('Terms of sale and use', 'شروط البيع والاستخدام'),
  title: A('Clear terms, <em class="gold-ink">fair to you.</em>', 'شروط واضحة <em class="gold-ink">ومنصفة لك.</em>'),
  lead: A('These terms apply when you use giltro.com and its country sites and when you buy from GILTRO. By placing an order you accept them. They do not take away any right the consumer law of your country gives you.', 'تسري هذه الشروط عند استخدامك giltro.com ومواقعها في الدول وعند الشراء من GILTRO. وبتقديم طلبك فإنك تقبلها. ولا تنتقص من أي حق يمنحك إياه قانون حماية المستهلك في بلدك.') + ' ' + UPDATED,
  art: ['box', 'happy'],
  sections: [
    { id: 'about', h: A('About us', 'من نحن'), paras: whoWeAre() },
    { id: 'orders', h: A('Placing an order', 'تقديم الطلب'), items: [
      A('When you place an order, you offer to buy. We check availability and your details, then confirm by email or message and send you a payment link or our bank details.', 'عند تقديم طلبك فإنك تعرض الشراء. نتحقق من التوفر ومن بياناتك، ثم نؤكد بالبريد الإلكتروني أو برسالة ونرسل إليك رابط الدفع أو بياناتنا المصرفية.'),
      A('The sale is agreed when we confirm your order and receive your payment. Until then we may decline an order, for example if a product is unavailable, a price is clearly wrong or delivery to your address is restricted.', 'يتم البيع عندما نؤكد طلبك ونستلم مدفوعاتك. وحتى ذلك الحين يحق لنا رفض الطلب، مثلاً إذا كان المنتج غير متوفر، أو كان السعر خاطئاً بشكل واضح، أو كان التوصيل إلى عنوانك مقيّداً.'),
      A('If we cannot accept an order you have already paid for, we refund you in full.', 'وإذا تعذّر علينا قبول طلب دفعتَ ثمنه، نعيد إليك المبلغ كاملاً.'),
      A('Please check your details carefully. We are not responsible for delays caused by a wrong address or contact details.', 'يرجى التحقق من بياناتك بعناية، فلسنا مسؤولين عن التأخير الناتج عن عنوان أو بيانات تواصل خاطئة.')] },
    { id: 'prices', h: A('Prices and payment', 'الأسعار والدفع'), items: [
      A('Our prices are set in UAE dirhams (AED). Where your country’s VAT or sales tax applies and the price says “incl. VAT”, it is included.', 'تُحدَّد أسعارنا بالدرهم الإماراتي. وحيث تنطبق ضريبة القيمة المضافة أو ضريبة المبيعات في بلدك ويُذكر «شامل الضريبة»، فهي مشمولة في السعر.'),
      A('Prices in other currencies are converted from AED at our daily rate, for your convenience. The amount and currency you pay are confirmed in your payment link.', 'الأسعار بالعملات الأخرى محوَّلة من الدرهم بسعر الصرف اليومي لدينا لتسهيل الأمر عليك، ويُؤكَّد المبلغ والعملة اللذان تدفع بهما في رابط الدفع.'),
      A('Delivery costs are shown at checkout before you order.', 'تظهر تكاليف التوصيل عند الدفع قبل تقديم الطلب.'),
      A('We accept cards, Apple Pay and Google Pay through a secure payment link, bank transfer, and crypto through a licensed crypto payment provider. You can also pay by credit card and split the payment into instalments with your bank; that plan is between you and your bank, on its terms.', 'نقبل البطاقات وApple Pay وGoogle Pay عبر رابط دفع آمن، والتحويل المصرفي، والعملات الرقمية عبر مزوّد دفع مرخّص. ويمكنك أيضاً الدفع ببطاقتك الائتمانية ثم تقسيط المبلغ مع بنكك؛ وتكون خطة التقسيط اتفاقاً بينك وبين بنكك وفق شروطه.'),
      A('If a price is shown wrongly because of an obvious error, we tell you, and you can confirm the order at the correct price or cancel it for a full refund.', 'إذا ظهر سعر خاطئ بسبب خطأ واضح، نبلغك بذلك، ولك أن تؤكد الطلب بالسعر الصحيح أو تلغيه وتسترد المبلغ كاملاً.')] },
    { id: 'builds', h: A('Custom-built PCs', 'الأجهزة المجمّعة حسب الطلب'), items: [
      A('Our technicians assemble, cable-manage and stress-test every GILTRO PC after you pay, usually within 3 to 7 working days.', 'يجمّع فنيّونا كل جهاز GILTRO وينظّمون كابلاته ويختبرونه تحت الضغط بعد الدفع، عادةً خلال 3 إلى 7 أيام عمل.'),
      A('If a part you chose becomes unavailable, we contact you before making any change and offer an equal or better part or a refund.', 'إذا أصبحت قطعة اخترتها غير متوفرة، نتواصل معك قبل أي تغيير ونعرض عليك قطعة مماثلة أو أفضل أو استرداد المبلغ.'),
      A('Photos, films and 3D views show the design. Colours, lighting and small details can differ with the parts in your build.', 'تعرض الصور والأفلام والمشاهد ثلاثية الأبعاد التصميم، وقد تختلف الألوان والإضاءة والتفاصيل الصغيرة حسب قطع جهازك.')] },
    { id: 'delivery', h: A('Delivery', 'التوصيل'), items: [
      A('We deliver worldwide, except to countries under sanctions. Delivery times are estimates and start when your order is ready to ship.', 'نوصل إلى أنحاء العالم كافة، باستثناء الدول الخاضعة للعقوبات. ومواعيد التوصيل تقديرية وتبدأ عندما يصبح طلبك جاهزاً للشحن.'),
      A('Ownership and risk pass to you when the order is delivered to you or to the person you ask to receive it.', 'تنتقل الملكية والمسؤولية إليك عند تسليم الطلب إليك أو إلى من تكلّفه باستلامه.'),
      A('Outside the UAE, import duties, taxes and customs fees may be due on arrival and are paid by the receiver, unless checkout says otherwise.', 'خارج الإمارات قد تُستحق رسوم الاستيراد والضرائب والرسوم الجمركية عند الوصول ويدفعها المستلم، ما لم يُذكر خلاف ذلك عند الدفع.'),
      A('Check your delivery when it arrives and tell us within 48 hours if anything is damaged or missing.', 'افحص شحنتك عند وصولها، وأبلغنا خلال 48 ساعة إذا كان فيها تلف أو نقص.')],
      links: [['shipping.html', A('Payment and delivery details', 'تفاصيل الدفع والتوصيل')]] },
    { id: 'returns', h: A('Returns, warranty and repairs', 'الإرجاع والضمان والإصلاح'), paras: [
      A('You can return unopened items within 14 days of delivery. PCs built to your configuration and personalised items cannot be returned for a change of mind, but our warranty fully covers them.', 'يمكنك إرجاع المنتجات غير المفتوحة خلال 14 يوماً من التسليم. أما الأجهزة المجمّعة حسب مواصفاتك والمنتجات المخصّصة فلا تُرجع لمجرد تغيير الرأي، لكن ضماننا يغطيها بالكامل.'),
      F('Every product comes with a {y}-year GILTRO warranty, which you can extend to 3 years.', 'يأتي كل منتج بضمان GILTRO لمدة {y} سنة، ويمكنك تمديده حتى 3 سنوات.', { y: WARRANTY_YEARS })],
      links: [['page.html?id=returns', A('Returns and exchanges', 'الإرجاع والاستبدال')], ['page.html?id=warranty', A('Warranty and repairs', 'الضمان والإصلاح')]] },
    { id: 'export', h: A('Export and sanctions', 'التصدير والعقوبات'), paras: [
      A('Graphics cards, servers and some other products are subject to export-control and sanctions laws. We may ask for your company, end-use and end-user details on our compliance forms, and we may refuse or cancel an order if we cannot confirm that it is lawful.', 'تخضع بطاقات الرسوميات والخوادم وبعض المنتجات الأخرى لقوانين مراقبة الصادرات والعقوبات. وقد نطلب بيانات شركتك والاستخدام النهائي والمستخدم النهائي عبر نماذج الامتثال، ويحق لنا رفض الطلب أو إلغاؤه إذا تعذّر التأكد من مشروعيته.'),
      A('You agree not to resell, export or use our products in breach of these laws.', 'وتتعهد بعدم إعادة بيع منتجاتنا أو تصديرها أو استخدامها بما يخالف هذه القوانين.')],
      links: [['compliance.html', A('Compliance forms', 'نماذج الامتثال')]] },
    { id: 'use', h: A('Using our website', 'استخدام موقعنا'), items: [
      A('You may use giltro.com to shop and to learn about our products for your own use.', 'يمكنك استخدام giltro.com للتسوق والتعرّف على منتجاتنا لاستخدامك الخاص.'),
      A('Do not try to break into, overload, copy in bulk (scrape) or disrupt the website, and do not use it for anything unlawful.', 'لا تحاول اختراق الموقع أو إثقاله أو نسخ محتواه بشكل آلي أو تعطيله، ولا تستخدمه لأي غرض غير مشروع.'),
      A('Our texts, designs, the GILTRO name and logo, our mascot Ra, our photos, 3D renders and films belong to GILTRO. Makers’ names, logos and product photos belong to their owners and are used to show their products.', 'النصوص والتصاميم واسم GILTRO وشعارها وتميمتنا رع وصورنا ومشاهدنا ثلاثية الأبعاد وأفلامنا ملك لـ GILTRO. أما أسماء الشركات المصنّعة وشعاراتها وصور منتجاتها فملك لأصحابها وتُستخدم لعرض منتجاتهم.'),
      A('Specifications come from the makers and can change. If a detail matters to your purchase, ask us before you order.', 'المواصفات مصدرها الشركات المصنّعة وقد تتغير. وإذا كان أحد التفاصيل مهماً لقرار الشراء، فاسألنا قبل الطلب.'),
      A('Ra, our assistant, gives general guidance and can make mistakes. For decisions that matter, confirm with our team.', 'يقدّم رع، مساعدنا، إرشادات عامة وقد يخطئ. وللقرارات المهمة، تأكد مع فريقنا.')] },
    { id: 'liability', h: A('Our responsibility', 'مسؤوليتنا'), paras: [
      A('We are responsible for losses you suffer that are a foreseeable result of us breaking these terms or not taking reasonable care. We are not responsible for losses that could not be foreseen, for business losses when you buy as a consumer, or for lost data: please back up your files before any repair or upgrade.', 'نتحمّل مسؤولية الخسائر التي تلحق بك وتكون نتيجة متوقعة لإخلالنا بهذه الشروط أو لتقصيرنا في بذل العناية المعقولة. ولا نتحمّل مسؤولية الخسائر غير المتوقعة، أو الخسائر التجارية إذا اشتريت بصفتك مستهلكاً، أو فقدان البيانات؛ لذا احتفظ بنسخة احتياطية من ملفاتك قبل أي إصلاح أو ترقية.'),
      A('Nothing in these terms limits our responsibility where the law does not allow it, including for death or personal injury caused by our negligence, or for fraud.', 'ولا يحدّ أي شيء في هذه الشروط من مسؤوليتنا حيث لا يسمح القانون بذلك، بما في ذلك الوفاة أو الإصابة الشخصية الناتجة عن إهمالنا، أو الاحتيال.')] },
    { id: 'law', h: A('Law and disputes', 'القانون وتسوية النزاعات'), paras: [
      A('These terms are governed by the laws of the United Arab Emirates as applied in the Emirate of Dubai. If there is a problem, contact us first and we will do our best to solve it. If we cannot, the courts of Dubai will decide, unless the law of your country gives you the right to go to your local courts.', 'تخضع هذه الشروط لقوانين دولة الإمارات العربية المتحدة كما تُطبَّق في إمارة دبي. وإذا واجهتك مشكلة، تواصل معنا أولاً وسنبذل قصارى جهدنا لحلّها. وإن تعذّر ذلك، تختص محاكم دبي بالفصل فيها، ما لم يمنحك قانون بلدك حق اللجوء إلى محاكمه.')] },
    { id: 'changes', h: A('Changes to these terms', 'التغييرات على هذه الشروط'), paras: [
      A('We may update these terms. The version on the website when you place an order applies to that order.', 'قد نحدّث هذه الشروط، وتسري على كل طلب النسخة المنشورة على الموقع وقت تقديمه.')],
      links: [['page.html?id=privacy', A('How we handle your data', 'كيف نتعامل مع بياناتك')]] },
    { id: 'contact', h: A('Contact', 'تواصل معنا'), contact: true },
  ],
});

const id = new URLSearchParams(location.search).get('id');
const page = P[id]?.();
const root = $('[data-page]');
if (!page) {
  root.innerHTML = `<header class="page-hero"><p class="eyebrow">${t('nf.eyebrow', 'Error 404')}</p><h1 class="h-1 ink">${t('nf.title', 'This page took a wrong turn.')}</h1>
    <p class="lead">${t('nf.text', 'The link may be old, or the page has moved. Everything we build is one click away from here.')}</p><p><a class="btn btn-gold" href="index.html">${t('nf.home', 'Back to the home page')}</a></p></header>`;
} else {
  document.title = `${page.eyebrow} — ${BRAND.name}`;
  const city = F('{city}, United Arab Emirates', 'دبي، الإمارات العربية المتحدة', { city: BRAND.city });
  if (isService(id)) {
    root.innerHTML = serviceHTML(id, page, { wa, mail: mail('Service booking'), phone: BRAND.phone, email: BRAND.email, city });
    hydrateMedia(root); mountService(root);
  } else {
    page.cta ||= { h: A('Questions? Talk to a person.', 'لديك سؤال؟ تحدّث مع شخص حقيقي.'), p: A('Our team answers on WhatsApp, phone and email, seven days a week.', 'يجيب فريقنا عبر واتساب والهاتف والبريد الإلكتروني طوال أيام الأسبوع.'),
      links: [[`mailto:${BRAND.email}`, A('Contact us', 'تواصل معنا')], [wa, A('WhatsApp us', 'راسلنا على واتساب')]] };
    const contact = `<div class="pg-contact"><a href="tel:${esc(BRAND.phone.replace(/\s/g, ''))}"><small>${A('Phone & WhatsApp', 'الهاتف وواتساب')}</small><b dir="ltr">${esc(BRAND.phone)}</b></a>
      <a href="mailto:${esc(BRAND.email)}"><small>${A('Email', 'البريد الإلكتروني')}</small><b>${esc(BRAND.email)}</b></a><div><small>${A('Atelier', 'المشغل')}</small><b>${esc(city)}</b></div></div>`;
    root.innerHTML = policyHTML(page, { contact });
    wakeScenes(root); hydrateMedia(root);
  }
  if (location.hash) requestAnimationFrame(() => document.getElementById(location.hash.slice(1))?.scrollIntoView({ block: 'start' }));
}
