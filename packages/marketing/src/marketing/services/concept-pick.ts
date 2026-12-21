// How a maker picks (LIB-11, LEDGER 4tj, 4tl): the order's concept names
// a family and a mood, and the catalogues registered here answer with
// the elements a maker may draw on. Kind-generic: the element catalogue,
// the 3D scene library and the style library each register a source
// (`registerCatalogue`); this file never names one. It hands a maker
// elements to design with, never a stored layout, a page or a download.
export type PickQuery = { family?: string | undefined;
  mood?: string | undefined };
export type PickEntry = { id: string; family: string; name: string;
  summary: string; mood: string[] };

/** What a library gives the picker: its kind, its families, its pick. */
export type CatalogueSource = {
  kind: string;
  families: () => string[];
  pick: (q: PickQuery) => PickEntry[];
};

const SOURCES = new Map<string, CatalogueSource>();

/** Add (or replace) a catalogue; any kind may join, none is special. */
export function registerCatalogue(src: CatalogueSource): void {
  if (!src.kind.trim()) throw new Error("a catalogue needs a kind");
  SOURCES.set(src.kind, src);
}
export const registeredKinds = (): string[] => [...SOURCES.keys()];
export const clearCatalogues = (): void => SOURCES.clear();

/** The family and mood a concept asks for, read from the concept. */
export type ConceptAsk = { family?: string | undefined;
  mood?: string | undefined };
export const askOf = (concept: unknown): ConceptAsk => {
  const c = (concept ?? {}) as Record<string, unknown>;
  const s = (v: unknown) => (typeof v === "string" && v.trim()
    ? v.trim().toLowerCase() : undefined);
  return { family: s(c.elementFamily), mood: s(c.elementMood) };
};

export type PickResult =
  | { ok: true; ask: ConceptAsk; picks: Record<string, PickEntry[]> }
  | { ok: false; message: string };

const known = (get: (s: CatalogueSource) => string[]): string[] =>
  [...new Set([...SOURCES.values()].flatMap(get))].sort();

/** The family and mood values the registered catalogues hold. */
export const validAsk = (): { families: string[]; moods: string[] } => ({
  families: known((s) => s.families()),
  moods: known((s) => s.pick({}).flatMap((e) => e.mood)) });

/** What a concept writer is told about the two fields. */
export function askGuide(): string {
  const v = validAsk();
  return "Each concept names `elementFamily` (the family of library "
    + `elements its first screens draw on: one of ${v.families.join(", ")})`
    + ` and \`elementMood\` (one of ${v.moods.join(", ")}), chosen from `
    + "its brief, in lower case.";
}

/** Faults of a concept's family and mood, in words. `required`: a
 * missing field is a fault too (the concept step), not only a wrong one. */
export function askProblems(concept: unknown, at: string,
  required = false): string[] {
  const ask = askOf(concept);
  const v = validAsk();
  const out: string[] = [];
  const one = (name: string, val: string | undefined, list: string[]) => {
    if (val === undefined) {
      if (required) out.push(`${at}: name ${name}, one of ${list.join(", ")}`);
    } else if (!list.includes(val)) {
      out.push(`${at}: ${name} "${val}" is not held by any catalogue; `
        + `use one of ${list.join(", ")}`);
    }
  };
  one("elementFamily", ask.family, v.families);
  one("elementMood", ask.mood, v.moods);
  return out;
}

/** Elements by family and mood for a concept, from every catalogue. An
 * unknown family or mood is refused in words, never guessed. */
export function pickForConcept(concept: unknown): PickResult {
  const ask = askOf(concept);
  if (SOURCES.size === 0) return { ok: false, message:
    "no element catalogue is registered, so nothing can be picked" };
  const families = known((s) => s.families());
  if (ask.family && !families.includes(ask.family)) return { ok: false,
    message: `the concept asks for the family "${ask.family}", which no `
      + `catalogue holds; the families are: ${families.join(", ")}` };
  const moods = known((s) => s.pick({}).flatMap((e) => e.mood));
  if (ask.mood && !moods.includes(ask.mood)) return { ok: false,
    message: `the concept asks for the mood "${ask.mood}", which no `
      + `catalogue holds; the moods are: ${moods.join(", ")}` };
  const picks: Record<string, PickEntry[]> = {};
  for (const s of SOURCES.values()) {
    const hit = s.pick({ family: ask.family, mood: ask.mood });
    if (hit.length > 0) picks[s.kind] = hit;
  }
  return { ok: true, ask, picks };
}

const MAX_LINES = 12;

/** The picks as the lines a maker is given (names and summaries only). */
export function picksText(r: PickResult): string {
  if (!r.ok) return `[no elements picked: ${r.message}]`;
  const lines = Object.entries(r.picks).flatMap(([kind, list]) =>
    list.map((e) => `- ${kind}/${e.id} (${e.family}): ${e.name}: `
      + e.summary)).slice(0, MAX_LINES);
  return lines.length > 0 ? lines.join("\n")
    : "[no catalogue element matches this family and mood]";
}
