// Terms of use, English and Arabic.
const B = (t) => `<bdi lang="en">${t}</bdi>`;
const QT = "<bdi>QuotesDone Technologies</bdi>";
const MF = "<bdi>MubinFlow</bdi>";

const termsEn = {
  title: "Terms of use | MubinFlow",
  description: "The terms for using the MubinFlow website and its "
    + "contact form.",
  eyebrow: "Terms",
  h1: "Terms of use for the MubinFlow website",
  lede: "These terms cover the website and its contact form. By "
    + "using the site you accept them.",
  updated: "Last updated 16 December 2026",
  sections: [
    {
      h: "This website",
      p: [
        "This website describes MubinFlow, a product of QuotesDone "
        + "Technologies, Dubai, United Arab Emirates (Dubai "
        + "Department of Economy and Tourism (DET) Trader Licence "
        + "No. 1633275). The site and its form are for businesses "
        + "and for people aged 18 or over acting for one.",
      ],
    },
    {
      h: "Information, not an offer",
      p: [
        "The site gives general information about MubinFlow. It is "
        + "not an offer and does not form a contract. What a client "
        + "receives is what is written in that client's signed "
        + "agreement, and nothing on this site promises it.",
        "The pictures on this site are illustrations made for "
        + "MubinFlow. Any company, person or content shown in them "
        + "is fictional.",
      ],
    },
    {
      h: "Ownership",
      p: [
        "The MubinFlow name and wordmark, the text, the icons and "
        + "the design of this site belong to QuotesDone "
        + "Technologies. You may not copy them for commercial use "
        + "without our written permission.",
      ],
    },
    {
      h: "Using this site",
      p: [
        "Do not misuse the site: no attempts to break or overload "
        + "it, no automated submissions of the form, and no "
        + "unlawful or misleading content in a message.",
      ],
    },
    {
      h: "Liability",
      p: [
        "We take care to keep this site accurate, but we provide "
        + "it as it is. We do not promise that it is free of "
        + "errors or always available, and you should not rely on "
        + "it alone when making a decision. Links to other "
        + "websites are for convenience, and we do not control "
        + "them. Nothing in these terms limits a liability that "
        + "the law does not allow to be limited.",
      ],
    },
    {
      h: "Changes",
      p: [
        "We may update these terms. The date at the top shows the "
        + "current version.",
      ],
    },
    {
      h: "Accessibility",
      p: [
        "We aim for this site to meet the Web Content "
        + "Accessibility Guidelines (WCAG) 2.2 at level AA. This is "
        + "an aim, not a statement that the site conforms.",
        "How it is tested today: automated checks on every page in "
        + "English and Arabic, and a walk through each page with "
        + "the keyboard alone.",
        "Known limit: the site has not yet been audited with a "
        + "screen reader.",
        "To report a barrier, use the contact form and say what "
        + "did not work.",
      ],
    },
    {
      h: "Law and language",
      p: [
        "These terms are governed by the federal laws of the "
        + "United Arab Emirates as applied in the Emirate of "
        + "Dubai. They exist in Arabic and English. If the "
        + "versions differ, the Arabic version prevails.",
      ],
    },
    {
      h: "Contact",
      p: ["To reach us about these terms, use the contact form."],
    },
  ],
  cta: { label: "Contact us", href: "/contact/" },
};

const termsAr = {
  title: "شروط الاستخدام | MubinFlow",
  description: "شروط استخدام موقع MubinFlow ونموذج التواصل فيه.",
  eyebrow: "الشروط",
  h1: "شروط استخدام موقع MubinFlow",
  lede: "تنطبق هذه الشروط على الموقع ونموذج التواصل فيه. "
    + "وباستخدامك الموقع فإنك تقبلها.",
  updated: "آخر تحديث: 16 ديسمبر 2026",
  sections: [
    {
      h: "هذا الموقع",
      p: [
        "يعرّف هذا الموقع بنظام " + MF + "، وهو من منتجات شركة "
        + QT + "، دبي، الإمارات العربية المتحدة (رخصة تاجر دبي "
        + "الصادرة عن دائرة الاقتصاد والسياحة، رقم 1633275). "
        + "والموقع ونموذجه موجّهان إلى الشركات وإلى من بلغ الثامنة "
        + "عشرة فأكثر ممن يتصرف نيابةً عن شركة.",
      ],
    },
    {
      h: "معلومات وليست عرضاً",
      p: [
        "يقدّم الموقع معلومات عامة عن " + MF + ". وهو ليس عرضاً "
        + "ولا ينشئ عقداً. وما يحصل عليه العميل هو ما كُتب في "
        + "اتفاقيته الموقّعة، ولا يتضمّن هذا الموقع أي وعد به.",
        "الصور في هذا الموقع رسوم توضيحية أُعدّت من أجل " + MF
        + ". وأي شركة أو شخص أو محتوى يظهر فيها خيالي.",
      ],
    },
    {
      h: "الملكية",
      p: [
        "اسم " + MF + " وشعاره النصي والنصوص والأيقونات وتصميم "
        + "هذا الموقع مملوكة لشركة " + QT + ". ولا يجوز لك نسخها "
        + "للاستخدام التجاري دون إذن كتابي منا.",
      ],
    },
    {
      h: "استخدام الموقع",
      p: [
        "لا تُسئ استخدام الموقع: لا محاولات لتعطيله أو إثقاله، "
        + "ولا إرسال آلي للنموذج، ولا محتوى غير مشروع أو مضلّل "
        + "في أي رسالة.",
      ],
    },
    {
      h: "المسؤولية",
      p: [
        "نحرص على دقة هذا الموقع، لكننا نقدّمه كما هو. ولا "
        + "نَعِد بخلوّه من الأخطاء ولا بتوفّره دائماً، ولا ينبغي "
        + "أن تعتمد عليه وحده عند اتخاذ قرار. والروابط إلى "
        + "مواقع أخرى للتيسير فقط، ولا نسيطر عليها. وليس في هذه "
        + "الشروط ما يحدّ من مسؤولية لا يجيز القانون الحدّ منها.",
      ],
    },
    {
      h: "التعديلات",
      p: [
        "قد نحدّث هذه الشروط. ويبيّن التاريخ في أعلى الصفحة "
        + "النسخة الحالية.",
      ],
    },
    {
      h: "إمكانية الوصول",
      p: [
        "نهدف إلى أن يستوفي هذا الموقع إرشادات إمكانية الوصول إلى "
        + "محتوى الويب (" + B("WCAG") + ") الإصدار 2.2 بالمستوى "
        + B("AA") + ". وهذا هدف نسعى إليه، وليس إقراراً بأن "
        + "الموقع يطابقها.",
        "طريقة الاختبار اليوم: فحوص آلية لكل صفحة بالعربية "
        + "والإنجليزية، وتصفّح كل صفحة بلوحة المفاتيح وحدها.",
        "حدّ معروف: لم يُدقَّق الموقع بعدُ باستخدام قارئ شاشة.",
        "للإبلاغ عن عائق، استخدم نموذج التواصل واذكر ما لم "
        + "يعمل.",
      ],
    },
    {
      h: "القانون واللغة",
      p: [
        "تخضع هذه الشروط للقوانين الاتحادية لدولة الإمارات "
        + "العربية المتحدة كما تُطبَّق في إمارة دبي. وهي متاحة "
        + "بالعربية والإنجليزية. وإذا اختلفت النسختان فالعبرة "
        + "بالنسخة العربية.",
      ],
    },
    {
      h: "التواصل",
      p: ["للتواصل معنا بشأن هذه الشروط، استخدم نموذج التواصل."],
    },
  ],
  cta: { label: "تواصل معنا", href: "/ar/contact/" },
};

export default { en: termsEn, ar: termsAr };
