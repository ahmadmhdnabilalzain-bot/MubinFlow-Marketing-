// Where each finding belongs in the search order's change set (LEDGER
// 5di): technical health, on-page search, local search in the UAE (the
// two languages), and visibility in AI answer engines. One finding is
// in exactly one section; an id this file does not know is "technical"
// so nothing is dropped.
export type Section = "technical" | "onpage" | "local" | "geo";
export const SECTIONS: readonly Section[] = ["technical", "onpage",
  "local", "geo"];

const ONPAGE = new RegExp("^(title|desc|h1|canonical|noindex|"
  + "no-structured-data|jsonld|image-alt|cro-|store-)");
const LOCAL = /^(hreflang|arabic|lang-missing|no-contact-route)/;

/** The section of a finding id (site audit rules and `ai-` readiness). */
export function sectionOf(id: string): Section {
  if (id.startsWith("ai-")) return "geo";
  if (LOCAL.test(id)) return "local";
  if (ONPAGE.test(id)) return "onpage";
  return "technical";
}
