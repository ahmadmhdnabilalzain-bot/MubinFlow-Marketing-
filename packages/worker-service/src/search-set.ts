// The change set of the search and AI-visibility order (LEDGER 4rw):
// what the audit found, written as changes for the client's site in
// English and Arabic, ranked by impact, in four sections. The words are
// the client store's group `search` (LEDGER 4me): its Arabic is shown
// only once the group's gate record passes, and until then the English
// stands in its place. Pure: it fetches and writes nothing.
import {
  marketingClientArabicLines, marketingClientArabicShown,
  marketingClientLine, marketingClientLineHeld,
} from "@payroll/contract";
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
  pages?: PageToWrite[]; arabicShown: boolean; approval?: Approval };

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
  findings: FindingIn[], brief?: BriefIn): ChangeSet {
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
    arabicShown: marketingClientArabicShown("search") };
}

/** The findings no words exist for: they would be silently dropped. */
export const unwritten = (findings: FindingIn[]): string[] =>
  [...new Set(findings.map((f) => f.id))].filter((id) =>
    !hasWords(wordsId(id)));

const ARABIC = /[\u0600-\u06FF]/;

/** Why a change set is not ready for the approving seat; [] when it is.
 * Every item has English and Arabic words in the store, in a section,
 * with evidence; none is empty. */
export function setProblems(s: ChangeSet): string[] {
  const out: string[] = [];
  if (s.items.length === 0 && (s.pages ?? []).length === 0) {
    out.push("the change set has no change");
  }
  const arabic = new Map(store().map((l) => [l.id, l.ar]));
  for (const i of s.items) {
    const at = `change ${i.id}`;
    if (!SECTIONS.includes(i.section)) out.push(`${at}: no section`);
    if (i.title.en.trim() === "" || i.fix.en.trim() === "") {
      out.push(`${at}: English is empty`);
    }
    for (const k of ["title", "fix"]) {
      // a held line is English in both languages until its gate run
      if (!marketingClientLineHeld(`search.${k}.${i.id}`)
        && !ARABIC.test(arabic.get(`client.search.${k}.${i.id}`) ?? "")) {
        out.push(`${at}: the Arabic ${k} is missing in the store`);
      }
    }
    if (i.evidence.length === 0 && i.section !== "geo") {
      out.push(`${at}: no place where it was seen`);
    }
  }
  for (const p of s.pages ?? []) {
    const lost = p.needs.filter((n) => !ARABIC.test(arabic.get(
      `client.search.${n}`) ?? ""));
    if (p.title.en.trim() === "" || p.fix.en.trim() === "") {
      out.push(`page ${p.id}: English is empty`);
    }
    if (lost.length > 0) out.push(`page ${p.id}: the Arabic of `
      + `${lost.join(", ")} is missing in the store`);
  }
  return out;
}

/** The pack's files: the change set in both languages, the guide, and
 * the summary; with `geo` (made from pages the audit read) the four
 * AI-visibility files under geo/. We guide; we do not host or sell
 * domains (LEDGER 4rz). */
export function packFiles(s: ChangeSet,
  geo: Record<string, string> = {}): Record<string, string> {
  const files: Record<string, string> = {};
  for (const lang of ["en", "ar"] as const) {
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
  files["change-set.json"] = JSON.stringify(s, null, 2) + "\n";
  Object.assign(files, geo);
  const ro = line("pack.readme");
  files["README.md"] = [ro.en, ro.ar, "",
    "- change-set.en.md, change-set.ar.md", "- guide.en.md, guide.ar.md",
    "- change-set.json", ...Object.keys(geo).map((n) => `- ${n}`), ""]
    .join("\n");
  return files;
}
