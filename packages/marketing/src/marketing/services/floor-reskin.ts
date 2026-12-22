// No reference site re-skinned (LEDGER 4mt): the floor sites teach
// principles and are never a template. Two checks send work back that
// keeps a floor site's layout with the surface swapped: the judge is
// asked, per floor site shown, whether ours re-skins it (this file asks
// and reads the answer), and a free layout fingerprint compares ours
// with every floor site before any paid call (the verdict it files is
// built here). Everything paid or live is a port elsewhere.
import {
  MARKETING_FLOOR_CRITERIA, MARKETING_FLOOR_SITES_SHOWN,
  MarketingFloorVerdict, marketingFloorCompare, marketingFloorOutcome,
  marketingFloorSectorOf, type MarketingFloorScores,
} from "@payroll/contract";
import { marketingToldCut } from "./told-cut";

export type MarketingFloorReskin = { url: string; by: "judge" | "layout";
  reason: string };
/** A floor site's layout match with ours: 0 to 1, and the sections. */
export type MarketingFloorLayoutMatch = { url: string; similarity: number;
  sections: string };

/** The judge's extra question: for each floor site shown, whether ours
 * re-skins it. `floor` is each floor site's letter. */
export function marketingFloorReskinAsk(ours: string, floor: string[]):
  string[] {
  return [`Last, candidate ${ours} is the work under test. For every other `
    + `candidate (${floor.join(", ")}) say whether it re-skins that one: `
    + "the same "
    + "structure and composition (section order, grid, where text and "
    + "pictures sit) with only the surface swapped (colours, logo, "
    + "words, pictures). Sharing common patterns is not a re-skin; "
    + "keeping the composition is. Add to the same JSON object a key "
    + '"reskin": {"<letter>": {"yes": true or false, "reason": "one '
    + 'short reason"}, ...} for every one of those letters.'];
}

/** The floor sites ours re-skins, by the judge's answer (`sites` maps a
 * floor letter to its address). Throws on a missing or malformed answer:
 * a slip, asked again once by the judge. A "yes" needs its reason. */
export function marketingFloorReskins(answer: string,
  sites: { letter: string; url: string }[]): MarketingFloorReskin[] {
  const m = /\{[\s\S]*\}/.exec(answer);
  const got = (JSON.parse(m?.[0] ?? "{}") as { reskin?: Record<string,
    { yes?: unknown; reason?: unknown }> }).reskin ?? {};
  const out: MarketingFloorReskin[] = [];
  for (const s of sites) {
    const x = got[s.letter];
    if (typeof x?.yes !== "boolean") {
      throw new Error(`floor judge: no re-skin answer (yes or no) for `
        + `candidate ${s.letter}`);
    }
    const reason = typeof x.reason === "string"
      ? marketingToldCut(x.reason.trim(), 300) : "";
    if (x.yes && reason === "") {
      throw new Error("floor judge: a re-skin yes for candidate "
        + `${s.letter} has no reason`);
    }
    if (x.yes) out.push({ url: s.url, by: "judge", reason });
  }
  return out;
}

const none = Object.fromEntries(MARKETING_FLOOR_CRITERIA.map((c) =>
  [c, null])) as MarketingFloorScores;

/** The verdict of the layout fingerprint: ours matches a floor site at
 * or above the threshold, so it goes back before any paid call. `nearest`
 * is the floor sites by similarity, highest first (at least three: the
 * verdict names three). Nothing was judged, so no score is filed. */
export function marketingFloorLayoutVerdict(i: { job: string;
  kind: "pictures" | "page"; subject: string; round: number;
  sector: string; nearest: MarketingFloorLayoutMatch[];
  threshold: number; now: () => string }): MarketingFloorVerdict {
  const hit = i.nearest.filter((n) => n.similarity >= i.threshold);
  if (hit.length === 0 || i.nearest.length < MARKETING_FLOOR_SITES_SHOWN) {
    throw new Error("floor layout verdict: no floor site is at or above "
      + "the threshold, or fewer than three were compared");
  }
  const floor = i.nearest.slice(0, MARKETING_FLOOR_SITES_SHOWN).map((n) =>
    ({ url: n.url, scores: none, originality: null }));
  const c = marketingFloorCompare(none, floor.map((f) => f.scores));
  const reskin = hit.map((n): MarketingFloorReskin => ({ url: n.url,
    by: "layout", reason: (`layout fingerprint ${n.similarity} (threshold `
      + `${i.threshold}); same ${n.sections}`)
      .slice(0, 300) }));
  return MarketingFloorVerdict.parse({ jobNumber: i.job, kind: i.kind,
    subject: i.subject, round: i.round,
    sector: marketingFloorSectorOf(i.sector) ?? "all",
    judge: "layout-fingerprint", costUsd: 0, guidelines: [], reskin,
    shown: ["ours", ...floor.map((f) => f.url)], ours: none,
    oursOriginality: null, floor, ...c,
    notes: ["sent back by the layout fingerprint before any paid "
      + "judge call; nothing was scored"],
    outcome: marketingFloorOutcome(c.falls, i.round, 0, reskin.length),
    at: i.now() });
}
