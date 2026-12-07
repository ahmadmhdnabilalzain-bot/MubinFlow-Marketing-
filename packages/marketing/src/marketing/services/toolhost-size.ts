// A content calendar is refused at submit when it holds more pieces
// than the stated budget and days allow, or runs for more days than
// the client asked. Where there is no sizing nothing is enforced.
import type { MarketingArtifactSubmitInput } from "@payroll/contract";
import type { MarketingStoreOps } from "../ports";
import { marketingSizingFor } from "./plan-sizing";
import { marketingToolNo, type MarketingToolEnv } from "./toolhost-types";

type Slot = { slot?: unknown };

const day = (s: unknown) => typeof s === "string" ? s.slice(0, 10) : "";
const ms = (d: string) => Date.parse(`${d}T00:00:00Z`);

/** Whole days a list of slot dates spans, first to last inclusive. */
export function marketingSlotDays(slots: readonly Slot[]): number {
  const t = slots.map((s) => ms(day(s.slot))).filter((n) => !isNaN(n));
  return t.length === 0 ? 0
    : Math.round((Math.max(...t) - Math.min(...t)) / 86_400_000) + 1;
}

/** The refusal for a calendar beyond its sizing, or null. */
export async function marketingSizeCheck(env: MarketingToolEnv,
  tx: MarketingStoreOps, i: MarketingArtifactSubmitInput) {
  if (i.document.envelope.artifact !== "content-calendar") return null;
  const { run, opts } = env;
  const sizing = await marketingSizingFor(tx, opts.pricing, run.client,
    run.task.period);
  if (!sizing || "unavailable" in sizing) return null;
  const slots = (i.document.body as { postSlots?: Slot[] }).postSlots ?? [];
  if (slots.length > sizing.askedPieces) {
    return marketingToolNo("over-size", `the calendar holds ${slots.length}`
      + ` pieces and the stated budget for ${sizing.days} days holds at `
      + `most ${sizing.askedPieces}: cut it to the sizing`);
  }
  const span = marketingSlotDays(slots);
  return span > sizing.days
    ? marketingToolNo("over-size", `the calendar runs ${span} days and the `
      + `client asked for ${sizing.days}`) : null;
}
