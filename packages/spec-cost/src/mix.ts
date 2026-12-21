// The cost of a package month from its mix (LEDGER 4wn): package 2's
// client chooses how its 16 videos split between motion and cinematic
// reels, so the estimate follows the split, never a fixed 24 or 30.
export type Form = "static" | "carousel" | "motion" | "cinematic";
export type Mix = Record<Form, number>;
export type UnitCosts = Record<Form, number>;

/** The month's cost for a mix, given what one piece of each form costs. */
export const costOfMix = (mix: Mix, unit: UnitCosts): number =>
  (Object.keys(mix) as Form[]).reduce((n, f) => n + mix[f] * unit[f], 0);
