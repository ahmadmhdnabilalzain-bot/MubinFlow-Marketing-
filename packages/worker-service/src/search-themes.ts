// Keyword themes and content briefs for the search order (S10, S11).
// Terms come from what the order already holds: the client's own
// pages (what the audit read), the areas of the form, the sector pack
// (the gated `sectors` and `cities` groups of the client store, 4me),
// and the audit's findings. Every word of a term, in both languages,
// is a store line: code holds no Arabic of its own. No volume, rank or
// difficulty number is made: none was measured, and the files say so.
import {
  marketingClientArabicLines, marketingClientShownLines,
  marketingClientArabicShown,
  marketingClientLine,
} from "@payroll/contract";
import { named, type BriefIn, type FindingIn, type Words }
  from "./search-set";
import { pageWords, themeTypes } from "./search-theme-types";

/** One keyword in both languages. A term read from a page of the
 * client has one language only: the other side stays null, never a
 * guess. `from` says where it came from. */
export type Term = { en: string | null; ar: string | null;
  source: "sector" | "area" | "page"; from: string };

/** The brief of one theme: where the page lives, what it is for, and
 * what the audit already saw on it. */
export type ThemeBrief = {
  target: { kind: "existing"; url: string } | { kind: "new" };
  head: Term; areas: Term[];
  goals: { id: string; title: Words; fix: Words }[];
  issues: { id: string; title: Words }[];
};

export type Theme = { id: string; basis: "pages" | "sector pack";
  title: Words; terms: Term[]; brief: ThemeBrief };

export type ThemeSet = { site: string; at: string;
  volume: "no volume data"; arabicShown: boolean; themes: Theme[];
  note?: string; writeFor?: string[] };

export const MIN_TERMS = 10;
const store = () => new Set(marketingClientShownLines("search")
  .map((l) => l.id));
const has = (id: string) => store().has(`client.search.${id}`);
const sector = (id: string): Words => marketingClientLine(`sectors.${id}`);
const plain = (s: string) => s.replace(/:\s*/g, " ").toLowerCase();

const sectorTerm = (id: string): Term => {
  const w = sector(id);
  return { en: plain(w.en), ar: w.ar, source: "sector",
    from: `sectors.${id}` };
};

/** The places a theme reaches: the form's areas first, then the
 * cities of the UAE the store names, each once. */
function placeIds(areas: string[]): { id: string; w: Words }[] {
  const out = new Map<string, Words>();
  for (const a of areas) {
    if (has(`form.area.${a}`)) {
      out.set(a, marketingClientLine(`search.form.area.${a}`));
    }
  }
  for (const c of marketingClientArabicLines("cities")) {
    const id = c.id.replace("client.cities.", "");
    if (!out.has(id)) out.set(id, marketingClientLine(`cities.${id}`));
  }
  return [...out].map(([id, w]) => ({ id, w }));
}

/** "{type} in {place}" in both languages from the store's own line. */
function inPlace(type: string, place: { id: string; w: Words }): Term {
  const w = sector(type);
  const t = named("pages.area.title", (l) => ({ sector: w[l],
    area: place.w[l] }));
  return { en: plain(t.en), ar: t.ar, source: "area",
    from: `sectors.${type}@${place.id}` };
}

const issuesOf = (url: string, findings: FindingIn[]) => {
  const seen = new Set<string>();
  return findings.filter((f) => f.evidence.some((e) => e.url === url)
    && has(`title.${f.id}`) && !seen.has(f.id) && seen.add(f.id))
    .map((f) => ({ id: f.id, title: marketingClientLine(
      `search.title.${f.id}`) }));
};

const goalsOf = (goals: string[]) => goals.filter((g) =>
  has(`pages.goal.${g}.title`) && has(`pages.goal.${g}.fix`))
  .map((g) => ({ id: g,
    title: marketingClientLine(`search.pages.goal.${g}.title`),
    fix: marketingClientLine(`search.pages.goal.${g}.fix`) }));

export type ThemeIn = { site: string; at: string; brief?: BriefIn;
  findings: FindingIn[] };

/** The themes of one order, each of ten or more terms, with a content
 * brief. A sector of "other" has no sector pack: no theme, and the
 * note says why. */
export function themesOf(i: ThemeIn): ThemeSet {
  const base = { site: i.site, at: i.at, volume: "no volume data" as const,
    arabicShown: marketingClientArabicShown("search") };
  const types = i.brief ? themeTypes(i.brief.sector, i.findings, i.site)
    : [];
  if (!i.brief || types.length === 0) {
    return { ...base, themes: [], note: i.brief
      ? "no sector pack for this sector" : "no brief" };
  }
  const places = placeIds(i.brief.areas);
  const themes = types.map((t): Theme => {
    const head = sectorTerm(t.id);
    const near = places.map((p) => inPlace(t.id, p));
    const kin = t.kin.map(sectorTerm);
    const own = t.pages.flatMap((p) => pageWords(p));
    return { id: `theme-${t.id}`, basis: t.url ? "pages" : "sector pack",
      title: sector(t.id), terms: [head, ...near, ...kin, ...own],
      brief: { target: t.url ? { kind: "existing", url: t.url }
        : { kind: "new" }, head,
      areas: near.slice(0, Math.max(i.brief!.areas.length, 1)),
      goals: goalsOf(i.brief!.goals),
      issues: t.url ? issuesOf(t.url, i.findings) : [] } };
  });
  const write = i.brief.positioning;
  return { ...base, themes, ...(write?.length ? { writeFor: write } : {}) };
}

/** Why a theme set is not ready; [] when it is. */
export function themeProblems(s: ThemeSet): string[] {
  const out: string[] = [];
  for (const t of s.themes) {
    if (t.terms.length < MIN_TERMS) out.push(`${t.id}: fewer than `
      + `${MIN_TERMS} terms`);
    if (!t.terms.some((x) => x.en) || !t.terms.some((x) => x.ar)) {
      out.push(`${t.id}: English and Arabic terms are both needed`);
    }
  }
  return out;
}
