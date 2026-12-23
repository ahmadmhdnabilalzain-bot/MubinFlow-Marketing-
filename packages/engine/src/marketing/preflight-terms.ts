// The client's own terms (refund, returns, delivery, warranty) as
// evidence for the offers and policy gates. A piece whose guarantee,
// refund, delivery or warranty wording goes beyond the terms holds,
// naming both texts; such wording with no terms on record holds with
// "terms needed". Terms carry their source and the day they were read.
// Arabic wording is marked for the attested-usage check (LEDGER 4cx).
import { MARKETING_RUNAWAY_CHARS } from "@payroll/contract";
import { z } from "zod";
import { marketingPreflightDate, marketingPreflightScan }
  from "./preflight-common";
import type {
  MarketingPreflightFinding, MarketingPreflightTerm as T,
} from "./preflight-common";

const SRC = "skills/compliance/consumer-protection.md (own terms)";
const AR = `${SRC}; Arabic pending the attested-usage check (4cx)`;
const en = (term: string, topic: string): T =>
  ({ term, lang: "en", topic, source: SRC });
const ar = (term: string, topic: string): T =>
  ({ term, lang: "ar", topic, source: AR });

/** What the client's terms say, with where and when it was read. */
export const MarketingTermsRecord = z.strictObject({
  kind: z.enum(["refund", "returns", "delivery", "warranty"]),
  /** The words of the terms, as the client states them. */
  text: z.string().min(1).max(MARKETING_RUNAWAY_CHARS),
  source: z.string().min(1).max(MARKETING_RUNAWAY_CHARS),
  recordedOn: marketingPreflightDate,
  /** Refund or returns only for faulty goods. */
  faultyOnly: z.boolean().optional(),
  withinDays: z.number().int().positive().optional(),
  /** The slowest delivery the terms commit to, in days. */
  deliveryDays: z.number().int().min(0).optional(),
  freeDelivery: z.enum(["always", "conditional", "never"]).optional(),
  warrantyMonths: z.number().int().positive().optional(),
  lifetime: z.boolean().optional(),
});
export type MarketingTermsRecordType = z.infer<typeof MarketingTermsRecord>;
export const MARKETING_TERMS_MAX_AGE_DAYS = 365;

/** Wording that promises a refund whatever the reason. */
const ANY = "refund-any";
/** A bare "guarantee": a refund promise unless the sentence is a
 * stated warranty (a period, a maker, or the word warranty). */
const PLAIN = "guarantee-plain";
export const MARKETING_TERMS_WORDS: readonly T[] = [
  en("money back guarantee", ANY), en("satisfaction guarantee", ANY),
  en("satisfaction guaranteed", ANY), en("full refund", ANY),
  en("no questions asked", ANY), en("risk free", ANY),
  en("love it or your money back", ANY), en("money back", ANY),
  en("free returns", ANY), en("easy returns", ANY),
  en("refund", "refund"), en("refunds", "refund"),
  en("refundable", "refund"), en("returns", "returns"),
  en("return policy", "returns"), en("exchange", "returns"),
  en("exchanges", "returns"),
  en("delivery", "delivery"), en("delivered", "delivery"),
  en("shipping", "delivery"), en("next day", "delivery"),
  en("same day", "delivery"), en("warranty", "warranty"),
  en("lifetime guarantee", "warranty"),
  en("guarantee", PLAIN), en("guaranteed", PLAIN), ar("ضمان", PLAIN),
  ar("ضمان استرجاع المال", ANY), ar("ضمان استرداد الاموال", ANY),
  ar("ضمان الرضا", ANY), ar("استرداد كامل", ANY),
  ar("استرجاع كامل", ANY), ar("بدون اسئلة", ANY),
  ar("استرجاع مجاني", ANY), ar("استرداد", "refund"),
  ar("استرجاع المبلغ", "refund"), ar("استبدال", "returns"),
  ar("ارجاع", "returns"), ar("توصيل", "delivery"),
  ar("شحن", "delivery"), ar("ضمان لمدة", "warranty"),
  ar("كفالة", "warranty"), ar("ضمان مدى الحياة", "warranty"),
];

const WARRANTY_LIKE = new RegExp("\\bwarrant|manufacturer|\\d+\\s*"
  + "(?:year|yr|month)|\\b(?:one|two|three|five) (?:year|month)|lifetime"
  + "|كفاله|لمده|سنه|سنتين|شهر|مدى الحياه");

/** The few words around a hit (the comparable text has no
 * punctuation, so a sentence cannot be found). */
function nearby(text: string, start: number, end: number): string {
  const before = text.slice(0, start).trim().split(/\s+/).slice(-3);
  const after = text.slice(end).trim().split(/\s+/).slice(0, 4);
  return [...before, ...after].join(" ");
}

const QUOTE_MARK = new RegExp("(?:client material|from the client'?s "
  + "(?:own )?(?:material|site|page|website)|من مواد العميل)\\s*[:：-]"
  + "\\s*([^.!?\\n؟]*)[.!?؟]?", "giu");
const REPORTS = new RegExp("\\b(?:shows?|reads?|says?|displays?|carries"
  + "|states?)\\b|يظهر|يعرض|مكتوب|يقول", "iu");

/** Removes lines marked as a quote of the client's own material that
 * report what it shows ("Client material: the site shows a Money Back
 * Guarantee badge"): a report is evidence, not a promise we make. An
 * unmarked line, or a marked one that reports nothing, stays. */
export function marketingStripClientQuotes(raw: string): string {
  return raw.replace(QUOTE_MARK, (all, line: string) =>
    REPORTS.test(line) ? " " : all);
}

const KIND_OF: Record<string, string[]> = {
  [ANY]: ["refund", "returns"], refund: ["refund", "returns"],
  returns: ["returns", "refund"], delivery: ["delivery"],
  warranty: ["warranty"],
};
const quote = (s: string) => `"${s}"`;
const num = (s: string | undefined) => (s === undefined ? undefined
  : Number(s));

const DAYS = "(\\d+)(?:\\s*(?:to|~)?\\s*(\\d+))?\\s+"
  + "(?:business |working )?days?";
const D_A = new RegExp(`(?:deliver\\w*|shipp?\\w*|arriv\\w*)\\s+`
  + `(?:within|in)\\s+${DAYS}`);
const D_B = new RegExp(`${DAYS} (?:delivery|shipping)`);
const R_A = /(\d+)\s+days?\s+(?:money back|refund|returns?|guarantee)/;
const R_B = new RegExp("(?:refund|returns?|exchange)\\w*\\s+"
  + "(?:within|in|for|up to)\\s+(\\d+)\\s+days?");

/** Days a delivery promise commits to: the slowest figure, or 0 for
 * same day, 1 for next day. */
function deliveryPromise(text: string): number | undefined {
  if (/\bsame day\b/.test(text)) return 0;
  if (/\b(next day|24 hours|a day)\b/.test(text)) return 1;
  const m = D_A.exec(text) ?? D_B.exec(text);
  return m ? num(m[2] ?? m[1]) : undefined;
}

function refundDays(text: string): number | undefined {
  const m = R_A.exec(text) ?? R_B.exec(text);
  return m ? num(m[1]) : undefined;
}

const W_A = new RegExp("(\\d+)\\s*(year|yr|month)s?\\s+(?:\\w+\\s+)?"
  + "(?:warranty|guarantee)");
const W_B = new RegExp("(?:warranty|guarantee)\\s+(?:of|for)\\s+(\\d+)"
  + "\\s+(year|yr|month)s?");

function warrantyMonths(text: string): number | "life" | undefined {
  if (/\blifetime\b|مدى الحياه/.test(text)) return "life";
  const m = W_A.exec(text) ?? W_B.exec(text);
  return m ? Number(m[1]) * (m[2] === "month" ? 1 : 12) : undefined;
}

type Ctx = { text: string; excerpt: string; terms: MarketingTermsRecordType[] };
type Out = MarketingPreflightFinding[];

function beyond(o: Out, c: Ctx, t: MarketingTermsRecordType, why: string) {
  o.push({ rule: "promise-beyond-terms", source: SRC, reason:
    `The piece says ${quote(c.excerpt)}; the client's own terms `
    + `(${t.source}, ${t.recordedOn}) say ${quote(t.text)}. ${why}` });
}

function refundCheck(o: Out, c: Ctx, any: boolean) {
  const t = c.terms.find((x) => x.kind === "refund")
    ?? c.terms.find((x) => x.kind === "returns");
  if (t === undefined) return;
  const days = refundDays(c.text);
  if (any && t.faultyOnly === true) beyond(o, c, t,
    "The wording promises more than a faulty-items-only refund.");
  else if (days !== undefined && t.withinDays !== undefined
    && days > t.withinDays) beyond(o, c, t,
    `${days} days is longer than the ${t.withinDays} the terms allow.`);
}

function deliveryCheck(o: Out, c: Ctx) {
  const t = c.terms.find((x) => x.kind === "delivery");
  if (t === undefined) return;
  const days = deliveryPromise(c.text);
  if (days !== undefined && t.deliveryDays !== undefined
    && days < t.deliveryDays) beyond(o, c, t, "The promised delivery "
    + `is faster than the ${t.deliveryDays} days the terms commit to.`);
  const free = /\bfree (delivery|shipping)\b|توصيل مجاني|شحن مجاني/;
  if (free.test(c.text) && (t.freeDelivery === "never"
    || (t.freeDelivery === "conditional"
    && !/\b(over|above|from|orders|minimum|spend)\b|فوق|عند/
      .test(c.text)))) beyond(o, c, t,
    "Free delivery is not stated with the terms' condition.");
}

function warrantyCheck(o: Out, c: Ctx) {
  const t = c.terms.find((x) => x.kind === "warranty");
  if (t === undefined) return;
  const m = warrantyMonths(c.text);
  if (m === "life" && t.lifetime !== true) beyond(o, c, t,
    "A lifetime promise is longer than the terms give.");
  else if (typeof m === "number" && t.warrantyMonths !== undefined
    && m > t.warrantyMonths) beyond(o, c, t,
    `${m} months is longer than the ${t.warrantyMonths} the terms give.`);
}

/** The terms check for the kinds a gate speaks for. The text is the
 * comparable text; `terms` is whatever the caller gave. Bad records and
 * old ones are reported, never read as evidence. */
export function marketingPreflightTermsCheck(text: string, today: string,
  terms: unknown, kinds: readonly string[]): Out {
  const o: Out = [];
  const list = Array.isArray(terms) ? terms : [];
  const good: MarketingTermsRecordType[] = [];
  for (const raw of list) {
    const p = MarketingTermsRecord.safeParse(raw);
    if (!p.success || p.data.recordedOn > today) o.push({
      rule: "terms-record-invalid", source: SRC, reason: "A terms record "
      + "has no source or date, or is dated after today, so it is no "
      + "evidence." });
    else {
      good.push(p.data);
      const age = (Date.parse(today) - Date.parse(p.data.recordedOn))
        / 86400000;
      if (age > MARKETING_TERMS_MAX_AGE_DAYS) o.push({ rule:
        "terms-out-of-date", source: SRC, reason: `The ${p.data.kind} `
        + `terms were read on ${p.data.recordedOn}; a blind reader re-reads `
        + "them and rules that they still stand." });
    }
  }
  const seen = new Set<string>();
  for (const hit of marketingPreflightScan(text, MARKETING_TERMS_WORDS)) {
    let topic = hit.entry.topic;
    if (topic === PLAIN) topic = WARRANTY_LIKE.test(nearby(text,
      hit.place.start, hit.place.end)) ? "warranty" : ANY;
    const need = KIND_OF[topic] ?? [];
    if (!need.some((k) => kinds.includes(k))) continue;
    const c: Ctx = { text, excerpt: hit.place.excerpt, terms: good };
    if (!good.some((t) => need.includes(t.kind))) {
      const key = `n${need.includes("refund") ? "money" : need[0]}`;
      if (seen.has(key)) continue;
      seen.add(key);
      o.push({ rule: "terms-needed", source: SRC, place: hit.place,
        reason: `The piece says ${quote(hit.place.excerpt)} and no `
        + `${need[0]} terms from the client are on record (source and `
        + "date): terms needed." });
      continue;
    }
    if (seen.has(topic)) continue;
    seen.add(topic);
    if (topic === ANY || topic === "refund" || topic === "returns")
      refundCheck(o, c, topic === ANY);
    else if (topic === "delivery") deliveryCheck(o, c);
    else warrantyCheck(o, c);
  }
  return o;
}
