// After the client says "done": what is still wrong, in plain words, in
// the client's language. Each sentence says what we saw, what it must
// be, and what to do. A pass says so too. Arabic is served only when
// the review record of its sentences passes (LEDGER 4me); otherwise
// the English sentences come, after one Arabic line that says the
// Arabic version is being prepared.
import { marketingArabicRecordPasses, type MarketingArabicLine }
  from "@payroll/marketing-arabic-gate/record";
import type { SiteCheck, SiteExpect } from "./check";
import {
  HOLDING_LINES, marketingCommonServed, type ArabicRecords,
} from "./guide-arabic";
import { MARKETING_ARABIC_RECORDS } from "./guide-records";
import type { Lang } from "./guide-types";

type P = { domain: string; type: string; found: string; want: string };
type Key = "pass" | "unread" | "none" | "wrong" | "wait" | "site";
const EN: Record<Key, string | ((p: P) => string)> = {
  pass: (p) => `Everything is right: ${p.domain} points at our host `
    + "and the site answers over HTTPS.",
  unread: "We could not read your domain's DNS just now. Please try "
    + "again in a few minutes.",
  none: (p) => `${p.domain} has no ${p.type} record yet. Add the `
    + "record from the guide and save it.",
  wrong: (p) => `The ${p.type} record for ${p.domain} still points `
    + `to ${p.found}. It must point to ${p.want}. Open that record, `
    + "change the value, and save.",
  wait: "Changes can take a few hours to reach everyone: please wait "
    + "and tell us again.",
  site: (p) => `The records are right, but https://${p.domain} does `
    + "not answer yet. We will look again shortly." };
/** The Arabic sentences, with {domain} {type} {found} {want} to fill. */
const AR: Record<Key, string> = {
  pass: "كل شيء سليم: {domain} يشير إلى خادمنا والموقع يعمل عبر HTTPS.",
  unread: "تعذّرت قراءة سجلات DNS لنطاقك الآن. يُرجى المحاولة بعد دقائق.",
  none: "لا يوجد سجل {type} للنطاق {domain} بعد. أضف السجل من الدليل "
    + "ثم احفظه.",
  wrong: "سجل {type} للنطاق {domain} ما زال يشير إلى {found}، والمطلوب "
    + "أن يشير إلى {want}. افتح هذا السجل وغيّر القيمة ثم احفظ.",
  wait: "قد تستغرق التغييرات عدة ساعات لتصل إلى الجميع: يُرجى الانتظار "
    + "ثم إخبارنا مجددًا.",
  site: "السجلات صحيحة، لكن https://{domain} لا يعمل بعد. سنفحص مرة "
    + "أخرى قريبًا." };

const SLOTS: P = { domain: "{domain}", type: "{type}", found: "{found}",
  want: "{want}" };
const en = (k: Key, p: P) => { const t = EN[k]; return typeof t === "string"
  ? t : t(p); };
const fillAr = (k: Key, p: P) => AR[k].replace(/\{(\w+)\}/g,
  (_, n: string) => p[n as keyof P]);

/** The Arabic sentences, each with its English, for review. */
export function marketingPlainArabicLines(): MarketingArabicLine[] {
  return (Object.keys(AR) as Key[]).map((k) => ({ id: `plain.${k}`,
    ar: AR[k], en: en(k, SLOTS) }));
}

/** The sentences the client reads; one per thing still wrong. */
export function marketingPlainProblems(
  c: SiteCheck, e: SiteExpect, lang: Lang,
  recs: ArabicRecords = MARKETING_ARABIC_RECORDS,
): string[] {
  const p: P = { domain: e.domain, type: e.pointsAt.type,
    found: c.found.join(", "), want: e.pointsAt.content };
  const keys: Key[] = c.passed ? ["pass"] : c.dnsError ? ["unread"]
    : !c.dnsPointsAtHost ? [c.found.length === 0 ? "none" : "wrong"]
      : ["site", "wait"];
  const served = lang === "ar" && marketingCommonServed(recs)
    && marketingArabicRecordPasses(recs["plain"],
      marketingPlainArabicLines());
  if (served) return keys.map((k) => fillAr(k, p));
  const english = keys.map((k) => en(k, p));
  return lang === "ar" && marketingCommonServed(recs)
    ? [HOLDING_LINES.plain.ar, ...english] : english;
}
