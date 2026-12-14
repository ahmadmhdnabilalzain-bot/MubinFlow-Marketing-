// Every word on the page, in both languages. The Arabic is written as
// Arabic (Gulf-appropriate MSA, Western digits); the brand name stays
// in Latin letters, as it does on the live site.

export const SECTOR_COPY = {
  en: {
    insurance: {
      name: 'Insurance Broker',
      line: 'The all-in-one system for UAE insurance brokers.',
    },
    marketing: {
      name: 'Marketing',
      line: 'Our AI marketing agency: social, search, ads, logos and '
        + 'websites, made by AI agents and approved by you.',
    },
    projects: {
      name: 'Projects',
      line: 'Construction projects on one shared record, from tender '
        + 'to the end of the defects liability period.',
    },
    legal: {
      name: 'Legal',
      line: 'Cases, court follow-up and CRM.',
    },
    events: {
      name: 'Event Management',
      line: 'Everything an events business needs.',
    },
    fnb: {
      name: 'F&B',
      line: 'ERP, CRM, table bookings, customer service and purchasing.',
    },
  },
  ar: {
    insurance: {
      name: 'وسطاء التأمين',
      line: 'النظام المتكامل لوسطاء التأمين في الإمارات.',
    },
    marketing: {
      name: 'التسويق',
      line: 'وكالتنا للتسويق بالذكاء الاصطناعي: التواصل الاجتماعي '
        + 'والبحث والإعلانات والشعارات والمواقع، ينفّذها وكلاء '
        + 'الذكاء الاصطناعي وتعتمدها أنت.',
    },
    projects: {
      name: 'المشاريع',
      line: 'مشاريع البناء على سجل مشترك واحد، من المناقصة حتى '
        + 'نهاية فترة مسؤولية العيوب.',
    },
    legal: {
      name: 'القانون',
      line: 'القضايا ومتابعة المحاكم وإدارة العملاء.',
    },
    events: {
      name: 'إدارة الفعاليات',
      line: 'كل ما تحتاجه شركة الفعاليات.',
    },
    fnb: {
      name: 'الأغذية والمشروبات',
      line: 'تخطيط الموارد وإدارة العملاء وحجز الطاولات وخدمة '
        + 'العملاء والمشتريات.',
    },
  },
};

export const UI = {
  en: {
    lang: 'en', dir: 'ltr', other: { code: 'ar', label: 'العربية' },
    title: 'MubinFlow | A system for every sector',
    description: 'MubinFlow is one UAE brand made of dedicated '
      + 'all-in-one business systems, one per sector, all from one '
      + 'Dubai company.',
    brand: 'MubinFlow',
    skip: 'Skip to the family',
    nav: 'The family',
    eyebrow: 'MubinFlow · Dubai, UAE',
    h1: 'Every sector gets its own system.',
    lead: 'MubinFlow is one UAE brand made of dedicated all-in-one '
      + 'business systems, one for each sector, all from one Dubai '
      + 'company.',
    cue: 'Scroll to travel through the family',
    live: 'Live',
    soon: 'Coming soon',
    actions: { demo: 'Book a demo', start: 'Start',
      access: 'Request early access' },
    chapterLabel: 'Chapter',
    closeTitle: 'The family grows one sector at a time.',
    closeLine: 'Each system is built for its own sector and made by '
      + 'one Dubai company. New sectors join as they are ready.',
    closeAction: 'Request early access',
    listTitle: 'The MubinFlow family',
    listLead: 'Some systems are live today. The others are on their '
      + 'way, and the family is built to take more.',
    railLabel: 'Chapters',
    formTitle: 'Talk to us',
    formLead: 'Book a demo of a live system, or ask for early access '
      + 'to one that is coming. We reply by email and promise no date.',
    fName: 'Name', fEmail: 'Work email', fCompany: 'Company',
    fProduct: 'System', fSend: 'Send',
    fAny: 'The family in general',
    formPreview: 'Preview build: this form is not connected yet, so '
      + 'nothing is sent.',
    footer: 'MubinFlow. Dubai, United Arab Emirates.',
    posterLabel: 'The MubinFlow family as a ring of systems. Live '
      + 'systems are lit; coming-soon systems stand in outline.',
    sceneHint: 'A three-dimensional view of the family',
    loading3d: 'Loading the 3D view',
  },
  ar: {
    lang: 'ar', dir: 'rtl', other: { code: 'en', label: 'English' },
    title: 'MubinFlow | نظام لكل قطاع',
    description: 'MubinFlow علامة إماراتية واحدة تضم أنظمة أعمال '
      + 'متكاملة، نظام لكل قطاع، وكلها من شركة واحدة في دبي.',
    brand: 'MubinFlow',
    skip: 'تخطَّ إلى العائلة',
    nav: 'العائلة',
    eyebrow: 'MubinFlow · دبي، الإمارات',
    h1: 'لكل قطاع نظامه الخاص.',
    lead: 'MubinFlow علامة إماراتية واحدة تضم أنظمة أعمال متكاملة، '
      + 'نظام لكل قطاع، وكلها من شركة واحدة في دبي.',
    cue: 'مرّر للتنقل بين أنظمة العائلة',
    live: 'متاح',
    soon: 'قريبًا',
    actions: { demo: 'احجز عرضًا توضيحيًا', start: 'ابدأ',
      access: 'طلب وصول مبكر' },
    chapterLabel: 'الفصل',
    closeTitle: 'العائلة تكبر قطاعًا بعد قطاع.',
    closeLine: 'كل نظام مبني لقطاعه، وتصنعه شركة واحدة في دبي. '
      + 'وتنضم القطاعات الجديدة حين تكتمل.',
    closeAction: 'طلب وصول مبكر',
    listTitle: 'عائلة MubinFlow',
    listLead: 'بعض الأنظمة متاح اليوم، وغيرها في الطريق، والعائلة '
      + 'مهيأة لاستقبال المزيد.',
    railLabel: 'الفصول',
    formTitle: 'تواصل معنا',
    formLead: 'احجز عرضًا توضيحيًا لنظام متاح، أو اطلب وصولًا مبكرًا '
      + 'إلى نظام قادم. نرد عليك بالبريد الإلكتروني دون وعد بموعد.',
    fName: 'الاسم', fEmail: 'البريد الإلكتروني للعمل',
    fCompany: 'الشركة', fProduct: 'النظام', fSend: 'إرسال',
    fAny: 'العائلة بوجه عام',
    formPreview: 'نسخة تجريبية: النموذج غير موصول بعد، لذلك لا يُرسل '
      + 'شيء.',
    footer: 'MubinFlow. دبي، الإمارات العربية المتحدة.',
    posterLabel: 'عائلة MubinFlow على حلقة من الأنظمة. الأنظمة '
      + 'المتاحة مضيئة، والقادمة قريبًا تظهر بخطوطها فقط.',
    sceneHint: 'عرض ثلاثي الأبعاد للعائلة',
    loading3d: 'جارٍ تحميل العرض ثلاثي الأبعاد',
  },
};
