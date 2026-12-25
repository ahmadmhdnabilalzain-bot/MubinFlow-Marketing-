// A made-up client. Neither the company nor its licence exists.
import { parseIdentity } from "@payroll/marketing-brand-kit";
import { parseSheet } from "../src/types";

export const identity = parseIdentity({
  name: "Kuthban Contracting", slug: "kuthban",
  palette: [
    { id: "blue", name: "Deep blue", hex: "#0B4F6C", role: "primary" },
    { id: "gold", name: "Sand gold", hex: "#C9921B", role: "accent" },
    { id: "sand", name: "Sand", hex: "#F6F2E9", role: "neutral" },
    { id: "ink", name: "Night", hex: "#1B2430", role: "neutral" },
  ],
  ink: "ink", paper: "sand",
  mark: { grid: 100, shapes: [
    { rect: [10, 10, 80, 80], fill: "blue" },
    { circle: [50, 50, 22], fill: "gold" },
  ] },
  wordmark: {
    latin: { text: "Kuthban", font: "inter-bold", colour: "blue" },
    arabic: { text: "كثبان", font: "noto-sans-arabic-bold",
      colour: "blue" },
  },
  clearSpace: { unit: 0.25, multiple: 1 },
  minSize: { printMm: 20, screenPx: 96, iconPx: 24 },
  lockups: { gap: 0.8, wordmarkHeight: 0.42 },
  contrast: [{ text: "blue", background: "sand", use: "text" }],
  type: {
    latin: { heading: "inter-bold", body: "inter-bold" },
    arabic: { heading: "noto-sans-arabic-bold",
      body: "noto-sans-arabic-bold" },
  },
  pngWidths: [256],
});

export const rawSheet = {
  languages: ["en", "ar"] as ("en" | "ar")[],
  sector: "contracting",
  legalName: { en: "Kuthban Contracting LLC", ar: "كثبان للمقاولات" },
  tradeName: { en: "Kuthban", ar: "كثبان" },
  licence: {
    number: { value: "000000", status: "confirmed" },
    authority: { en: "Example Economic Authority",
      ar: "هيئة الاقتصاد التجريبية", status: "confirmed" },
  },
  trn: { value: "100000000000003", status: "to-confirm" },
  address: { en: "Office 1, Example Tower, Dubai",
    ar: "مكتب 1، برج المثال، دبي", status: "confirmed" },
  phones: ["+971 4 000 0000"],
  whatsapp: "+971 50 000 0000",
  email: "hello@kuthban.example",
  web: "https://kuthban.example",
  social: [{ network: "Instagram", handle: "@kuthban.example" }],
  hours: { en: "Sunday to Thursday, 8 am to 5 pm",
    ar: "من الأحد إلى الخميس، من ٨ صباحاً إلى ٥ مساءً" },
  about: {
    en: "We build and fit out homes, shops and offices across the " +
      "emirates, from first drawing to handover.",
    ar: "نبني ونجهّز المنازل والمحلات والمكاتب في الإمارات، " +
      "من أول رسم حتى التسليم.",
  },
  services: [
    { en: "General contracting", ar: "المقاولات العامة" },
    { en: "Interior fit-out", ar: "أعمال التشطيب الداخلي" },
    { en: "Maintenance contracts", ar: "عقود الصيانة" },
  ],
  people: [{
    name: { en: "Mariam Al Hosani", ar: "مريم الحوسني" },
    title: { en: "Managing Director", ar: "المدير العام" },
    phone: "+971 50 111 1111", email: "mariam@kuthban.example",
    status: "confirmed",
  }],
  credentials: [{
    kind: "certificate",
    name: { en: "Quality management certificate",
      ar: "شهادة إدارة الجودة" },
    body: "Example Certifier", number: "QM-0000", status: "to-confirm",
  }],
  signed: { by: "Mariam Al Hosani", role: "Managing Director",
    on: "2026-12-11" },
};

export const sheet = parseSheet(rawSheet);
export const edit = (f: (r: typeof rawSheet) => void) => {
  const r = structuredClone(rawSheet);
  f(r);
  return r;
};
