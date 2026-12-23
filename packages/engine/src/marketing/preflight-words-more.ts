// More word lists for the pre-flight gates: offers, disclosure and
// restricted sectors. Sources as in preflight-words.ts, plus S35 (TDRA
// FAQs, retrieved 6 Dec 2026) for messages. The disclosure list only
// recognises wording that is already clear; it never prescribes one.
import { MARKETING_STUDY_SECTORS } from "@payroll/contract";
import type { MarketingPreflightTerm as T } from "./preflight-common";

const S12 = "S12 Cabinet Decision 66 of 2023 (price display)";
const FREE = "skills/compliance/free-delivery-and-dated-claims.md";
const A33 = "Executive Regulation Art. 33 item 7 (local-reads s8.2)";
const A33_9 = "Executive Regulation Art. 33 item 9 (S73)";
const A33_10 = "Executive Regulation Art. 33 item 10 (local-reads s8.2)";
const META_H = "Meta Health and wellness (local-reads s3)";
const en = (term: string, topic: string, source: string): T =>
  ({ term, lang: "en", topic, source });
const ar = (term: string, topic: string, source: string): T =>
  ({ term, lang: "ar", topic, source });

/** Words that make a piece an offer. */
export const MARKETING_OFFER_WORDS: readonly T[] = [
  en("off", "offer", S12), en("discount", "offer", S12),
  en("sale", "offer", S12), en("free", "offer", FREE),
  en("offer", "offer", S12), en("deal", "offer", S12),
  en("save", "offer", S12), en("limited time", "offer", FREE),
  en("while stock lasts", "stock", FREE),
  en("clearance", "offer", S12), en("special price", "offer", S12),
  ar("خصم", "offer", S12), ar("تخفيض", "offer", S12),
  ar("تخفيضات", "offer", S12), ar("وفر", "offer", S12), ar("عرض", "offer", S12),
  ar("مجانا", "offer", FREE), ar("مجاني", "offer", FREE),
  ar("لفترة محدودة", "offer", FREE), ar("حتى نفاد الكمية", "stock", FREE),
];

const KEEP_NEXT = new Set(["this", "it", "these", "them", "that", "for",
  "post", "reel", "video", "to", "the"]);

/** True when "save" asks the reader to keep a post ("save this", "save
 * for later") and so is no offer word. "save 20%" and "save AED 100"
 * are offers. `end` is where the word ends in `text`. */
export function marketingSaveIsKeep(text: string, end: number): boolean {
  const next = text.slice(end).trim().split(/\s+/)[0] ?? "";
  return KEEP_NEXT.has(next);
}

/** Words that point at an earlier price. */
export const MARKETING_WAS_WORDS: readonly T[] = [
  en("was", "reference-price", S12), en("before", "reference-price", S12),
  en("usual price", "reference-price", S12),
  en("original price", "reference-price", S12),
  ar("بدلا من", "reference-price", S12), ar("كان", "reference-price", S12),
  ar("السعر الأصلي", "reference-price", S12),
];

/** Wording we recognise as a clear paid disclosure. Not exhaustive and
 * never required: any clear wording is acceptable. */
export const MARKETING_DISCLOSURES: readonly T[] = [
  en("ad", "disclosure", A33), en("advert", "disclosure", A33),
  en("advertisement", "disclosure", A33),
  en("sponsored", "disclosure", A33), en("paid partnership", "disclosure", A33),
  en("paid promotion", "disclosure", A33), en("paid ad", "disclosure", A33),
  en("in paid collaboration with", "disclosure", A33),
  ar("إعلان", "disclosure", A33), ar("اعلان", "disclosure", A33),
  ar("إعلان مدفوع", "disclosure", A33), ar("برعاية", "disclosure", A33),
  ar("شراكة مدفوعة", "disclosure", A33), ar("ترويج مدفوع", "disclosure", A33),
];

/** Says the post is gifted: plain only where the return was a gift. */
export const MARKETING_GIFTED_WORDS: readonly T[] = [
  en("gifted", "disclosure", A33),
];

/** Words that may or may not tell a reader the post was paid for: a
 * blind reader rules, and none of them passes by itself. */
export const MARKETING_DOUBTFUL_DISCLOSURES: readonly T[] = [
  en("gift", "disclosure", A33), en("promotion", "disclosure", A33),
  en("collab", "disclosure", A33),
  en("in collaboration with", "disclosure", A33),
  ar("هدية", "disclosure", A33), ar("بالتعاون مع", "disclosure", A33),
  ar("ترويج", "disclosure", A33),
];

/** Sectors banned from promotion, in any wording. */
export const MARKETING_BANNED_SECTORS: readonly T[] = [
  en("alcohol", "alcohol", A33_9), en("beer", "alcohol", A33_9),
  en("wine", "alcohol", A33_9), en("vodka", "alcohol", A33_9),
  en("whisky", "alcohol", A33_9), en("cigarette", "tobacco", A33_9),
  en("cigarettes", "tobacco", A33_9), en("tobacco", "tobacco", A33_9),
  en("vape", "tobacco", A33_9), en("vaping", "tobacco", A33_9),
  en("shisha", "tobacco", A33_9), en("cannabis", "narcotics", A33_9),
  en("narcotics", "narcotics", A33_9),
  ar("كحول", "alcohol", A33_9), ar("خمر", "alcohol", A33_9),
  ar("نبيذ", "alcohol", A33_9), ar("بيرة", "alcohol", A33_9),
  ar("تبغ", "tobacco", A33_9), ar("سجائر", "tobacco", A33_9),
  ar("شيشة", "tobacco", A33_9), ar("فيب", "tobacco", A33_9),
  ar("حشيش", "narcotics", A33_9), ar("مخدرات", "narcotics", A33_9),
];

/** Sectors that need the authority's prior approval (item 10). */
export const MARKETING_APPROVAL_SECTORS: readonly T[] = [
  en("apartment", "real-estate", A33_10), en("villa", "real-estate",
    A33_10), en("off plan", "real-estate", A33_10),
  en("property", "real-estate", A33_10), en("clinic", "health", A33_10),
  en("medical", "health", A33_10), en("supplement", "health", A33_10),
  en("bank", "finance", A33_10), en("insurance", "finance", A33_10),
  en("crypto", "finance", A33_10), en("university", "education", A33_10),
  en("course", "education", A33_10), en("restaurant", "food", A33_10),
  en("food", "food", A33_10),
  ar("شقة", "real-estate", A33_10), ar("فيلا", "real-estate", A33_10),
  ar("عقار", "real-estate", A33_10), ar("عقارات", "real-estate", A33_10),
  ar("عيادة", "health", A33_10), ar("طبي", "health", A33_10),
  ar("مكمل غذائي", "health", A33_10), ar("بنك", "finance", A33_10),
  ar("تأمين", "finance", A33_10), ar("عملات رقمية", "finance", A33_10),
  ar("جامعة", "education", A33_10), ar("مطعم", "food", A33_10),
];

/** Topics held for a person, with their own rule (age, bets, loans). */
export const MARKETING_PERSON_SECTORS: readonly T[] = [
  en("casino", "gambling", A33_10), en("betting", "gambling", A33_10),
  en("lottery", "gambling", A33_10), en("raffle", "gambling", A33_10),
  en("payday loan", "loans", A33_10),
  en("weight loss", "weight-loss", META_H),
  en("lose weight", "weight-loss", META_H),
  ar("كازينو", "gambling", A33_10), ar("رهان", "gambling", A33_10),
  ar("يانصيب", "gambling", A33_10), ar("سحب", "gambling", A33_10),
  ar("خسارة الوزن", "weight-loss", META_H),
  ar("انقاص الوزن", "weight-loss", META_H),
];

/** Other names a client record gives a sector that needs approval. */
export const MARKETING_SECTOR_ALIASES: Readonly<Record<string, string>> = {
  property: "real-estate", "food-drink": "food", restaurant: "food",
  healthcare: "health", clinic: "health", banking: "finance",
  insurance: "finance",
};

/** Sectors we know to need no prior approval. A sector on none of
 * these lists is not known, and goes to a person. */
export const MARKETING_OPEN_SECTORS: readonly string[] = [
  ...MARKETING_STUDY_SECTORS, "retail", "beauty", "hospitality",
  "professional", "professional-services", "trades", "trade",
  "contracting", "technology",
];
