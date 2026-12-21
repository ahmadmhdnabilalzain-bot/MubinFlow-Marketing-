// The Arabic edition of the guide: the fixed words of the pages, set
// right to left. The words live in the client Arabic store (group
// `brand-guide`, LEDGER 4me): the Arabic is shown only once the group
// has a passing gate record, and until then the page text stays
// English. The brand's own story and values are shown as the designer
// signed them. A page text with no entry stays English, and a test
// lists any such text, so none slips through.
import { marketingClientArabicLines, marketingClientLine,
  type MarketingClientVars } from "@payroll/contract";

const G = "brand-guide";
const ids = (prefix: string) => marketingClientArabicLines(G)
  .filter((l) => l.id.startsWith(`client.${G}.${prefix}`));
const key = (id: string) => id.slice(`client.${G}.`.length);
const line = (id: string, v: MarketingClientVars = {}): string =>
  marketingClientLine(`${G}.${id}`, v).ar;
const table = (prefix: string, strip = ""): Record<string, string> =>
  Object.fromEntries(ids(prefix).map((l) => [
    strip && l.en.startsWith(strip) ? l.en.slice(strip.length) : l.en,
    line(key(l.id))]));

/** English page text -> its Arabic (the English while not gated). */
const T: Record<string, string> = { Aa: "Aa", ...table("t") };
const MISUSE = table("m-", "Do not ");
const LK = table("k-");
const VAR = table("v-");

/** Pattern rules for sentences that carry numbers or names. */
const RULES: [RegExp, (m: RegExpExecArray) => string][] = [
  [/^(.*): one mark, one palette, one voice$/,
    (m) => line("r-one-mark", { a: m[1]! })],
  [new RegExp("^The mark is built on a (\\d+)-unit grid, so it can be " +
    "redrawn at any size without losing its proportions\\. Everything in " +
    "these pages follows from it\\.$"),
    (m) => line("r-grid", { a: m[1]! })],
  [new RegExp("^Keep (\\S+)x clear on every side\\. x is (\\S+)% of the " +
    "mark's height \\((\\S+) units on this artboard\\)\\.$"),
    (m) => line("r-keep", { a: m[1]!, b: m[2]!, c: m[3]! })],
  [/^(\d+) mm wide$/, (m) => line("r-mm", { a: m[1]! })],
  [/^(\d+) px wide$/, (m) => line("r-px-wide", { a: m[1]! })],
  [/^(\d+) px$/, (m) => line("r-px", { a: m[1]! })],
  [/^(text|large-text|graphic); needs (\S+):1$/,
    (m) => line(`r-contrast-${m[1]}`, { a: m[2]! })],
  [new RegExp("^(.*) (mark|horizontal|stacked|arabic|bilingual) " +
    "\\((colour|reversed|one-colour|black)\\)$"),
    (m) => line("r-lockup", { a: m[1]!, k: LK[m[2]!]!, v: VAR[m[3]!]! })],
  [/^(.*) brand device, (tile|crop|orbit)$/,
    (m) => line("r-device", { a: m[1]!, k: line(`d-${m[2]}`) })],
  [/^(.*): brand guide$/, (m) => line("r-guide", { a: m[1]! })],
  [/^Do not (.+)$/, (m) => MISUSE[m[1]!] ?? m[0]],
  [/^(.+) on (.+)$/, (m) => line("r-on", { a: m[1]!, b: m[2]! })],
  [/^Headings and body\. (.+)$/, (m) => line("r-headings", { a: m[1]! })],
];

export function arabize(html: string): string {
  const one = (raw: string): string => {
    const t = raw.trim();
    if (!t) return raw;
    const hit = T[t] ?? RULES.map(([re, f]) => { const m = re.exec(t);
      return m ? f(m) : undefined; }).find(Boolean);
    return hit ? raw.replace(t, hit) : raw;
  };
  return html.replace(/>([^<>]+)</g, (_m, t: string) => `>${one(t)}<`)
    .replace(/aria-label="([^"]*)"/g, (_m, t: string) =>
      `aria-label="${one(t)}"`);
}

/** Text nodes still in Latin letters after translation, for the test.
 * Names the designer signed (brand, colours) and font names are proper
 * nouns and are passed in `keep`. */
export function leftovers(html: string, keep: string[] = []): string[] {
  const out: string[] = [];
  const body = html.replace(/<style[\s\S]*?<\/style>/g, "");
  const proper = [...keep, "CMYK", "RGB", "AA", "SIL Open Font License 1.1",
    "Inter", "Noto Sans Arabic", "Bold", "Aa"];
  for (const m of body.matchAll(/>([^<>]+)</g)) {
    let t = m[1]!.replace(/&amp;/g, "&");
    for (const k of proper) t = t.split(k).join(" ");
    t = t.replace(/\b(on|[A-Za-z]{13})\b/g, " ");
    if (/[A-Za-z]{3,}/.test(t)) out.push(m[1]!.trim());
  }
  return [...new Set(out)];
}
