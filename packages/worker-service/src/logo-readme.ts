// What each file of the logo kit is for, in English and Arabic, kept
// in the zip as README.txt so the client who opens it knows where each
// file goes. The wording makes no claim that any file is official or
// accepted by an authority: the stamp is artwork for the client's own
// stamp maker.
export const LOGO_KIT_PARTS = ["logo/", "business-cards/", "signature/",
  "stamp/", "guide/"] as const;

const EN = [
  "Your logo kit",
  "",
  "logo/            your logo. Use it on your sign, packaging, website",
  "                 and social pages.",
  "business-cards/  your business card drafts. Give them to a printer.",
  "signature/       your email signature. Paste it into your email",
  "                 settings.",
  "stamp/           artwork for your company stamp, round and",
  "                 rectangular, in blue and in black. Give it to your",
  "                 own stamp maker; it is not an official stamp.",
  "guide/           how to point your domain and set up hosting.",
];
const AR = [
  "حقيبة شعارك",
  "",
  "logo/            شعارك. استخدمه على لافتتك وعبواتك وموقعك وصفحاتك.",
  "business-cards/  مسودات بطاقات العمل. سلّمها إلى المطبعة.",
  "signature/       توقيع بريدك الإلكتروني. الصقه في إعدادات بريدك.",
  "stamp/           تصميم ختم شركتك، دائري ومستطيل، بالأزرق وبالأسود.",
  "                 سلّمه إلى صانع الأختام الذي تختاره؛ وهو ليس ختمًا",
  "                 رسميًا.",
  "guide/           كيفية ربط نطاقك وإعداد الاستضافة.",
];

/** The README of the kit, both languages, as the zip holds it. */
export const logoKitReadme = (): string =>
  `${[...EN, "", "----", "", ...AR].join("\n")}\n`;
