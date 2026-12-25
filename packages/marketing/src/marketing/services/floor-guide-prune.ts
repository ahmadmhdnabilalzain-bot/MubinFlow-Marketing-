// A site that does not back a guideline is dropped from it, not the
// guideline from the set (LEDGER 4mr): one weak citation must not sink a
// sound rule. After a check, each guideline loses the sites the checker
// refused; it is good when what is left still meets its minimum (a
// general one: the contract's two sites; a sector one: two when the
// sector has two or more sites, else one). Below the minimum it goes
// back to the writer. A refusal about a threshold is never pruned away:
// the references are the floor and our rule must meet or exceed them
// (LEDGER 4mw), so it goes back with the measured numbers.
import {
  MARKETING_FLOOR_GENERAL_SITES_MIN, type MarketingFloorDraft,
  type MarketingFloorGuideline,
} from "@payroll/contract";
import type { FloorVerdict } from "./floor-guide-prompts";

/** A site dropped from a guideline, and the checker's reason. */
export type FloorDropped = { guideline: string; site: string; why: string };

export type FloorPruned = {
  /** The draft with each good guideline cut to the sites that back it;
   * a guideline sent back stays as the writer wrote it. */
  draft: MarketingFloorDraft;
  /** The guidelines that go back, with the sites left and the reasons. */
  refused: FloorVerdict[];
  dropped: FloorDropped[];
  /** The guidelines found good this round, as filed (pruned). */
  good: MarketingFloorGuideline[];
};

/** A reason that says the rule asks for less than the study shows. */
const THRESHOLD = new RegExp("asks? for less|less than the study|"
  + "below what|below the study|too loose|looser than|weaker than|"
  + "too lax|too low", "i");
export const floorIsThreshold = (why: string): boolean => THRESHOLD.test(why);

/** The sites a guideline needs once pruned. */
export const floorSitesMin = (sectorSites: number | null): number =>
  sectorSites === null ? MARKETING_FLOOR_GENERAL_SITES_MIN
    : Math.min(2, Math.max(1, sectorSites));

type Cut = { g: MarketingFloorGuideline; min: number };

function judge(c: Cut, items: FloorVerdict[], out: FloorPruned):
  MarketingFloorGuideline {
  const bad = items.filter((v) => !v.ok);
  if (bad.length === 0) { out.good.push(c.g); return c.g; }
  const site = (v: FloorVerdict) => v.id.split("@")[1] as string;
  const reasons = bad.map((v) => `${site(v)}: ${v.why}`).join("; ");
  const gone = new Set(bad.map(site));
  const left = c.g.sites.filter((s) => !gone.has(s));
  const threshold = bad.some((v) => floorIsThreshold(v.why));
  if (threshold || left.length < c.min) {
    const found = `sites left: ${left.join(", ") || "none"} (needs ${c.min})${
      threshold ? "; a threshold: meet or exceed the numbers the study "
        + "measured" : ""}`;
    out.refused.push({ id: c.g.id, ok: false, why: `${reasons} | ${found}`,
      own: bad.map((v) => v.why).join("; "),
      found: `refused for ${[...gone].join(", ")}; ${found}` });
    return c.g;
  }
  const kept = { ...c.g, sites: left };
  out.good.push(kept);
  out.dropped.push(...bad.map((v) => ({ guideline: c.g.id,
    site: site(v), why: v.why })));
  return kept;
}

/** A guideline under talk that lost a site: it goes back, with the
 * checker's reasons for those sites. */
export function floorSentBack(id: string, x: FloorDropped[]): FloorVerdict {
  return { id, ok: false,
    why: x.map((v) => `${v.site}: ${v.why}`).join("; "),
    own: x.map((v) => v.why).join("; "),
    found: `refused for ${x.map((v) => v.site).join(", ")}` };
}

/** Prunes `d` by the verdicts on its items (`guideline@site`); a
 * guideline with no item was found good before and is left as it is.
 * `sectorSites` counts the sites of each sector in the study. */
export function floorPrune(d: MarketingFloorDraft, items: FloorVerdict[],
  sectorSites: ReadonlyMap<string, number>): FloorPruned {
  const out: FloorPruned = { draft: d, refused: [], dropped: [], good: [] };
  const of = (g: MarketingFloorGuideline) => items.filter((v) =>
    v.id.split("@")[0] === g.id);
  const cut = (g: MarketingFloorGuideline, min: number) => {
    const mine = of(g);
    if (mine.length === 0) return g;
    return judge({ g, min }, mine, out);
  };
  out.draft = {
    general: d.general.map((g) => cut(g, floorSitesMin(null))),
    sectors: d.sectors.map((s) => ({ sector: s.sector,
      guidelines: s.guidelines.map((g) => cut(g, floorSitesMin(
        sectorSites.get(s.sector) ?? 1))) })) };
  return out;
}
