// Look references up by kind, business sector and aspect (LEDGER 4oq).
// The twin of tools/lib/reference-index.mjs: a test holds the two to the
// same answers. Each entry of org/visual-evidence.json carries
// `sectors`, ids of the sector list (never `general`). An unknown
// kind, sector or aspect throws; there is no fallback to everything.
import { z } from "zod";
import floor from "../../../org/reference-floor.json";
import guide from "../../../org/floor-guidelines.json";
import added from "../../../org/sector-additions.json";

/** There is no `general` sector (LEDGER 4pg): a label of it fails. */
export const MARKETING_NOT_A_SECTOR = "general";
/** The 22 sector ids of the sector guideline study. */
export const MARKETING_STUDY_SECTORS: readonly string[] = (guide.sectors as
  { sector: string }[]).map((s) => s.sector);
/** The sector list: the study's and those the flow added (LEDGER 4pi). */
export const MARKETING_SECTORS: readonly string[] = [
  ...MARKETING_STUDY_SECTORS, ...(added.sectors as { sector: string }[])
    .map((s) => s.sector)];

/** A client's business sector on an order or intake: a kebab-case id
 * that is not `general`. Whether it is on the list, or new, is the
 * order's own check (`marketingSectorIsNew`). */
export const MarketingSector = z.string().regex(/^[a-z][a-z0-9-]{1,40}$/)
  .refine((s) => s !== MARKETING_NOT_A_SECTOR, "general is not a sector");

/** Whether a sector id is outside the list: the flow adds it (4pi). */
export const marketingSectorIsNew = (id: string,
  known: readonly string[] = MARKETING_SECTORS): boolean =>
  !known.includes(id);

type Row = { id?: string; sectors?: string[]; retired?: string;
  pictures?: unknown;
  aspects?: Record<string, { pictures?: unknown; absent?: unknown }>;
  notSeen?: unknown };
type Raw = { entries?: Row[]; references?: Row[] } | null | undefined;

const entriesOf = (raw: Raw): Row[] => raw?.entries ?? raw?.references
  ?? [];
const strings = (v: unknown): string[] => Array.isArray(v)
  ? v.filter((p): p is string => typeof p === "string") : [];

/** The ids a kind of piece is judged beside, in the floor list's
 * order; none for a kind the floor does not know. */
export const marketingIdsOfKind = (kind: string): string[] =>
  floor.groups.flatMap((g) => (g.references as { id: string;
    kinds?: string[] }[]).filter((r) => (r.kinds ?? g.kinds).includes(kind))
    .map((r) => r.id));

/** Why the sectors on the entries are not right. */
export function marketingSectorProblems(raw: Raw,
  known: readonly string[] = MARKETING_SECTORS): string[] {
  const ok = new Set(known);
  return entriesOf(raw).filter((e) => !e.retired).flatMap((e) => {
    const s = e.sectors;
    if (!Array.isArray(s) || s.length === 0) return [`${e.id}: no sectors`];
    const out = s.filter((x) => !ok.has(x)).map((x) =>
      `${e.id}: ${x === MARKETING_NOT_A_SECTOR ? "general is not a sector"
        : `unknown sector ${x}`}`);
    if (new Set(s).size !== s.length) out.push(`${e.id}: a sector twice`);
    return out;
  });
}

function serves(e: Row, sector: string): boolean {
  if (!Array.isArray(e.sectors) || e.sectors.length === 0) {
    throw new Error(`${e.id}: no sectors`);
  }
  return e.sectors.includes(sector);
}

/** The ids of a kind for one sector, only its own; the whole list of the
 * kind when no sector is given. An unknown sector throws. */
export function marketingIdsFor(kind: string, sector: string | undefined,
  raw: Raw): string[] {
  const by = new Map(entriesOf(raw).map((e) => [e.id, e]));
  // an entry retired for want of a sector is skipped (LEDGER 4pg)
  const ids = marketingIdsOfKind(kind).filter((id) => !by.get(id)?.retired);
  if (sector === undefined) return ids;
  if (sector === MARKETING_NOT_A_SECTOR) {
    throw new Error("general is not a sector");
  }
  if (!MARKETING_SECTORS.includes(sector)) {
    throw new Error(`unknown sector ${sector}`);
  }
  // a film reference (LEDGER 4ov) serves every sector: it is a quality
  // reference for video, not a site of one sector
  const films = new Set(floor.groups.flatMap((g) => (g.references as
    { id: string; note?: string }[]).filter((r) => r.note)
    .map((r) => r.id)));
  return ids.filter((id) => {
    const e = by.get(id);
    return films.has(id) || (e !== undefined && serves(e, sector));
  });
}

/** What a verdict says of the sector it was judged for. */
export const marketingSectorNote = (sector: string | undefined,
  count: number): string => sector === undefined
  ? "sector unknown: judged beside every reference of the kind"
  : `sector ${sector}: judged beside ${count} references of the sector`;

export type MarketingReferencesFor = {
  kind: string; sector: string | null; sectorKnown: boolean;
  aspect: string | null; ids: string[];
  entries: { id: string; sectors: string[]; aspect: "pictures" | "absent";
    pictures: string[] }[];
  pictures: string[] };

/** The references for a kind, sector and aspect: entries in the floor
 * list's order and the pictures of that aspect only (all of an entry's
 * pictures with no aspect). Without a sector the whole list of the kind
 * comes back and `sectorKnown` is false. */
export function marketingReferencesFor(q: { kind: string; sector?: string;
  aspect?: string }, raw: Raw): MarketingReferencesFor {
  const { kind, sector, aspect } = q;
  if (!(floor.kinds as string[]).includes(kind)) {
    throw new Error(`unknown kind ${kind}`);
  }
  const aspects = (floor.aspects as Record<string, string[]>)[kind] ?? [];
  if (aspect !== undefined && !aspects.includes(aspect)) {
    throw new Error(`unknown aspect ${aspect} for ${kind}`);
  }
  const by = new Map(entriesOf(raw).map((e) => [e.id, e]));
  const entries: MarketingReferencesFor["entries"] = [];
  for (const id of marketingIdsFor(kind, sector, raw)) {
    const e = by.get(id);
    if (e === undefined || e.notSeen) continue;
    const a = aspect === undefined ? undefined : e.aspects?.[aspect];
    const pics = strings(aspect === undefined ? e.pictures : a?.pictures);
    const absent = typeof a?.absent === "string" && a.absent.trim() !== "";
    if (aspect !== undefined && pics.length === 0 && !absent) continue;
    if (aspect === undefined && pics.length === 0) continue;
    entries.push({ id, sectors: [...e.sectors ?? []],
      aspect: pics.length > 0 ? "pictures" : "absent", pictures: pics });
  }
  return { kind, sector: sector ?? null, sectorKnown: sector !== undefined,
    aspect: aspect ?? null, ids: entries.map((x) => x.id), entries,
    pictures: entries.flatMap((x) => x.pictures) };
}
