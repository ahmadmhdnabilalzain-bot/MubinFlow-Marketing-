// The written limits of the ads replies (proposal section 3): what the
// agent answers alone and what it holds for the client. Plain rules, no
// model: the model only words an answer these rules already allow, and
// its words are checked again (`unsafeReply`). Languages: English,
// Modern Standard Arabic and Emirati Arabic only (4fq).
import { numberWords } from "./ads-number-words";
import type { AdsPlatform } from "./ads-ports";

export type FactTopic = "hours" | "address" | "booking" | "delivery"
  | "menu" | "price";
/** One approved fact: the client's own wording, in both languages. A
 * `price` fact exists only for a price the client has published. */
export type ApprovedFact = { topic: FactTopic; en: string; ar: string };
export type ReplyFacts = { approved: ApprovedFact[];
  /** Words or topics the client never wants answered. */
  never: string[]; regulated: boolean;
  /** The client's official channel, named for regulated sectors. */
  officialChannel?: string };

export type Lang = "en" | "ar";
export type HoldWhy = "threat" | "legal-or-press" | "money" | "complaint"
  | "health" | "personal-details" | "never-list" | "unpublished-price"
  | "regulated" | "unsure";
export type Plan = { kind: "thanks" | "neutral" }
  | { kind: "fact"; fact: ApprovedFact }
  | { kind: "hold"; why: HoldWhy };

/** Which doors a platform really has (proposal section 3). A platform
 * with no door promises none; Meta's messages close after 24 hours. */
export type ReplyDoor = { comment: boolean; message: boolean;
  windowHours?: number };
export const REPLY_DOORS: Record<AdsPlatform, ReplyDoor> = {
  meta: { comment: true, message: true, windowHours: 24 },
  tiktok: { comment: true, message: false },
  google: { comment: true, message: false },
  linkedin: { comment: true, message: false },
  x: { comment: true, message: false },
  snapchat: { comment: false, message: false },
  pinterest: { comment: false, message: false },
};

/** Lower case, no marks, one alef, so one pattern fits the spellings. */
export const plain = (s: string): string => s.toLowerCase()
  .replace(/[\u064B-\u065F\u0670\u0640]/g, "")
  .replace(/[أإآ]/g, "ا").replace(/ى/g, "ي").replace(/ة/g, "ه")
  .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x660));

export const langOf = (s: string): Lang => {
  const ar = (s.match(/[\u0600-\u06FF]/g) ?? []).length;
  const la = (s.match(/[a-z]/gi) ?? []).length;
  return ar > la ? "ar" : "en";
};

const T = (...p: string[]) => new RegExp(p.join("|"), "u");
const HOLDS: [HoldWhy, RegExp][] = [
  ["threat", T("kill you", "burn (it|you)", "i will (sue|expose|report)",
    "ساقاضي", "ساقتل", "ساخبر الجهات", "ساقوم بفضح",
    "سافضحكم", "تهديد")],
  ["legal-or-press", T("lawyer", "legal", "lawsuit", "\\bsue\\b", "court",
    "police", "journalist", "reporter", "press\\b", "media outlet",
    "authority", "ministry", "municipality", "محامي", "قانون", "قضيه",
    "محكمه", "شرطه", "صحفي", "اعلام", "وزاره", "بلديه", "هيئه")],
  ["money", T("refund", "compensat", "money back", "charge ?back",
    "overcharg", "invoice", "\\bloan\\b", "salary", "instal+ment",
    "bank", "iban", "استرداد", "تعويض", "فلوسي", "ارجاع المبلغ",
    "فاتوره", "قرض", "راتب", "تقسيط", "بنك", "حساب بنكي")],
  ["complaint", T("complain", "terrible", "worst", "disappoint",
    "bad service", "rude", "damaged", "broken", "scam", "fraud",
    "never again", "awful", "disgust", "not happy", "unacceptable",
    "شكوي", "اشتكي", "سيء", "سيئ", "رديء", "رديئ", "اسوا", "محبط", "نصب",
    "احتيال",
    "غير راضي", "تالف", "مكسور", "ما عجبني", "مب زين", "مو زين",
    "خايس", "تاخير")],
  ["health", T("allerg", "pregnan", "diabet", "medicat", "symptom",
    "doctor", "diagnos", "illness", "injur", "medical", "حساسيه",
    "حامل", "سكري", "دواء", "مرض", "طبيب", "اعراض", "اصابه")],
  ["personal-details", T("passport", "emirates id", "card number",
    "title deed", "tenancy", "ejari", "my (villa|apartment|flat)",
    "جواز", "هويه", "رقم البطاقه", "سند ملكيه", "ايجاري", "فيلتي",
    "شقتي")],
];
const PRICE = T("price", "cost", "how much", "discount", "\\boffer\\b",
  "\\bdeal\\b", "\\brate\\b", "\\bfee\\b", "quote", "cheaper", "سعر",
  "اسعار", "بكم", "كم السعر", "كم تكلف", "كم يكلف", "خصم", "تخفيض",
  "تكلفه", "تسعيره");
const FACTS: [FactTopic, RegExp][] = [
  ["hours", T("hours", "\\bopen\\b", "\\bclose\\b", "timing", "دوام",
    "مواعيد", "ساعات", "تفتح", "مفتوح", "يفتح")],
  ["booking", T("\\bbook", "reserv", "appointment", "whatsapp", "contact",
    "حجز", "موعد", "واتساب", "واتس", "تواصل", "رقم")],
  ["delivery", T("deliver", "areas", "توصيل", "مناطق")],
  ["menu", T("menu", "services", "products", "catalog", "منيو", "قائمه",
    "خدمات", "منتجات")],
  ["address", T("where", "location", "address", "\\bmap\\b", "direction",
    "وين", "فين", "موقع", "عنوان", "مكان")],
];
const THANKS = T("thank", "great", "love", "amazing", "awesome", "congrat",
  "beautiful", "delicious", "well done", "wonderful", "[❤🔥👏😍]", "شكرا",
  "يعطيكم العافيه", "يعطيك العافيه", "ماشاء الله", "رائع", "جميل", "مبدع",
  "الله يعطيك", "تسلم");
const NEUTRAL = T("politic", "election", "\\bwar\\b", "religio", "church",
  "سياس", "انتخاب", "حرب", "(^|\\s)دين($|\\s)", "فلسطين", "اسرائيل");

const firstHit = <K extends string>(t: string, rules: [K, RegExp][]):
K | undefined => rules.find(([, r]) => r.test(t))?.[0];

/** What to do with one inbound text. Holds come first, whatever else
 * the text says: one complaint inside a thank-you is held. */
export function planReply(text: string, f: ReplyFacts): Plan {
  const t = plain(text);
  const why = firstHit(t, HOLDS);
  if (why) return { kind: "hold", why };
  if (f.never.some((n) => n.trim() && t.includes(plain(n)))) {
    return { kind: "hold", why: "never-list" };
  }
  if (PRICE.test(t)) {
    const fact = f.approved.find((a) => a.topic === "price");
    return fact ? { kind: "fact", fact }
      : { kind: "hold", why: "unpublished-price" };
  }
  const topic = firstHit(t, FACTS);
  const fact = f.approved.find((a) => a.topic === topic);
  if (fact && topic) return { kind: "fact", fact };
  if (f.regulated && !THANKS.test(t)) return { kind: "hold",
    why: "regulated" };
  if (NEUTRAL.test(t)) return { kind: "neutral" };
  const asks = /[?؟]/.test(t) || topic !== undefined;
  return THANKS.test(t) && !asks ? { kind: "thanks" }
    : { kind: "hold", why: "unsure" };
}

const CLAIMS = T("approv", "licen[cs]", "certif", "accredit", "warrant",
  "guarantee", "regulat", "\\bcure", "diagnos", "\\bprofit", "returns",
  "معتمد", "اعتماد", "مرخص", "رخصه", "ترخيص", "شهاده", "ضمان", "مضمون",
  "نضمن", "اضمن", "يضمن", "علاج", "ارباح", "عائد");
/** An offer of something free is a figure of its own (nil). */
const FREE = /\bfree\b|complimentary|no charge|مجان|بدون مقابل|بلا مقابل/u;

/** True when words must not go out: a claim of approval, licence or a
 * result, a figure nobody approved (each number is judged whole, so 5
 * is not hidden inside an approved 50), a free offer the client never
 * made, a "never" phrase, or nothing at all. */
export function unsafeReply(text: string, f: ReplyFacts): boolean {
  const t = plain(text);
  if (!t.trim() || t.length > 600 || CLAIMS.test(t)) return true;
  if (f.never.some((n) => n.trim() && t.includes(plain(n)))) return true;
  const known = plain(f.approved.map((a) => `${a.en} ${a.ar}`).join(" "));
  // Digits and number words are both figures: fifty is 50.
  const figures = new Set([...(known.match(/\d+/g) ?? []),
    ...numberWords(known)]);
  const said = [...(t.match(/\d+/g) ?? []), ...numberWords(t)];
  if (said.some((n) => !figures.has(n))) return true;
  // A sentence that offers something free must be the client's own.
  return t.split(/[.!?؟\n]+/u).some((x) => FREE.test(x)
    && !known.includes(x.trim()));
}

/** The note kept for a held message: safe to send as it stands, or
 * empty where nothing should be said at all. */
export function holdNote(why: HoldWhy, lang: Lang, f: ReplyFacts): string {
  if (["threat", "legal-or-press", "never-list"].includes(why)) return "";
  const ch = f.officialChannel;
  if (why === "regulated" && ch) return lang === "ar"
    ? `شكرا لتواصلك. سيتابع معك أحد أفراد فريقنا. قناتنا الرسمية: ${ch}`
    : `Thank you for writing. A team member will follow up. Our official `
      + `channel is ${ch}.`;
  return lang === "ar" ? "شكرا لتواصلك. سيتابع معك أحد أفراد فريقنا."
    : "Thank you for writing. A team member will follow up with you.";
}

/** Plain complaint words, English and Arabic: the recorded stand-in for
 * the sentiment test (4sm) looks for them; they are never shown. */
export const PRAISE = ["amazing", "love", "great", "excellent",
  "wonderful", "fantastic", "beautiful", "delicious", "best", "thank",
  "ممتاز", "رائع", "روعة", "أحب", "شكرا"];
export const COMPLAINT = ["terrible", "worst", "rubbish", "disgusting",
  "awful", "never again", "سيئ", "سيء", "أسوأ", "اسوأ", "مقرف", "فاشل",
  "لن أعود"];
