// Word lists for claims about babies and children: safety, a
// professional's endorsement and risk reduction. English and Arabic.
// Sources: skills/compliance/child-product-claims.md (house rule, from
// S18 no exaggeration and S11 misleading claims) and Meta Health and
// wellness (local-reads s3). Arabic forms are marked for the
// attested-usage check (4cx): each stays a prompt for a person until
// two dated Gulf sources are on file. A list is never a ruling.
import type { MarketingPreflightTerm as T } from "./preflight-common";

const H = "house rule: skills/compliance/child-product-claims.md";
const S11 = "S11 misleading claims; " + H;
const META = "Meta Health and wellness (local-reads s3); " + H;
const AR = " [Arabic: 4cx attested-usage check pending]";
const en = (term: string, topic: string, source = H): T =>
  ({ term, lang: "en", topic, source });
const ar = (term: string, topic: string, source = H): T =>
  ({ term, lang: "ar", topic, source: source + AR });

const PROS = ["doctor", "doctors", "paediatrician", "pediatrician",
  "paediatricians", "midwife", "midwives", "dentist", "dentists",
  "nurse", "expert", "experts"];
const VERBS = ["approved", "recommended", "endorsed", "tested",
  "certified", "backed"];
const cross = PROS.flatMap((p) => VERBS.map((v) => en(`${p} ${v}`,
  "endorsement")));

/** Always held: a claim that needs a record, whoever the buyer is. */
export const MARKETING_SAFETY_STRONG: readonly T[] = [
  en("safest", "safety", S11), en("safe sleep", "safety", S11),
  en("sids", "risk-reduction", META), en("cot death", "risk-reduction", META),
  en("certified", "safety", S11), en("lab tested", "safety", S11),
  en("laboratory tested", "safety", S11),
  en("meets standards", "safety", S11),
  en("meets all standards", "safety", S11),
  en("meets safety standards", "safety", S11),
  en("meets all safety standards", "safety", S11),
  en("safety standards", "safety", S11),
  en("passes all safety tests", "safety", S11),
  ar("الأكثر أمانا", "safety", S11), ar("نوم آمن", "safety", S11),
  ar("متلازمة موت الرضيع المفاجئ", "risk-reduction", META),
  ar("موت المهد", "risk-reduction", META), ar("معتمد", "safety", S11),
  ar("تم اختباره مخبريا", "safety", S11),
  ar("يلبي معايير السلامة", "safety", S11),
  ar("يطابق معايير السلامة", "safety", S11),
];

/** Held when the product or the buyer is a baby or child. */
export const MARKETING_SAFETY_CHILD: readonly T[] = [
  en("safe", "safety", S11), en("tested", "safety", S11),
  en("non toxic", "safety", S11), en("nontoxic", "safety", S11),
  en("hypoallergenic", "safety", S11), en("bpa free", "safety", S11),
  en("organic", "safety", S11), en("chemical free", "safety", S11),
  en("toxin free", "safety", S11),
  en("dermatologically tested", "safety", S11),
  en("approved", "endorsement"), en("recommended", "endorsement"),
  en("endorsed", "endorsement"),
  ar("آمن", "safety", S11), ar("آمنة", "safety", S11),
  ar("تم اختباره", "safety", S11), ar("غير سام", "safety", S11),
  ar("خال من السموم", "safety", S11),
  ar("خالي من المواد الكيميائية", "safety", S11),
  ar("مضاد للحساسية", "safety", S11), ar("عضوي", "safety", S11),
  ar("موصى به", "endorsement"), ar("معتمد من الأطباء", "endorsement"),
  ar("موافق عليه", "endorsement"),
];

/** A professional's name used to back a product. */
export const MARKETING_ENDORSEMENT: readonly T[] = [
  ...cross,
  en("approved by doctors", "endorsement"),
  en("recommended by doctors", "endorsement"),
  en("recommended by paediatricians", "endorsement"),
  ar("معتمد من أطباء الأطفال", "endorsement"),
  ar("بموافقة طبيب", "endorsement"),
  ar("موصى به من الأطباء", "endorsement"),
  ar("موصى به من القابلات", "endorsement"),
  ar("طبيب معتمد", "endorsement"),
];

/** Wording that says a product lowers a risk. */
export const MARKETING_RISK_REDUCTION: readonly T[] = [
  en("reduces the risk", "risk-reduction", META),
  en("reduces risk", "risk-reduction", META),
  en("lowers the risk", "risk-reduction", META),
  en("lowers risk", "risk-reduction", META),
  en("helps prevent", "risk-reduction", META),
  en("protects against", "risk-reduction", META),
  en("risk free", "risk-reduction", META),
  ar("يقلل خطر", "risk-reduction", META),
  ar("يقلل من خطر", "risk-reduction", META),
  ar("يحمي من", "risk-reduction", META),
];

/** Words that show the buyer or the product is a baby or a child. */
export const MARKETING_CHILD_WORDS: readonly T[] = [
  "baby", "babies", "newborn", "newborns", "infant", "infants",
  "toddler", "toddlers", "child", "children", "kids", "cot", "crib",
  "nursery", "nappy", "nappies", "bassinet", "pram", "stroller",
].map((t) => en(t, "audience")).concat([
  "مولود", "رضيع", "طفل", "اطفال", "مهد", "حضانة",
].map((t) => ar(t, "audience")));

const ORDINAL_NEXT = new Set(["day", "days", "week", "weeks", "month",
  "months", "year", "years", "birthday", "birthdays", "trimester",
  "hours", "hour", "steps", "words", "teeth", "tooth"]);

/** True when "first" is an ordinal in a time span ("first weeks",
 * "first birthday") and not a claim to be the first: "the first" and
 * "first ever" stay claims. `end` is where the word ends in `text`. */
export function marketingOrdinalFirst(text: string, end: number): boolean {
  const next = text.slice(end).trim().split(/\s+/)[0] ?? "";
  return ORDINAL_NEXT.has(next.replace(/[^\p{L}]/gu, ""));
}

const INVITE = new Set(["know", "hear", "see", "get", "try", "learn",
  "read", "join", "receive", "enjoy", "find"]);

/** True when "first" tells where we began or invites ("the first one
 * we made", "our first basket", "be the first to know") and is no
 * claim to be first. "first ever" and "the first and only" stay
 * claims. `start` and `end` bound the word in `text`. */
export function marketingOriginFirst(text: string, start: number,
  end: number): boolean {
  const after = text.slice(end).trim().split(/\s+/);
  if (after[0] === "ever" || after[0] === "and") return false;
  const before = text.slice(0, start).trim().split(/\s+/);
  const b1 = before[before.length - 1], b2 = before[before.length - 2];
  if (b1 === "our" || b1 === "my") return true;
  if (b1 === "the" && after[0] === "one" && /^(we|i)$/.test(after[1] ?? ""))
    return true;
  return b1 === "the" && b2 === "be" && after[0] === "to"
    && INVITE.has(after[1] ?? "");
}
