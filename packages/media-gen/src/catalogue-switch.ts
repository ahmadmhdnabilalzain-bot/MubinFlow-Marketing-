// A per-shot choice of model inside one film. Facts: catalogue-data.ts
// (cookbook part 2 and 4, read 2026-12-10). A swap is for one shot
// only and is recorded as a plan change the Director sees; the plan's
// estimate is re-checked before the second spend.
import { z } from "zod";
import { CATALOGUE, CATALOGUE_EXCLUDED, type Capability,
  type CatalogueRow } from "./catalogue-data";

export const ShotNeed = z.object({
  shot: z.string().min(1),
  needs: z.array(z.string()).min(1),
  seconds: z.number().positive(),
  ratio: z.string().min(1),
  /** The model the plan first named for this shot, if any. */
  planned: z.string().optional(),
  /** Models refused or paused for this shot. */
  unavailable: z.array(z.string()).default([]),
  /** Most the plan allows this shot to cost, in whole minor units. */
  ceiling: z.number().nonnegative().optional(),
});
export type ShotNeedIn = z.input<typeof ShotNeed>;

export type SwapRecord = { shot: string; from: string; to: string;
  reason: string };
export type ShotChoice =
  | { ok: true; shot: string; model: string; reason: string;
    swap?: SwapRecord }
  | { ok: false; shot: string; message: string };

/** Why a row cannot do a shot, or null when it can. */
export function whyRowCannot(r: CatalogueRow, n: ShotNeedIn): string | null {
  const miss = n.needs.filter((c) => !r.can.includes(c as Capability));
  if (miss.length) return `${r.id} cannot do ${miss.join(", ")}`;
  if (!r.ratios.includes(n.ratio))
    return `${r.id} does not take ratio ${n.ratio}`;
  const s = r.secs;
  const ok = "list" in s ? s.list.includes(n.seconds)
    : n.seconds >= s.min && n.seconds <= s.max;
  return ok ? null : `${r.id} does not take ${n.seconds} seconds`;
}

type Estimate = (model: string) => number | null;

/** The best model for one shot, with the reason recorded. `estimate`
 * prices a model for this shot (null: no rate); a model over the
 * ceiling or without a rate is skipped, never taken on a guess. */
export function chooseForShot(input: ShotNeedIn,
  estimate: Estimate): ShotChoice {
  const n = ShotNeed.parse(input);
  if (n.planned && CATALOGUE_EXCLUDED[n.planned]) return { ok: false,
    shot: n.shot, message: `${n.planned} is not used: ${
      CATALOGUE_EXCLUDED[n.planned]}` };
  const skipped: string[] = [];
  const rows = [...CATALOGUE].sort((a, b) => a.rank - b.rank);
  for (const r of rows) {
    const why = n.unavailable.includes(r.id) ? `${r.id} is refused or paused`
      : whyRowCannot(r, n);
    if (why) { skipped.push(why); continue; }
    const cost = estimate(r.id);
    if (cost === null) { skipped.push(`${r.id} has no rate`); continue; }
    if (n.ceiling !== undefined && cost > n.ceiling) {
      skipped.push(`${r.id} costs ${cost}, over the ${n.ceiling} ceiling`);
      continue;
    }
    return pick(n, r);
  }
  return { ok: false, shot: n.shot, message: `no model fits shot ${
    n.shot}: ${skipped.join("; ")}` };
}

function pick(n: z.output<typeof ShotNeed>, r: CatalogueRow): ShotChoice {
  const reason = `${r.name}: ${r.bestFor} (${r.source})`;
  if (n.planned && n.planned !== r.id) return { ok: true, shot: n.shot,
    model: r.id, reason, swap: { shot: n.shot, from: n.planned, to: r.id,
      reason: `${n.planned} unavailable or unfit; this shot only` } };
  return { ok: true, shot: n.shot, model: r.id, reason };
}

/** Choose for every shot of a film; the swaps are the plan changes. */
export function chooseForFilm(shots: ShotNeedIn[], estimate: Estimate) {
  const choices = shots.map((s) => chooseForShot(s, estimate));
  const swaps = choices.flatMap((c) => (c.ok && c.swap ? [c.swap] : []));
  return { choices, swaps, ok: choices.every((c) => c.ok) };
}
