// Plain copy for the SEO and GEO fixture site (a made-up studio, UAE
// only). Each answer block is 40 to 60 words, in English and Arabic.
export const EN_BLUF = (t) => `${t} is a service of Example Studio, `
  + 'a marketing company in Dubai that serves businesses across the UAE. '
  + 'The team plans the work, makes each piece, and shows it to the '
  + 'client for approval before anything is published. Scope and the '
  + 'pricing model are written down first, and results are reported '
  + 'every week.';

export const AR_BLUF = (t) => `${t} خدمة من استوديو المثال، وهي شركة `
  + 'تسويق في دبي تخدم الشركات في جميع أنحاء الإمارات. يخطط الفريق '
  + 'للعمل ويصنع كل قطعة ثم يعرضها على العميل للموافقة قبل نشر أي '
  + 'شيء. يُكتب النطاق ونموذج التسعير أولاً، وتُرفع النتائج كل أسبوع '
  + 'بكلمات بسيطة وواضحة.';

export const PAGES = [
  { key: 'home', slug: '',
    en: ['Example Studio: marketing for UAE brands',
      'Marketing for UAE brands'],
    ar: ['استوديو المثال: تسويق لعلامات الإمارات', 'تسويق لعلامات الإمارات'],
    h2: [['How does Example Studio work?', 'كيف يعمل استوديو المثال؟',
      'The method', 'المنهج']] },
  { key: 'about', slug: 'about/',
    en: ['About Example Studio in Dubai', 'About Example Studio'],
    ar: ['عن استوديو المثال في دبي', 'عن استوديو المثال'],
    h2: [['Who runs Example Studio?', 'من يدير استوديو المثال؟',
      'The team', 'الفريق']] },
  { key: 'services', slug: 'services/',
    en: ['Marketing services in the UAE', 'Marketing services'],
    ar: ['خدمات التسويق في الإمارات', 'خدمات التسويق'],
    h2: [['Which services are offered?', 'ما الخدمات المتاحة؟',
      'The service list', 'قائمة الخدمات']] },
  { key: 'seo', slug: 'services/seo-geo/',
    en: ['SEO and GEO service for UAE firms', 'SEO and GEO service'],
    ar: ['خدمة تحسين البحث للشركات في الإمارات', 'خدمة تحسين البحث'],
    h2: [['How is SEO and GEO priced?', 'كيف تُسعَّر خدمة البحث؟',
      'The pricing model', 'نموذج التسعير'],
      ['Frequently asked questions', 'الأسئلة الشائعة',
        'The answers below', 'الإجابات التالية']] },
  { key: 'guide', slug: 'guides/uae-seo-guide/', article: true,
    en: ['A guide to SEO in the UAE', 'A guide to SEO in the UAE'],
    ar: ['دليل تحسين البحث في الإمارات', 'دليل تحسين البحث في الإمارات'],
    h2: [['Key takeaways', 'أبرز النقاط', 'The key points',
      'النقاط المهمة'],
      ['What should a UAE site do first?',
      'ماذا يفعل موقع إماراتي أولاً؟', 'The first step',
      'الخطوة الأولى']] },
];

export const FAQ = {
  en: [['What does the service cost?',
    'The pricing model is a monthly retainer set after the scope is '
    + 'agreed in writing.'],
  ['Who approves the work?',
    'The client approves every piece in the app before it is used.']],
  ar: [['كم تبلغ تكلفة الخدمة؟',
    'نموذج التسعير اشتراك شهري يُحدَّد بعد الاتفاق على النطاق كتابةً.'],
  ['من يوافق على العمل؟',
    'يوافق العميل على كل قطعة في التطبيق قبل استخدامها.']],
};
