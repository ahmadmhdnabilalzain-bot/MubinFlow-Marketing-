// After the client says "done": what is still wrong, in plain words, in
// the client's language. Each sentence says what we saw, what it must
// be, and what to do. A pass says so too.
import type { SiteCheck, SiteExpect } from "./check";
import type { Lang } from "./guide-types";

type P = { domain: string; type: string; found: string; want: string };
const T = {
  en: {
    pass: (p: P) => `Everything is right: ${p.domain} points at our host `
      + "and the site answers over HTTPS.",
    unread: "We could not read your domain's DNS just now. Please try "
      + "again in a few minutes.",
    none: (p: P) => `${p.domain} has no ${p.type} record yet. Add the `
      + "record from the guide and save it.",
    wrong: (p: P) => `The ${p.type} record for ${p.domain} still points `
      + `to ${p.found}. It must point to ${p.want}. Open that record, `
      + "change the value, and save.",
    wait: "Changes can take a few hours to reach everyone: please wait "
      + "and tell us again.",
    site: (p: P) => `The records are right, but https://${p.domain} does `
      + "not answer yet. We will look again shortly." },
  ar: {
    pass: (p: P) => `كل شيء سليم: ${p.domain} يشير إلى خادمنا والموقع `
      + "يعمل عبر HTTPS.",
    unread: "تعذّرت قراءة سجلات DNS لنطاقك الآن. يُرجى المحاولة بعد "
      + "دقائق.",
    none: (p: P) => `لا يوجد سجل ${p.type} للنطاق ${p.domain} بعد. أضف `
      + "السجل من الدليل ثم احفظه.",
    wrong: (p: P) => `سجل ${p.type} للنطاق ${p.domain} ما زال يشير إلى `
      + `${p.found}، والمطلوب أن يشير إلى ${p.want}. افتح هذا السجل `
      + "وغيّر القيمة ثم احفظ.",
    wait: "قد تستغرق التغييرات عدة ساعات لتصل إلى الجميع: يُرجى "
      + "الانتظار ثم إخبارنا مجددًا.",
    site: (p: P) => `السجلات صحيحة، لكن https://${p.domain} لا يعمل بعد. `
      + "سنفحص مرة أخرى قريبًا." },
};

/** The sentences the client reads; one per thing still wrong. */
export function marketingPlainProblems(
  c: SiteCheck, e: SiteExpect, lang: Lang,
): string[] {
  const t = T[lang];
  const p: P = { domain: e.domain, type: e.pointsAt.type,
    found: c.found.join(", "), want: e.pointsAt.content };
  if (c.passed) return [t.pass(p)];
  if (c.dnsError) return [t.unread];
  if (!c.dnsPointsAtHost) {
    return [c.found.length === 0 ? t.none(p) : t.wrong(p)];
  }
  return [t.site(p), t.wait];
}
