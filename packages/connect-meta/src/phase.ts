// The phase gate (LEDGER 4lh): the owner works in phases, website,
// search, business kit, then social; Meta spend waits for phase 4. A
// call that can start spend is refused until the host says the work
// is in that phase. A host that says nothing is in no phase: closed.
import { marketingRefuse } from "@payroll/marketing/marketing";
import type { MetaCtx } from "./ctx";

/** The first phase in which Meta spend may start. */
export const META_SPEND_PHASE = 4;

/** The refusal while the work has not reached the phase, or none. */
export function spendPhaseRefusal(ctx: MetaCtx) {
  const phase = ctx.o.phase;
  if (typeof phase === "number" && phase >= META_SPEND_PHASE) return null;
  return marketingRefuse("not-permitted", "Meta spend waits for phase "
    + `${META_SPEND_PHASE} of the work (the social media phase); the work `
    + `is in phase ${phase ?? "none"} (LEDGER 4lh)`);
}
