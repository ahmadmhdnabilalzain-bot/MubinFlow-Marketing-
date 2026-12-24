// The floor guidelines (LEDGER 4mj, 4mi): an agent studies every floor
// site and writes what a page must consider, as checkable sentences
// that rest on the sites. General guidelines cover each of the ten
// points of 4mi and rest on at least two sites; each sector then adds
// its own. A checker of the other model family reads them against the
// study files. The words are the agents'; the schema holds only the
// shape and the gates that need no judgement (LEDGER 4le, 4lc).
import { z } from "zod";
import { marketingData } from "./marketing-product-ids";
import { boundedData } from "./marketing-product-ids";

/** The ten points of the floor (LEDGER 4mi). */
export const MARKETING_FLOOR_POINTS = [
  "type", "colour", "layout", "navigation", "imagery", "motion",
  "interaction", "content", "speed", "phone",
] as const;
export const MarketingFloorPoint = z.enum(MARKETING_FLOOR_POINTS);
export type MarketingFloorPoint = z.infer<typeof MarketingFloorPoint>;

/** How the floor gate checks a guideline. */
export const MARKETING_FLOOR_CHECKS =
  ["picture", "page-capture", "film", "measure"] as const;
export const MarketingFloorCheck = z.enum(MARKETING_FLOOR_CHECKS);
export type MarketingFloorCheck = z.infer<typeof MarketingFloorCheck>;

/** A general guideline rests on at least this many sites. */
export const MARKETING_FLOOR_GENERAL_SITES_MIN = 2;
/** A guideline cites at most this many sites, so the checker reads a
 * bounded part of the study for each. */
export const MARKETING_FLOOR_SITES_MAX = 4;
/** At most this many general guidelines, and this many for a sector:
 * an answer of a known length can be timed against a relay's limit. */
export const MARKETING_FLOOR_GENERAL_MAX = 50;
export const MARKETING_FLOOR_SECTOR_MAX = 10;
/** The writer is sent back at most this many times, then it is held
 * for the operator (LEDGER 4mr: Claude runs uncapped, 4nd). */
export const MARKETING_FLOOR_ROUNDS_BACK_MAX = 4;

const Slug = z.string().regex(/^[a-z0-9][a-z0-9-]{0,59}$/);
/** A site's id: its address without scheme or `www.`, lower case. */
const SiteId = z.string().regex(/^[a-z0-9][a-z0-9.\-/_]{2,119}$/);

/** One guideline: a plain, checkable sentence, the sites it rests on
 * and how the gate checks it. */
export const MarketingFloorGuideline = z.strictObject({
  id: Slug,
  point: MarketingFloorPoint,
  sentence: marketingData(260, 25).refine((s) => !/[\r\n]/.test(s),
    "a guideline is one line"),
  sites: z.array(SiteId).min(1),
  check: MarketingFloorCheck,
});
export type MarketingFloorGuideline = z.infer<typeof MarketingFloorGuideline>;

export const MarketingFloorStudySite = z.strictObject({
  id: SiteId, sector: Slug,
});
export type MarketingFloorStudySite = z.infer<typeof MarketingFloorStudySite>;

/** What the writer returns: the general set and each sector's extras. */
export const MarketingFloorDraft = z.strictObject({
  general: z.array(MarketingFloorGuideline).min(1)
    ,
  sectors: z.array(z.strictObject({ sector: Slug,
    guidelines: z.array(MarketingFloorGuideline).min(1)
       }))
    .min(1),
});
export type MarketingFloorDraft = z.infer<typeof MarketingFloorDraft>;

/** Faults that need no judgement: a guideline that cites a site not in
 * the files, a general one on fewer than two sites, a point with no
 * general guideline, a sector with none, a sector guideline on a site
 * of another sector, a repeated id. Empty when there are none. */
export function marketingFloorGuidelineProblems(d: MarketingFloorDraft,
  sites: readonly MarketingFloorStudySite[]): string[] {
  const out: string[] = [];
  const sector = new Map(sites.map((s) => [s.id, s.sector]));
  const sectors = new Set(sites.map((s) => s.sector));
  const seen = new Set<string>();
  const cite = (g: MarketingFloorGuideline, only?: string) => {
    if (seen.has(g.id)) out.push(`${g.id}: the id is used twice`);
    seen.add(g.id);
    if (new Set(g.sites).size !== g.sites.length) {
      out.push(`${g.id}: a site is cited twice`);
    }
    for (const s of g.sites) {
      if (!sector.has(s)) out.push(`${g.id}: cites ${s}, which is not in `
        + "the study files");
      else if (only !== undefined && sector.get(s) !== only) {
        out.push(`${g.id}: cites ${s}, which is not a ${only} site`);
      }
    }
  };
  for (const g of d.general) {
    cite(g);
    if (new Set(g.sites).size < MARKETING_FLOOR_GENERAL_SITES_MIN) {
      out.push(`${g.id}: a general guideline rests on at least `
        + `${MARKETING_FLOOR_GENERAL_SITES_MIN} sites`);
    }
  }
  for (const p of MARKETING_FLOOR_POINTS) {
    if (!d.general.some((g) => g.point === p)) {
      out.push(`point ${p}: no general guideline`);
    }
  }
  const named = new Set<string>();
  for (const s of d.sectors) {
    if (!sectors.has(s.sector)) out.push(`sector ${s.sector}: no study `
      + "file has this sector");
    if (named.has(s.sector)) out.push(`sector ${s.sector}: named twice`);
    named.add(s.sector);
    s.guidelines.forEach((g) => cite(g, s.sector));
  }
  for (const s of sectors) {
    if (!named.has(s)) out.push(`sector ${s}: no guidelines`);
  }
  return out;
}

// bound: standard: a line of a repo file is at most 80
const Lines = z.array(z.string().max(80)).min(1);
/** One coded mend (tools/lib/floor-mend.mjs): the settled answer it
 * follows and each line it changed. */
export const MarketingFloorMend = z.strictObject({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  settled: Lines,
  // bound: standard: a line of a repo file is at most 80
  changes: z.array(z.strictObject({ at: z.string().max(80),
    // bound: standard: a line of a repo file is at most 80
    old: Lines, new: z.array(z.string().max(80)) })).min(1),
});

/** The file the code reads (`guidelines.json`): the guidelines, the
 * hash of the study files they were made from, who wrote and who
 * checked. Refused by the schema when it breaks a gate above. */
export const MarketingFloorGuidelines = z.strictObject({
  version: z.literal(1),
  studyHash: z.string().regex(/^[a-f0-9]{64}$/),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  writer: z.strictObject({ vendor: boundedData(40, "id"),
    model: marketingData(80) }),
  checker: z.strictObject({ vendor: boundedData(40, "id"),
    model: marketingData(80) }),
  rounds: z.number().int().min(0).max(MARKETING_FLOOR_ROUNDS_BACK_MAX),
  sites: z.array(MarketingFloorStudySite).min(2),
  general: MarketingFloorDraft.shape.general,
  sectors: MarketingFloorDraft.shape.sectors,
  mends: z.array(MarketingFloorMend).optional(),
}).superRefine((g, ctx) => {
  for (const m of marketingFloorGuidelineProblems(g, g.sites)) {
    ctx.addIssue({ code: "custom", message: m });
  }
});
export type MarketingFloorGuidelines = z.infer<typeof MarketingFloorGuidelines>;
