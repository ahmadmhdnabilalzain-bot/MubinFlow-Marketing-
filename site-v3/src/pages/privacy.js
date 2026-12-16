// Privacy notice, English and Arabic.
const B = (t) => `<bdi lang="en">${t}</bdi>`;
const QT = "<bdi>QuotesDone Technologies</bdi>";
const MF = "<bdi>MubinFlow</bdi>";

const privacyEn = {
  title: "Privacy notice | MubinFlow",
  description: "How the MubinFlow website uses the details you send "
    + "through its contact form.",
  eyebrow: "Privacy",
  h1: "Privacy notice: how this website uses your details",
  lede: "We collect only what you send through the contact form, "
    + "and we use it only to answer you.",
  updated: "Last updated 16 December 2026",
  sections: [
    {
      h: "Who we are",
      p: [
        "This website is run by QuotesDone Technologies, Dubai, "
        + "United Arab Emirates (Dubai Department of Economy and "
        + "Tourism (DET) Trader Licence No. 1633275), the maker "
        + "of MubinFlow. We decide how the details described here "
        + "are used.",
      ],
    },
    {
      h: "What we collect",
      p: ["Only what you send through the contact form:"],
      ul: [
        "your name and your company",
        "your email address",
        "the sector you choose, Marketing or Insurance Brokers",
        "your message",
        "the language of the page you used",
      ],
    },
    {
      h: "Cookies",
      p: [
        "This website sets no cookies.",
      ],
    },
    {
      h: "Why we use it",
      p: [
        "We use your details to answer your request and to arrange "
        + "a demonstration. That is what you ask for when you send "
        + "the form.",
        "We do this with your consent, which you give by ticking "
        + "the box on the form. You can withdraw it at any time by "
        + "writing to us through the form. Withdrawing does not "
        + "change what was done before.",
        "We do not use your details for marketing or for anything "
        + "else, and we make no automated decisions about you.",
      ],
    },
    {
      h: "How long we keep it",
      p: [
        "We keep your details only as long as needed to answer "
        + "your request.",
      ],
    },
    {
      h: "Your rights",
      p: [
        "You can ask us what details of yours we hold and why. You "
        + "can ask us to correct them, to stop using them, or to "
        + "delete them. You can also withdraw your consent.",
        "To ask, use the contact form, say what you want and "
        + "include your email address. We do not charge for this.",
        "If you are not happy with how we handle your details, "
        + "you may complain to the UAE Data Office.",
      ],
    },
    {
      h: "Other points",
      p: [
        "This website is for businesses and is not directed at "
        + "children.",
        "We update this notice when what we do changes. The date "
        + "at the top shows the current version.",
      ],
    },
  ],
  cta: { label: "Contact us", href: "/contact/" },
};

const privacyAr = {
  title: "إشعار الخصوصية | MubinFlow",
  description: "كيف يستخدم موقع MubinFlow البيانات التي ترسلها عبر "
    + "نموذج التواصل.",
  eyebrow: "الخصوصية",
  h1: "إشعار الخصوصية: كيف يستخدم هذا الموقع بياناتك",
  lede: "لا نجمع إلا ما ترسله عبر نموذج التواصل، ولا نستخدمه إلا "
    + "للرد عليك.",
  updated: "آخر تحديث: 16 ديسمبر 2026",
  sections: [
    {
      h: "من نحن",
      p: [
        "يُدير هذا الموقع شركة " + QT + "، دبي، الإمارات العربية "
        + "المتحدة (رخصة تاجر دبي الصادرة عن دائرة الاقتصاد "
        + "والسياحة، رقم 1633275)، وهي المطوّرة لنظام " + MF
        + ". ونحن من يقرّر كيف تُستخدم البيانات الموصوفة هنا.",
      ],
    },
    {
      h: "ما الذي نجمعه",
      p: ["فقط ما ترسله عبر نموذج التواصل:"],
      ul: [
        "اسمك واسم شركتك",
        "بريدك الإلكتروني",
        "القطاع الذي تختاره: التسويق أو وسطاء التأمين",
        "رسالتك",
        "لغة الصفحة التي استخدمتها",
      ],
    },
    {
      h: "ملفات تعريف الارتباط",
      p: [
        "لا يضع هذا الموقع أي ملفات تعريف ارتباط (كوكيز).",
      ],
    },
    {
      h: "لماذا نستخدمها",
      p: [
        "نستخدم بياناتك للرد على طلبك ولترتيب عرض توضيحي، وهذا "
        + "ما تطلبه عند إرسال النموذج.",
        "ونفعل ذلك بموافقتك التي تمنحها بوضع علامة في المربع "
        + "على النموذج. ويمكنك سحبها في أي وقت بمراسلتنا عبر "
        + "النموذج. ولا يؤثر سحبها في ما جرى قبل السحب.",
        "لا نستخدم بياناتك في التسويق ولا في أي غرض آخر، ولا "
        + "نتخذ بشأنك أي قرارات آلية.",
      ],
    },
    {
      h: "كم مدة الاحتفاظ بها",
      p: [
        "لا نحتفظ ببياناتك إلا للمدة اللازمة للرد على طلبك.",
      ],
    },
    {
      h: "حقوقك",
      p: [
        "يمكنك أن تسألنا عن البيانات التي لدينا عنك وسبب استخدامها. "
        + "ويمكنك أن تطلب منا تصحيحها أو التوقف عن استخدامها أو "
        + "حذفها. ويمكنك كذلك سحب موافقتك.",
        "لتقديم الطلب استخدم نموذج التواصل، واذكر ما تريد، "
        + "وأرفق بريدك الإلكتروني. ولا نتقاضى أي مقابل على ذلك.",
        "وإن لم يرضِك تعاملنا مع بياناتك، فيمكنك تقديم شكوى إلى "
        + "مكتب الإمارات للبيانات.",
      ],
    },
    {
      h: "نقاط أخرى",
      p: [
        "هذا الموقع موجّه إلى الشركات، وليس موجّهاً إلى الأطفال.",
        "نحدّث هذا الإشعار عندما يتغيّر ما نفعله. ويبيّن التاريخ "
        + "في أعلى الصفحة النسخة الحالية.",
      ],
    },
  ],
  cta: { label: "تواصل معنا", href: "/ar/contact/" },
};

export default { en: privacyEn, ar: privacyAr };
