// The usage guide in the logo zip (LEDGER 4rx, 4rs): print
// specifications, installing the e-mail signature in Gmail, Outlook and
// Apple Mail, and notes on ordering stamps, in English (guide/) and
// formal Arabic (guide/ar/). It reuses the website guide's page
// renderer. It claims nothing about compliance or acceptance by any
// authority: the client checks wording and licence rules with the
// printer, the stamp maker and the authority that issued the licence.
import './logo-tsx.mjs';
const H = await import(new URL(
  '../../packages/marketing/src/marketing/services/zip-guide-html.ts',
  import.meta.url).href);

export const CARD_MM = [85, 55];
export const BLEED_MM = 3;
export const GUIDE_PATHS = ['guide/index.html', 'guide/ar/index.html'];

const T = {
  en: {
    title: (n) => `Your ${n} logo and business kit: how to use it`,
    intro: 'Everything in this zip is yours to use. Here is how to print '
      + 'the cards, set up your e-mail signature and order your stamp.',
    nav: 'Arabic', home: 'English',
    made: 'Made for you by MubinFlow - Marketing.',
    inside: ['logo/: your logo as svg, pdf and png, in English, Arabic, '
      + 'bilingual and stacked versions, in colour, one colour, reversed '
      + 'and black',
      'print/: business cards and letterheads as print-ready PDFs, with '
      + 'bleed and crop marks', 'signature/: your e-mail signature',
      'stamp/: your company stamp as vector files, round and rectangular, '
      + 'in blue and in black', 'card/ and vcard/: your digital card',
      'data-sheet.json: the details we used, as you confirmed them'],
    print: ['Business card size: 85 x 55 mm, with 3 mm bleed on every side '
      + '(the PDFs carry crop marks).', 'Send the print/ PDFs to your '
      + 'printer as they are. Ask for 350 gsm uncoated or silk board for '
      + 'cards unless you prefer another stock.',
      'Colours are set for screen (RGB). Ask your printer to proof the '
      + 'brand colours on the stock you choose before the full run.',
      'Keep the logo clear of the trim edge and do not stretch it. The '
      + 'smallest size it reads at is stated in the kit.'],
    sig: ['Open signature/email-signature-1.html in a browser, select all '
      + 'and copy.', 'Gmail: Settings, See all settings, General, '
      + 'Signature. Create a new signature and paste.',
    'Outlook: Settings, Mail, Compose and reply, Email signature. Paste, '
      + 'then save.', 'Apple Mail: Settings, Signatures. Add a signature, '
      + 'paste it into the right-hand box and untick "Always match my '
      + 'default message font".', 'Send yourself a test and open it on a '
      + 'phone, in light and dark mode.'],
    stamp: ['Give your stamp maker the SVG files in stamp/. They are '
      + 'outlined vectors: no font is needed.', 'Choose round or '
      + 'rectangular, and blue or black ink. Rubber and self-inking '
      + 'stamps both work from the same file.', 'Ask the stamp maker for '
      + 'the impression size they advise; the artwork scales without loss.',
    'Some makers ask to see your trade licence. Check wording and any '
      + 'rules about stamps with the stamp maker and with the authority '
      + 'that issued your licence: we lay out what you gave us and do not '
      + 'confirm what a stamp may say.'],
    dos: ['Use the logo files exactly as supplied.', 'Keep clear space '
      + 'around the logo of at least a quarter of the mark\'s width.',
    'Use the reversed version on dark grounds.', 'Use the one-colour or '
      + 'black version when only one ink is available.', 'Keep the Arabic '
      + 'and English lockups at equal visual weight.'],
    donts: ['Do not stretch, squeeze, rotate or recolour the logo.',
      'Do not add shadows, glows, outlines or other effects.',
      'Do not place it over a busy photograph without the white version.',
      'Do not rebuild the logo or the name in another typeface.',
      'Do not use it smaller than the minimum size stated in the kit.'],
    h: ['What is inside', 'Printing your cards', 'Your e-mail signature',
      'Ordering your stamp', 'Do', 'Don\'t'],
  },
  ar: {
    title: (n) => `شعار ${n} وحقيبة الأعمال: كيف تستخدمها`,
    intro: 'كل ما في هذا الملف المضغوط لك. إليك طريقة طباعة البطاقات '
      + 'وإعداد توقيع البريد الإلكتروني وطلب الختم.',
    nav: 'English', home: 'العربية',
    made: 'أُعدّ لك عبر MubinFlow - Marketing.',
    inside: ['logo/: شعارك بصيغ svg وpdf وpng بنسخ إنجليزية وعربية وثنائية '
      + 'اللغة ومتراصة، بالألوان وبلون واحد ومعكوساً وبالأسود',
    'print/: بطاقات العمل والأوراق الرسمية بملفات PDF جاهزة للطباعة، '
      + 'مع حدود القص وعلامات القص',
    'signature/: توقيع بريدك الإلكتروني', 'stamp/: ختم الشركة بملفات '
      + 'متجهة، دائري ومستطيل، بالأزرق وبالأسود',
    'card/ و vcard/: بطاقتك الرقمية',
    'data-sheet.json: البيانات التي استخدمناها كما أكدتها'],
    print: ['مقاس بطاقة العمل: 85 × 55 مم، مع هامش قص 3 مم من كل جانب '
      + '(ملفات PDF تحمل علامات القص).', 'أرسل ملفات print/ إلى المطبعة '
      + 'كما هي. اطلب ورقاً بوزن 350 غراماً غير مصقول أو نصف لامع ما لم '
      + 'تفضّل غيره.', 'الألوان مضبوطة للشاشة (RGB). اطلب من المطبعة '
      + 'تجربة طباعة لألوان علامتك على الورق الذي تختاره قبل الطباعة '
      + 'الكاملة.', 'أبقِ الشعار بعيداً عن حافة القص ولا تمدّده. أصغر '
      + 'حجم يظهر به مذكور في الحقيبة.'],
    sig: ['افتح signature/email-signature-1.html في المتصفح، حدّد الكل '
      + 'ثم انسخ.', 'Gmail: الإعدادات، عرض كل الإعدادات، عام، التوقيع. '
      + 'أنشئ توقيعاً جديداً والصق.', 'Outlook: الإعدادات، البريد، '
      + 'إنشاء الرسائل والرد عليها، توقيع البريد. الصق ثم احفظ.',
    'Apple Mail: الإعدادات، التوقيعات. أضف توقيعاً والصقه في المربع '
      + 'الأيمن وألغِ تحديد "مطابقة خط الرسالة الافتراضي دائماً".',
    'أرسل لنفسك رسالة تجريبية وافتحها على الهاتف في الوضعين الفاتح '
      + 'والداكن.'],
    stamp: ['سلّم صانع الأختام ملفات SVG في stamp/. هي رسومات متجهة '
      + 'محوّلة إلى خطوط خارجية، فلا حاجة إلى أي خط.', 'اختر دائرياً أو '
      + 'مستطيلاً، وحبراً أزرق أو أسود. يصلح الملف للختم المطاطي وللختم '
      + 'ذاتي الحبر.', 'اسأل صانع الأختام عن المقاس الذي ينصح به؛ يتغير '
      + 'حجم الرسم دون فقدان الجودة.', 'قد يطلب بعض الصانعين الاطلاع على '
      + 'رخصتك التجارية. راجع صياغة الختم وأي قواعد تخصه مع صانع الأختام '
      + 'ومع الجهة التي أصدرت رخصتك: نحن نرتّب ما قدّمته لنا ولا نؤكد '
      + 'ما يجوز أن يحمله الختم.'],
    dos: ['استخدم ملفات الشعار كما سُلّمت دون تعديل.', 'اترك حول الشعار '
      + 'مساحة فارغة لا تقل عن ربع عرض العلامة.', 'استخدم النسخة '
      + 'المعكوسة على الخلفيات الداكنة.', 'استخدم نسخة اللون الواحد أو '
      + 'الأسود حين يتوفر حبر واحد فقط.', 'أبقِ النسختين العربية '
      + 'والإنجليزية متكافئتين في الحضور البصري.'],
    donts: ['لا تمدّد الشعار ولا تضغطه ولا تُدِره ولا تغيّر ألوانه.',
      'لا تضف إليه ظلالاً أو توهجاً أو حدوداً أو أي مؤثرات.',
      'لا تضعه فوق صورة مزدحمة دون النسخة البيضاء.',
      'لا تُعد رسم الشعار أو الاسم بخط آخر.',
      'لا تستخدمه بحجم أصغر من الحد الأدنى المذكور في الحقيبة.'],
    h: ['ما في الملف', 'طباعة البطاقات', 'توقيع بريدك الإلكتروني',
      'طلب الختم', 'افعل', 'لا تفعل'],
  },
};

/** One page of the guide, in one language. */
export function guidePage(lang, name) {
  const t = T[lang];
  const lists = [t.inside, t.print, t.sig, t.stamp, t.dos, t.donts];
  const sections = lists.map((items, i) => ({
    heading: t.h[i], items: items.map(H.esc), ordered: i === 2 }));
  return H.renderPage({ lang, dir: lang === 'ar' ? 'rtl' : 'ltr',
    title: t.title(name), intro: t.intro, sections,
    after: [`<p>${t.made}</p>`],
    nav: [{ href: lang === 'en' ? 'ar/index.html' : '../index.html',
      text: t.nav, lang: lang === 'en' ? 'ar' : 'en' }] });
}

export const guideFiles = (name) => ['en', 'ar'].map((l) => ({
  path: l === 'en' ? 'guide/index.html' : 'guide/ar/index.html',
  bytes: Buffer.from(guidePage(l, name)) }));

/** README.txt of the logo zip, in both languages. */
export function readme(name, paths) {
  return [`${name}: your logo and business kit`, '',
    'Open guide/index.html first: it explains printing, your e-mail',
    'signature and your stamp. The Arabic guide is guide/ar/index.html.',
    '', `${name}: شعارك وحقيبة أعمالك`,
    'افتح guide/index.html أولاً: يشرح الطباعة وتوقيع البريد والختم.',
    'الدليل العربي في guide/ar/index.html.', '',
    'Made for you by MubinFlow - Marketing.',
    'أُعدّ لك عبر MubinFlow - Marketing.', '', 'Files:',
    ...paths.map((p) => `  ${p}`), ''].join('\n');
}
