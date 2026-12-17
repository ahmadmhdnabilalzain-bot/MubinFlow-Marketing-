// What makes a guide plain enough for the least technical client
// (LEDGER 4nf): short sentences, one action to a step, a term explained
// where it first appears, and a picture of the screen wherever we have
// one. Run on the text as written (placeholders still in it).
import type { Guide, Lang } from "./guide-types";

export const PLAIN_MAX_WORDS = 15;

/** What is known of the pictures: which exist, which steps have none. */
export type PlainScreens = {
  /** True when the masked picture (with that red box) exists. */
  has: (screen: string, mark?: string) => boolean;
  /** Screens with a base picture. */
  screens: readonly string[];
  /** Steps (guide.step) that have no screen by design. */
  textOnly: readonly string[];
};

const VERBS = "click|choose|type|open|log|enter|tell|leave|select|press"
  + "|send|scroll"
  + "|stop|go|sign|use|add|save|copy|paste|pick";
const ACTION: Record<Lang, RegExp> = {
  en: new RegExp(`^(${VERBS})\\b`, "i"),
  ar: /^[وف]?(اضغط|اختر|اكتب|افتح|سجّل|أدخل|أخبرنا|اترك|توقف|مرّر)$/,
};
const CLAUSE: Record<Lang, RegExp> = {
  en: /,\s*|\s+(?:then|and)\s+/i, ar: /،\s*|\s+/ };
type Term = { name: string; re: Record<Lang, RegExp>;
  def: Record<Lang, RegExp> };
const AR = "[\\u0621-\\u064A]";
const T = (name: string, en: string, ar: string): Term => ({ name,
  re: { en: new RegExp(en, "i"), ar: new RegExp(ar) },
  def: { en: new RegExp(`(?:${en})\\s+(?:means|is|are)\\b`, "i"),
    ar: new RegExp(`(?:${ar}).*(?:يعني|هو|هي)`) } });
/** Words a first-time reader may not know. */
export const PLAIN_TERMS: readonly Term[] = [
  T("record", "\\brecords?\\b", `سجلات|(?<!${AR})سجل(?!${AR})`),
  T("DNS", "\\bDNS\\b", "\\bDNS\\b"),
  T("TTL", "\\bTTL\\b", "\\bTTL\\b"),
  T("CNAME", "\\bCNAME\\b", "\\bCNAME\\b"),
  T("IP address", "\\bIP address", "\\bIP\\b"),
  T("proxy", "\\bproxy\\b", "\\bproxy\\b"),
  T("name server", "\\bname ?servers?\\b", "\\bname ?server"),
  T("zone", "\\bzone\\b", "\\bzone\\b"),
];

/** The sentences of a text, split after . ! ? or the Arabic ؟. */
export const sentencesOf = (t: string) => t.split(/(?<=[.!?؟])\s+/)
  .map((s) => s.trim()).filter(Boolean);
const words = (s: string) => s.split(/\s+/).filter(Boolean).length;
/** The text without what is quoted: the names the screen shows. */
const unquoted = (t: string) => t.replace(/"[^"]*"/g, " ")
  .replace(/«[^»]*»/g, " ");

/** How many actions a step asks for. */
export function actionsIn(text: string, lang: Lang): number {
  let n = 0;
  for (const sent of sentencesOf(unquoted(text))) {
    const parts = sent.split(CLAUSE[lang]).filter(Boolean);
    n += parts.filter((p) => ACTION[lang].test(
      p.trim().replace(/^(then|and)\s+/i, ""))).length;
  }
  return n;
}

/** Why this step is not plain; [] when it is. */
export function stepProblems(text: string, lang: Lang): string[] {
  const out: string[] = [];
  for (const s of sentencesOf(text)) {
    if (words(s) > PLAIN_MAX_WORDS) out.push(`over ${PLAIN_MAX_WORDS} words: `
      + `${s.slice(0, 40)}`);
  }
  if (actionsIn(text, lang) > 1) out.push("more than one action");
  return out;
}

/** Why this guide is not plain, in one language; [] when it is. */
export function marketingPlainProblems(
  g: Guide, lang: Lang, k: PlainScreens,
): string[] {
  const out: string[] = [];
  const seen = new Set<string>();
  for (const s of g.steps) {
    const id = `${g.id}.${s.id}`;
    const t = s.text[lang];
    out.push(...[...stepProblems(t, lang), ...(s.rootText
      ? stepProblems(s.rootText[lang], lang) : [])].map((p) => `${id}: ${p}`));
    for (const term of PLAIN_TERMS) {
      if (seen.has(term.name) || !term.re[lang].test(unquoted(t))) continue;
      seen.add(term.name);
      if (!sentencesOf(t).some((x) => term.def[lang].test(x))) {
        out.push(`${id}: "${term.name}" is used before it is explained`);
      }
    }
    out.push(...pictureProblems(g, s, k).map((p) => `${id}: ${p}`));
  }
  const used = new Set(g.steps.map((s) => s.pic?.screen));
  for (const sc of k.screens.filter((x) => x.startsWith(`${g.id}.`))) {
    if (!used.has(sc)) out.push(`${sc}: a picture no step shows`);
  }
  return out;
}

type Step = Guide["steps"][number];
function pictureProblems(g: Guide, s: Step, k: PlainScreens) {
  const id = `${g.id}.${s.id}`;
  if (!s.pic) return k.screens.includes(id)
    ? ["its screen exists but the step does not show it"]
    : k.textOnly.includes(id) ? []
      : ["no screen, and not listed as text only"];
  if (!s.pic.mark) return ["a picture without a red box"];
  return k.has(s.pic.screen, s.pic.mark) ? []
    : [`no masked picture ${s.pic.screen} with ${s.pic.mark}`];
}
