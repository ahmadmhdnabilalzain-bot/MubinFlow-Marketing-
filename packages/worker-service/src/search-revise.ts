// A returned search change set is rewritten from the note (LEDGER 4er):
// an agent rewrites the lines the note speaks of, code checks them, a
// fresh read says whether the note is met. Three tries, then the
// managing director writes it once. Ids, evidence and counts never move.
import { setProblems, type ChangeSet, type Words } from "./search-set";

export type SearchAsk = (a: { role: string; system: string;
  task: string }) => Promise<string>;

export const REVISE_TRIES = 3;
type Line = { id: string; title: Words; fix: Words };

const WRITE = "A change list for a client's website was returned with a "
  + "note. Rewrite only the lines the note speaks of, in plain words, "
  + "inventing no fact, price or promise. Answer with JSON only: "
  + '{"lines":[{"id":"","title":{"en":""},"fix":{"en":""}}]}';
const READ = "You read this afresh. Do the rewritten lines do what the "
  + "note asks, truthfully and in plain words? "
  + 'Answer with JSON only: {"ok":true|false,"why":""}';

function json(text: string): Record<string, unknown> {
  const found = /\{[\s\S]*\}/.exec(text)?.[0];
  return found ? JSON.parse(found) as Record<string, unknown> : {};
}

const linesOf = (s: ChangeSet): Line[] => [...s.items, ...s.pages ?? []]
  .map((x) => ({ id: x.id, title: x.title, fix: x.fix }));

/** The set with the new lines, or why they cannot be taken. Arabic
 * written here has not passed the gate, so it is never shown: the set
 * says so, and a client who chose Arabic is held (arabicUnshown). */
function put(set: ChangeSet, lines: Line[]): ChangeSet | string {
  const old = new Map(linesOf(set).map((l) => [l.id, l]));
  const by = new Map<string, Line>();
  for (const l of lines) {
    const was = old.get(l.id);
    if (!was) return `there is no line ${l.id}`;
    const [title, fix] = [l.title?.en?.trim(), l.fix?.en?.trim()];
    if (!title || !fix) return `${l.id} has an empty line`;
    if (title === was.title.en && fix === was.fix.en) continue;
    by.set(l.id, { id: l.id, title: { en: title, ar: title },
      fix: { en: fix, ar: fix } });
  }
  if (by.size === 0) return "no line was changed";
  const take = <T extends Line>(x: T): T => {
    const n = by.get(x.id);
    return n ? { ...x, title: n.title, fix: n.fix } : x;
  };
  const { approval: _, ...rest } = set;
  const next: ChangeSet = { ...rest, items: set.items.map(take),
    ...set.pages ? { pages: set.pages.map(take) } : {},
    ...set.languages.includes("ar") ? { arabicRewritten: true } : {} };
  // a set in Arabic is held before it is checked or shown
  const bad = set.languages.includes("ar") ? [] : setProblems(next);
  return bad.length ? bad.join("; ") : next;
}

async function attempt(ask: SearchAsk, set: ChangeSet, notes: string[],
  role: string, said: string): Promise<ChangeSet | string> {
  const wrote = json(await ask({ role, system: WRITE, task: JSON
    .stringify({ note: notes, lines: linesOf(set),
      ...said ? { lastTryRefused: said } : {} }) }));
  if (!Array.isArray(wrote["lines"])) return "no lines were written";
  const next = put(set, wrote["lines"] as Line[]);
  if (typeof next === "string") return next;
  const read = json(await ask({ role: "quality-reviewer",
    system: READ, task: JSON.stringify({ note: notes,
    before: linesOf(set), after: linesOf(next) }) }));
  return read["ok"] === true ? next : String(read["why"] ?? "not met");
}

export const searchRevise = (ask: SearchAsk) =>
  async (set: ChangeSet, notes: string[]): Promise<ChangeSet> => {
    const seats = [...Array<string>(REVISE_TRIES).fill("seo-specialist"),
      "managing-director"];
    let said = "";
    for (const role of seats) {
      const got = await attempt(ask, set, notes, role, said);
      if (typeof got !== "string") return got;
      said = got;
    }
    throw new Error(`the note was not met after ${REVISE_TRIES} tries and `
      + `the managing director: ${said}`);
  };
