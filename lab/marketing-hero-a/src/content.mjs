// All page copy, both languages. Arabic: MSA, Western digits.
export const SIGNUP_URL = process.env.VITE_SIGNUP_URL || '/signup';

export const copy = {
  en: {
    lang: 'en', dir: 'ltr', other: 'ar', otherLabel: 'العربية',
    title: 'MubinFlow Marketing | The agents do the work',
    desc: '31 specialist AI agents plan, make and run your marketing '
      + 'in the UAE. You press approve.',
    skip: 'Skip to content',
    eyebrow: 'AI marketing agency for UAE businesses',
    h1a: 'The agents do the work.',
    h1b: 'You press approve.',
    tagline: '31 specialists. Your final say.',
    lead: 'Social content, SEO and GEO, paid ads, '
      + 'logos and websites: planned, made and run by AI specialists. '
      + 'Nothing goes out until you approve it.',
    start: 'Start now',
    prices: 'See the prices',
    priceNote: 'From AED 800 a month',
    langLabel: 'Switch language',
    approved: 'Approved',
    stamp: 'APPROVED',
    hudOf: 'of',
    chapters: [
      { tag: 'Social content',
        text: 'Posts, carousels and reels, written and designed by '
          + 'agents, then queued for your yes.',
        items: ['Posts', 'Carousels', 'Reels'] },
      { tag: 'Paid ads, with replies',
        text: 'Ads built and run, with comment and DM replies '
          + 'drafted as they arrive.',
        items: ['Ads', 'Comment replies', 'DM replies'] },
      { tag: 'SEO and GEO',
        text: 'Search engine optimisation (SEO) and generative engine '
          + 'optimisation (GEO): found in search, named in AI answers.',
        items: ['SEO', 'GEO', 'Pages'] },
      { tag: 'Logo, cards and stamp',
        text: 'A full identity: logo, business cards and the '
          + 'company stamp.',
        items: ['Logo', 'Business cards', 'Company stamp'] },
      { tag: 'Websites',
        text: 'Pages written, built and secured, with every round '
          + 'of changes passing through you.',
        items: ['Pages', 'Terms and privacy', 'Security'] },
    ],
    closeH: 'Five pieces. Five approvals.',
    closeP: 'Every piece waits for you. The final say is yours.',
    pricesH: 'Prices',
    pricesSub: 'All prices in AED.',
    perMonth: 'a month', once: 'one-off',
    rows: [
      ['Scheduling', '800', 'm'],
      ['SEO and GEO', '1,500', 'm'],
      ['Paid ads with comment and DM replies', '3,000', 'm'],
      ['Social media packages, from', '5,000', 'm'],
      ['Logo, full identity, cards and stamp', '1,500', 'o'],
      ['Website', '2,000', 'o'],
    ],
    adNote: 'Ad spend is paid by you, apart from the fee.',
    tex: {
      post: 'Fresh this week', postSub: 'Order today',
      ad: 'Now open in Dubai', adCta: 'Learn more',
      adC1: 'Is it open on Friday?', adC2: 'Yes, from 9 am.',
      q: 'coffee roasters in Dubai', ai: 'AI answer',
      r1: 'Your brand', r2: 'Another result', r3: 'Another result',
      card: 'Your brand', cardSub: 'Name Surname',
      web: 'Your website', webH: 'Made to be found',
    },
  },
  ar: {
    lang: 'ar', dir: 'rtl', other: 'en', otherLabel: 'English',
    title: 'MubinFlow للتسويق | الوكلاء ينجزون العمل',
    desc: '31 وكيلًا متخصصًا من الذكاء الاصطناعي يخططون لتسويقك '
      + 'وينفذونه ويديرونه في الإمارات. وأنت تضغط موافقة.',
    skip: 'تخطَّ إلى المحتوى',
    eyebrow: 'وكالة تسويق بالذكاء الاصطناعي لشركات الإمارات',
    h1a: 'الوكلاء يُنجزون العمل.',
    h1b: 'وأنت تضغط «موافقة».',
    tagline: '31 متخصصًا. والقرار الأخير لك.',
    lead: 'محتوى التواصل الاجتماعي، وخدمة SEO وGEO، '
      + 'والإعلانات المدفوعة، والشعارات والمواقع: '
      + 'يخطط لها ويصنعها ويديرها متخصصون من الذكاء الاصطناعي. '
      + 'ولا يُنشر شيء قبل موافقتك.',
    start: 'ابدأ الآن',
    prices: 'اطّلع على الأسعار',
    priceNote: 'ابتداءً من 800 درهم شهريًا',
    langLabel: 'تغيير اللغة',
    approved: 'تمت الموافقة',
    stamp: 'تمت الموافقة',
    hudOf: 'من',
    chapters: [
      { tag: 'محتوى التواصل الاجتماعي',
        text: 'منشورات وكاروسيل وريلز يكتبها الوكلاء ويصممونها، '
          + 'ثم تنتظر موافقتك.',
        items: ['منشورات', 'كاروسيل', 'ريلز'] },
      { tag: 'الإعلانات المدفوعة مع الردود',
        text: 'إعلانات تُبنى وتُدار، مع ردود جاهزة على التعليقات '
          + 'والرسائل الخاصة فور وصولها.',
        items: ['إعلانات', 'ردود التعليقات', 'ردود الرسائل'] },
      { tag: 'SEO وGEO',
        text: 'تحسين الظهور في محركات البحث (SEO) وفي إجابات '
          + 'الذكاء الاصطناعي (GEO)، بصفحات مصاغة للاثنين.',
        items: ['SEO', 'GEO', 'صفحات'] },
      { tag: 'الشعار والبطاقات والختم',
        text: 'هوية متكاملة: شعار وبطاقات أعمال وختم الشركة.',
        items: ['شعار', 'بطاقات أعمال', 'ختم الشركة'] },
      { tag: 'المواقع الإلكترونية',
        text: 'صفحات تُكتب وتُبنى وتُؤمَّن، وكل جولة تعديل '
          + 'تمر عبرك.',
        items: ['صفحات', 'الشروط والخصوصية', 'الأمان'] },
    ],
    closeH: 'خمس قطع. خمس موافقات.',
    closeP: 'كل قطعة تنتظرك. والقرار الأخير لك.',
    pricesH: 'الأسعار',
    pricesSub: 'الأسعار بالدرهم الإماراتي.',
    perMonth: 'شهريًا', once: 'مرة واحدة',
    rows: [
      ['الجدولة', '800', 'm'],
      ['SEO وGEO', '1,500', 'm'],
      ['الإعلانات المدفوعة مع الرد على التعليقات والرسائل',
        '3,000', 'm'],
      ['باقات التواصل الاجتماعي، ابتداءً من', '5,000', 'm'],
      ['الشعار والهوية الكاملة والبطاقات والختم', '1,500', 'o'],
      ['الموقع الإلكتروني', '2,000', 'o'],
    ],
    adNote: 'ميزانية الإعلانات تدفعها أنت، وهي منفصلة عن الأتعاب.',
    tex: {
      post: 'جديدنا هذا الأسبوع', postSub: 'اطلب اليوم',
      ad: 'افتتحنا الآن في دبي', adCta: 'اعرف المزيد',
      adC1: 'هل أنتم مفتوحون يوم الجمعة؟', adC2: 'نعم، من 9 صباحًا.',
      q: 'محمصة قهوة في دبي', ai: 'إجابة الذكاء الاصطناعي',
      r1: 'علامتك التجارية', r2: 'نتيجة أخرى', r3: 'نتيجة أخرى',
      card: 'علامتك التجارية', cardSub: 'الاسم الكامل',
      web: 'موقعك الإلكتروني', webH: 'مصمم ليجدك الناس',
    },
  },
};
