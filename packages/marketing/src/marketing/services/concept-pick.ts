// How a maker picks (LIB-11, LEDGER 4tj, 4tl): the order's concept names
// a family and a mood, and the catalogues registered here answer with
// the elements a maker may draw on. Kind-generic: each library registers
// a source (`registerCatalogue`); this file never names one. A source
// reads its family from the concept field it names (`field`, default
// `elementFamily`); the mood is the concept's `elementMood`. It hands a
// maker elements to design with, never a layout, a page or a download.
export type PickQuery = { family?: string | undefined;
  mood?: string | undefined } & PickFacts;
/** What a ranking source may weigh beyond family and mood: the order's
 * trade and number, and what the concept wishes. */
export type PickFacts = { trade?: string | undefined;
  seed?: string | undefined; tone?: string | undefined;
  side?: string | undefined; motion?: string | undefined };
export type PickEntry = { id: string; family: string; name: string;
  summary: string; mood: string[] };

/** What a library gives the picker: its kind, its families, its pick. */
export type CatalogueSource = {
  kind: string;
  families: () => string[];
  pick: (q: PickQuery) => PickEntry[];
  /** The concept field that names this source's family. */
  field?: string;
};

const SOURCES = new Map<string, CatalogueSource>();
const ELEMENT = "elementFamily", MOOD = "elementMood";
const fieldOf = (s: CatalogueSource): string => s.field ?? ELEMENT;

/** Add (or replace) a catalogue; any kind may join, none is special. */
export function registerCatalogue(src: CatalogueSource): void {
  if (!src.kind.trim()) throw new Error("a catalogue needs a kind");
  SOURCES.set(src.kind, src);
}
export const registeredKinds = (): string[] => [...SOURCES.keys()];
export const clearCatalogues = (): void => SOURCES.clear();
const fields = (): string[] =>
  [...new Set([ELEMENT, ...[...SOURCES.values()].map(fieldOf)])];

/** What a concept asks for: a mood and a family per concept field. */
export type ConceptAsk = { family?: string | undefined;
  mood?: string | undefined; by: Record<string, string> };
export const askOf = (concept: unknown): ConceptAsk => {
  const c = (concept ?? {}) as Record<string, unknown>;
  const s = (v: unknown) => (typeof v === "string" && v.trim()
    ? v.trim().toLowerCase() : undefined);
  const by: Record<string, string> = {};
  for (const f of fields()) { const v = s(c[f]); if (v) by[f] = v; }
  return { family: by[ELEMENT], mood: s(c[MOOD]), by };
};

export type PickResult =
  | { ok: true; ask: ConceptAsk; picks: Record<string, PickEntry[]>;
      page: number }
  | { ok: false; message: string };

const known = (get: (s: CatalogueSource) => string[],
  of?: string): string[] => [...new Set([...SOURCES.values()]
  .filter((s) => of === undefined || fieldOf(s) === of)
  .flatMap(get))].sort();
const familiesOf = (f: string) => known((s) => s.families(), f);
const moods = () => known((s) => s.pick({}).flatMap((e) => e.mood));
const label = (f: string) => (f === ELEMENT ? "family" : f);

/** The values the registered catalogues hold. */
export const validAsk = (): { families: string[]; moods: string[];
  byField: Record<string, string[]> } => ({ families: familiesOf(ELEMENT),
  moods: moods(), byField: Object.fromEntries(fields().map((f) =>
    [f, familiesOf(f)])) });

/** What a concept writer is told about the fields. */
export function askGuide(): string {
  const v = validAsk();
  const extra = fields().filter((f) => f !== ELEMENT).map((f) =>
    `\`${f}\` (one of ${v.byField[f]!.join(", ")})`);
  return "Each concept names `elementFamily` (the family of library "
    + `elements its first screens draw on: one of ${v.families.join(", ")})`
    + ` and \`elementMood\` (one of ${v.moods.join(", ")}), chosen from `
    + "its brief, in lower case."
    + (extra.length === 0 ? "" : ` Where the order places a style system `
      + `or a shader, it also names ${extra.join(" and ")}. It may add `
      + "`lookTone` (light or dark), `lookMotion` (still or moving), "
      + "`lookTrade` (words) and `libraryPage` for the next entries.");
}

/** Faults of a concept's fields, in words. `need`: the fields that must
 * be present (a missing one is a fault); any field present is checked.
 * `true` means the family and the mood. */
export function askProblems(concept: unknown, at: string,
  need: string[] | boolean = false): string[] {
  const ask = askOf(concept);
  const must = need === true ? [ELEMENT, MOOD] : need || [];
  const v = validAsk();
  const out: string[] = [];
  const one = (f: string, val: string | undefined, list: string[]) => {
    if (val === undefined) {
      if (must.includes(f)) out.push(`${at}: name ${f}, one of `
        + list.join(", "));
    } else if (!list.includes(val)) {
      out.push(`${at}: ${f} "${val}" is not held by any catalogue; `
        + `use one of ${list.join(", ")}`);
    }
  };
  for (const f of fields()) one(f, ask.by[f], v.byField[f]!);
  one(MOOD, ask.mood, v.moods);
  return out;
}

/** Elements by family and mood for a concept, from every catalogue. An
 * unknown family or mood is refused in words, never guessed. A source
 * with its own field is asked only when the concept names that field. */
export function pickForConcept(concept: unknown,
  facts: PickFacts = {}): PickResult {
  const ask = askOf(concept);
  if (SOURCES.size === 0) return { ok: false, message:
    "no element catalogue is registered, so nothing can be picked" };
  const v = validAsk();
  for (const [f, val] of Object.entries(ask.by)) {
    if (!v.byField[f]!.includes(val)) return { ok: false, message:
      `the concept asks for the ${label(f)} "${val}", which no catalogue `
      + `holds; the ${label(f)}s are: ${v.byField[f]!.join(", ")}` };
  }
  if (ask.mood && !v.moods.includes(ask.mood)) return { ok: false,
    message: `the concept asks for the mood "${ask.mood}", which no `
      + `catalogue holds; the moods are: ${v.moods.join(", ")}` };
  const wish = wishes(concept, facts);
  const picks: Record<string, PickEntry[]> = {};
  for (const s of SOURCES.values()) {
    const f = fieldOf(s);
    if (f !== ELEMENT && !ask.by[f]) continue;
    const hit = s.pick({ family: ask.by[f], mood: ask.mood, ...wish });
    if (hit.length > 0) picks[s.kind] = hit;
  }
  const asked = (concept as { libraryPage?: unknown } | null)?.libraryPage;
  const page = Math.max(1, Math.floor(Number(asked)) || 1);
  return { ok: true, ask, picks, page };
}

const word = (v: unknown) => (typeof v === "string" && v.trim()
  ? v.trim().toLowerCase() : undefined);

/** The order's facts and the concept's `look...` wishes, merged. */
function wishes(concept: unknown, facts: PickFacts): PickFacts {
  const c = (concept ?? {}) as Record<string, unknown>;
  const trade = [facts.trade, word(c["lookTrade"])].filter(Boolean)
    .join(" ");
  const all: PickFacts = { seed: facts.seed, trade: trade || undefined,
    tone: word(c["lookTone"]), side: word(c["lookSide"]),
    motion: word(c["lookMotion"]) };
  return Object.fromEntries(Object.entries(all)
    .filter(([, v]) => v !== undefined));
}

const MAX_LINES = 6;

/** One kind's page of lines; what is not shown is counted in words. */
function pageLines(kind: string, list: PickEntry[],
  page: number): string[] {
  const from = (page - 1) * MAX_LINES;
  const shown = list.slice(from, from + MAX_LINES);
  const lines = shown.map((e) => `- ${kind}/${e.id} (${e.family}): `
    + `${e.name}: ${e.summary}`);
  if (list.length <= MAX_LINES) return lines;
  const to = from + shown.length;
  const range = shown.length ? `${from + 1} to ${to} shown`
    : `none on page ${page}`;
  const next = to < list.length
    ? `; name libraryPage ${page + 1} for the next` : "";
  return [...lines,
    `(${list.length} ${kind} entries match; ${range}${next}.)`];
}

/** The picks as the lines a maker is given (names and summaries only),
 * a page of each kind. */
export function picksText(r: PickResult): string {
  if (!r.ok) return `[no elements picked: ${r.message}]`;
  const lines = Object.entries(r.picks).flatMap(([kind, list]) =>
    pageLines(kind, list, r.page));
  return lines.length > 0 ? lines.join("\n")
    : "[no catalogue element matches this family and mood]";
}
