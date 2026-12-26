// The made client's own words for the build stand-ins, in the shape a
// client's site source has. A made-up business: nothing here is filed by
// anyone and no line is a claim about a real product.
const made = {
  en: 'Nakhla is made by Nakhla Software, Sharjah, United Arab Emirates.',
  ar: 'نخلة من صنع نخلة للبرمجيات، الشارقة، الإمارات العربية المتحدة.' };

export const SOURCE = {
  en: { sectors: { stock: { name: 'Stock' }, bookings: { name: 'Bookings' } },
    footer: { made: made.en, licence: 'Made-up Licence No. 0000000',
      copyright: '© 2026 Nakhla Software' } },
  ar: {
    sectors: {
      stock: { name: 'المخزون', action: 'طلب عرض توضيحي',
        line: 'أرصدة الأصناف، وتنبيهات النقص، وطلبات الشراء من عدة '
          + 'موردين، والفواتير، والجرد، في نظام واحد لمحلات الإمارات' },
      bookings: { name: 'المواعيد', action: 'ابدأ',
        line: 'مواعيد العيادة في تقويم واحد: الحجز والتذكير والتغيير، '
          + 'ويرى كل موظف يومه في شاشة واحدة' } },
    footer: { made: made.ar, licence: 'رخصة متخيلة رقم 0000000',
      copyright: '© 2026 Nakhla Software',
      tagline: 'عائلة من الأنظمة، نظام لكل قطاع في الإمارات.',
      product: 'المنتجات', company: 'الشركة', about: 'عن الشركة',
      contact: 'التواصل' },
  },
};

/** Sentences on approval, for blocks that need more than one line. */
export const TERMS_AR = 'يشمل طلبكم جولتين من التعديلات على الموقع. '
  + 'إذا مرت سبعة أيام بعد الجولة الأخيرة دون موافقة، فلا نعد الموقع '
  + 'موافقا عليه. نكتب إليكم ونسأل ما الذي لا يناسبكم بالتحديد. يقرأ '
  + 'عضو أقدم من فريقنا جوابكم قبل أي خطوة.';

/** Plain made-up legal pages: a test client, no claim of compliance. */
export const LEGAL_TEXT = {
  Privacy: {
    en: '# Privacy\n\nNakhla Software is a made-up business in Sharjah, '
      + 'used for tests.\n\n## What we keep\n\nThe name, the email address '
      + 'and the message you send, to answer you. Ask us and we delete them.',
    ar: '# الخصوصية\n\nنخلة للبرمجيات نشاط متخيل في الشارقة للاختبار.\n\n'
      + '## ما نحفظه\n\nالاسم والبريد والرسالة التي ترسلونها لنرد عليكم. '
      + 'اطلبوا منا حذفها فنحذفها.' },
  Terms: {
    en: '# Terms of use\n\nThese pages describe a made-up business used for '
      + 'tests.\n\n## Using the pages\n\nRead them as they are. Nothing on '
      + 'them is an offer, and no order is made by reading them.',
    ar: '# شروط الاستخدام\n\nتصف هذه الصفحات نشاطا متخيلا للاختبار.\n\n'
      + '## استخدام الصفحات\n\nاقرؤوها كما هي. ليس فيها عرض، ولا ينشأ طلب '
      + 'بقراءتها.' },
};
