// The change set of the search and AI-visibility order (LEDGER 4rw):
// what the audit found, written as changes for the client's site in
// English and Arabic, ranked by impact, in four sections. The words are
// the client store's group `search` (LEDGER 4me): its Arabic is shown
// only once the group's gate record passes, and until then the English
// stands in its place. Pure: it fetches and writes nothing.
import {
  marketingClientArabicLines, marketingClientArabicShown,
  marketingClientLine, marketingClientLineHeld, type MarketingLang,
} from "@payroll/contract";
import { languagesOf } from "../../../tools/lib/social-languages.mjs";
import held from "../../../org/client-arabic/held.json";
import {
  SECTIONS, sectionOf, type Section,
} from "../../site-audit/src/sections";

export type Words = { en: string; ar: string };
export type Level = "high" | "medium" | "low";

/** A finding as the audits give it: the site audit's, or the AI
 * readiness reading's (fix, check and note are high, medium and low). */
export type FindingIn = { id: string; level: Level; owner: string;
  count: number; evidence: { url: string; element?: string;
    value?: string }[] };

export type ChangeItem = { id: string; section: Section; level: Level;
  owner: string; title: Words; fix: Words; count: number;
  evidence: { url: string; element?: string; value?: string }[] };

export type Approval = { seat: string; verdict: "approved" | "returned";
  at: string; notes: string[] };

/** A page the client's site lacks and should have written (SEO-L2):
 * one for each area of the UAE served and one for each goal. `needs`
 * names the store lines it is written from (all must have Arabic). */
export type PageToWrite = { id: string; kind: "area" | "goal";
  key: string; title: Words; fix: Words; needs: string[] };

export type ChangeSet = { site: string; at: string; items: ChangeItem[];
  pages?: PageToWrite[]; arabicShown: boolean; approval?: Approval;
  /** A line was rewritten: its Arabic has not passed the gate. */
  arabicRewritten?: boolean;
  /** The client's answer (5bf): what is delivered, and nothing else. */
  languages: MarketingLang[] };

/** What the client's search form said: sector, UAE areas, goals. */
export type BriefIn = { sector: string; areas: string[]; goals: string[];
  /** Who the pages are written for and why the client is stronger, as
   * the lines of the client's positioning (4zd). */
  positioning?: string[] };

const WEIGHT: Record<Level, number> = { high: 3, medium: 2, low: 1 };

/** The readiness levels of the AI reading as impact levels. */
export const levelOfGeo = (l: "fix" | "check" | "note"): Level =>
  l === "fix" ? "high" : l === "check" ? "medium" : "low";

/** The ids the store holds words for. */
const store = () => marketingClientArabicLines("search");
const hasWords = (id: string) => {
  const have = new Set(store().map((l) => l.id));
  return [`title.${id}`, `fix.${id}`].every((k) =>
    have.has(`client.search.${k}`)
    || marketingClientLineHeld(`search.${k}`));
};

/** The id the store uses for a finding: an `ai-crawler-*` state other
 * than blocked or partly has no own words and is not an item. */
const wordsId = (id: string) => id;

const line = (id: string, vars = {}): Words =>
  marketingClientLine(`search.${id}`, vars);

const hasLine = (id: string) =>
  store().some((l) => l.id === `client.search.${id}`);

/** One line with its own names in each language: the Arabic is the
 * gated Arabic once the group passes, else the English (4me). */
export function named(id: string,
  vars: (l: "en" | "ar") => Record<string, string>): Words {
  const en = marketingClientLine(`search.${id}`, vars("en")).en;
  const shown = marketingClientArabicShown("search");
  return { en, ar: shown ? marketingClientLine(`search.${id}`,
    vars("ar")).ar : en };
}

/** The pages to write, from the form: for each area a page for the
 * sector there, for each goal the page that serves it. A choice the
 * store has no words for is left out, never guessed. */
export function pagesOf(b: BriefIn): PageToWrite[] {
  const out: PageToWrite[] = [];
  const sec = `form.sector.${b.sector}`;
  if (hasLine(sec) && hasLine("pages.area.title")) {
    for (const a of b.areas) {
      const area = `form.area.${a}`;
      if (!hasLine(area)) continue;
      const v = (l: "en" | "ar") => ({ sector: line(sec)[l],
        area: line(area)[l] });
      out.push({ id: `area-${a}`, kind: "area", key: a,
        title: named("pages.area.title", v), fix: named("pages.area.fix",
          v), needs: ["pages.area.title", "pages.area.fix", sec, area] });
    }
  }
  for (const g of b.goals) {
    const t = `pages.goal.${g}.title`;
    if (!hasLine(t) || !hasLine(`pages.goal.${g}.fix`)) continue;
    out.push({ id: `goal-${g}`, kind: "goal", key: g, title: line(t),
      fix: line(`pages.goal.${g}.fix`), needs: [t, `pages.goal.${g}.fix`] });
  }
  return out;
}

/** The change set from the findings; one item per finding id, the most
 * impact first, then the most places, then the id (a stable order).
 * With the client's form it also lists the pages to write. */
export function changeSetOf(site: string, at: string,
  findings: FindingIn[], brief: BriefIn | undefined,
  languages: MarketingLang[] | undefined): ChangeSet {
  const chosen = languagesOf({ languages });
  const seen = new Set<string>();
  const items: ChangeItem[] = [];
  for (const f of findings) {
    if (seen.has(f.id) || !hasWords(wordsId(f.id))) continue;
    seen.add(f.id);
    items.push({ id: f.id, section: sectionOf(f.id), level: f.level,
      owner: f.owner, title: line(`title.${f.id}`),
      fix: line(`fix.${f.id}`), count: f.count,
      evidence: f.evidence.slice(0, 5) });
  }
  items.sort((a, b) => WEIGHT[b.level] - WEIGHT[a.level]
    || b.count - a.count || a.id.localeCompare(b.id));
  const pages = brief ? pagesOf(brief) : [];
  return { site, at, items, ...(pages.length ? { pages } : {}),
    arabicShown: marketingClientArabicShown("search"),
    languages: chosen };
}

/** The findings no words exist for: they would be silently dropped. */
export const unwritten = (findings: FindingIn[]): string[] =>
  [...new Set(findings.map((f) => f.id))].filter((id) =>
    !hasWords(wordsId(id)));

const ARABIC = /[\u0600-\u06FF]/;

/** Whether an order in Arabic only can be written whole today: both
 * groups passed the gate and none of the order's words is still held. */
const HELD = /^(title|fix|themes|geo)\./;
export const arabicAloneReady = (): boolean =>
  marketingClientArabicShown("search")
  && marketingClientArabicShown("search-weekly")
  && !Object.keys(held.lines.search).some((k) => HELD.test(k));

/** True when the client chose Arabic and a line of the set has none
 * that passed the gate: English never stands in unsaid (4er, 4me). */
export function arabicUnshown(s: ChangeSet): boolean {
  if (!s.languages.includes("ar")) return false;
  const keys = [...s.items.flatMap((i) => [`search.title.${i.id}`,
    `search.fix.${i.id}`]), ...(s.pages ?? []).flatMap((p) =>
    p.needs.map((n) => `search.${n}`))];
  return !s.arabicShown || s.arabicRewritten === true
    || keys.some(marketingClientLineHeld);
}

/** Why a change set is not ready for the approving seat; [] when it is.
 * Every item has words in each chosen language, in a section, with
 * evidence; none is empty. An order in Arabic only never carries an
 * English stand-in. */
export function setProblems(s: ChangeSet): string[] {
  const out: string[] = [];
  const langs = languagesOf(s);
  const en = langs.includes("en"), ar = langs.includes("ar");
  const alone = ar && !en;
  if (s.items.length === 0 && (s.pages ?? []).length === 0) {
    out.push("the change set has no change");
  }
  if (alone && !s.arabicShown) {
    out.push("the Arabic words have not passed their gate yet");
  }
  const arabic = new Map(store().map((l) => [l.id, l.ar]));
  for (const i of s.items) {
    const at = `change ${i.id}`;
    if (!SECTIONS.includes(i.section)) out.push(`${at}: no section`);
    if (en && (i.title.en.trim() === "" || i.fix.en.trim() === "")) {
      out.push(`${at}: English is empty`);
    }
    for (const k of ar ? ["title", "fix"] : []) {
      // a held line is English in both languages until its gate run
      const held = marketingClientLineHeld(`search.${k}.${i.id}`);
      if (held && alone) {
        out.push(`${at}: the Arabic ${k} is not yet written`);
      } else if (!held
        && !ARABIC.test(arabic.get(`client.search.${k}.${i.id}`) ?? "")) {
        out.push(`${at}: the Arabic ${k} is missing in the store`);
      }
    }
    if (i.evidence.length === 0 && i.section !== "geo") {
      out.push(`${at}: no place where it was seen`);
    }
  }
  return [...out, ...pageProblems(s.pages ?? [], langs)];
}

function pageProblems(pages: PageToWrite[], langs: MarketingLang[]) {
  const out: string[] = [];
  const arabic = new Map(store().map((l) => [l.id, l.ar]));
  for (const p of pages) {
    const lost = langs.includes("ar") ? p.needs.filter((n) => !ARABIC.test(
      arabic.get(`client.search.${n}`) ?? "")) : [];
    if (langs.includes("en")
      && (p.title.en.trim() === "" || p.fix.en.trim() === "")) {
      out.push(`page ${p.id}: English is empty`);
    }
    if (lost.length > 0) out.push(`page ${p.id}: the Arabic of `
      + `${lost.join(", ")} is missing in the store`);
  }
  return out;
}

/** A value without the words of a language the client did not choose:
 * every `en`/`ar` key of the others is left out. */
export function onlyChosen<T>(v: T, langs: readonly string[]): T {
  if (Array.isArray(v)) return v.map((x) => onlyChosen(x, langs)) as T;
  if (!v || typeof v !== "object") return v;
  return Object.fromEntries(Object.entries(v)
    .filter(([k]) => !["en", "ar"].includes(k) || langs.includes(k))
    .map(([k, x]) => [k, onlyChosen(x, langs)])) as T;
}

/** The pack's files without any sheet or words of a language the client
 * did not choose. */
export function inLanguages(files: Record<string, string>,
  langs: readonly string[]): Record<string, string> {
  return Object.fromEntries(Object.entries(files).flatMap(([n, t]) => {
    const sheet = /\.(en|ar)\.md$/.exec(n)?.[1];
    if (sheet && !langs.includes(sheet)) return [];
    if (!n.endsWith(".json")) return [[n, t]];
    return [[n, JSON.stringify(onlyChosen(JSON.parse(t), langs), null, 2)
      + "\n"]];
  }));
}

/** The pack's files: the change set in the chosen languages, the guide,
 * and the summary; with `geo` (made from pages the audit read) the four
 * AI-visibility files under geo/. We guide; we do not host or sell
 * domains (LEDGER 4rz). */
export function packFiles(s: ChangeSet,
  geo: Record<string, string> = {}): Record<string, string> {
  const files: Record<string, string> = {};
  const langs = languagesOf(s);
  for (const lang of langs) {
    const ws = (id: string) => line(id)[lang];
    const head = [`# ${ws("set.title")}`, "", ws("set.lead"), "",
      `${s.site} · ${s.at}`, ""];
    const body = SECTIONS.flatMap((sec) => {
      const its = s.items.filter((i) => i.section === sec);
      if (its.length === 0) return [];
      return [`## ${ws(`sec.${sec}`)}`, "", ...its.flatMap((i, n) => [
        `${n + 1}. **${i.title[lang]}** (${ws(`level.${i.level}`)}, `
        + `${ws(`owner.${i.owner}`)})`, `   ${i.fix[lang]}`,
        ...i.evidence.map((e) => `   - ${e.url}${e.value ? ` ${e.value}`
          : ""}`), ""])];
    });
    const pages = s.pages ?? [];
    const write = pages.length === 0 ? [] : [`## ${ws("pages.title")}`, "",
      ws("pages.lead"), "", ...pages.flatMap((p, n) => [
        `${n + 1}. **${p.title[lang]}**`, `   ${p.fix[lang]}`, ""])];
    files[`change-set.${lang}.md`] = [...head, ...body, ...write]
      .join("\n");
    const guide = [`# ${ws("guide.title")}`, "", ws("guide.intro"), "",
      ...[...s.items, ...pages].map((i, n) => `${n + 1}. ${
        i.title[lang]}: ${ws("guide.step")}`), "", ws("guide.verify"), ""];
    files[`guide.${lang}.md`] = guide.join("\n");
  }
  files["change-set.json"] = JSON.stringify(onlyChosen(s, langs), null, 2)
    + "\n";
  Object.assign(files, geo);
  const ro = line("pack.readme");
  const both = (name: string) => langs.map((l) => `${name}.${l}.md`)
    .join(", ");
  files["README.md"] = [...langs.map((l) => ro[l]), "",
    `- ${both("change-set")}`, `- ${both("guide")}`, "- change-set.json",
    ...Object.keys(geo).map((n) => `- ${n}`), ""].join("\n");
  return files;
}
