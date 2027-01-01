// A client's yes to the platforms of a content order, as the intake
// chat and the paid order record it: what the scheduler may link.
import { marketingBriefHash } from "@payroll/marketing/marketing";
import type { ScheduleDoors } from "../src/schedule-ports";

const AT = "2026-12-01T09:00:00.000Z";

/** `held`: the platforms inside the yes; none: the form filed on the
 * page stands for it. */
export function agreed(order: string, o: { held?: string[] | undefined;
  state?: string; yes?: boolean;
  /** The order keeps its own yes; the chat has moved to another. */
  kept?: string[] | undefined } = {}):
  NonNullable<ScheduleDoors["ports"]> {
  const chat = { service: "organic-social", order, floor: {}, brief: {},
    benchmarks: [], ...(o.held ? { orderForm: { platforms: o.held.map(
      (platform) => ({ platform })) } } : {}) };
  // a yes is given by confirming, so a chat that holds one is confirmed
  const confirmed = o.yes === false ? {}
    : { status: "confirmed", confirmedAt: AT };
  const rows: Record<string, unknown> = {
    "signup-order": { id: order, state: o.state ?? "paid",
      ...(o.kept ? { briefYes: { at: AT, platforms: o.kept } } : {}) },
    "intake-chat": { ...chat, ...confirmed,
      ...(o.yes === false ? {} : { briefYes: {
      order, at: AT, by: "Noor",
      hash: marketingBriefHash(chat as never) } }) } };
  return { store: { get: async (_c: string, kind: string) => rows[kind]
    ? { ok: true, record: rows[kind] }
    : { ok: false, code: "not-found" } } } as never;
}
