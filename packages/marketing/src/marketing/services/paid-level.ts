// The one setter of `planApproved` (LEDGER 5dr): the client's yes to the
// whole brief, on an order that is PAID. It runs on the paid event. It
// makes no standing release: a standing yes is the client's own, to a
// named act.
import { marketingLevelOf } from "@payroll/contract";
import type { MarketingStore } from "../ports";

export async function marketingRecordPaidYes(store: MarketingStore,
  p: { client: string; order: string; at: string }):
  Promise<{ ok: true } | { ok: false; why: string }> {
  const o = await store.get(p.client, "signup-order", p.order);
  if (!o.ok) return { ok: false, why: "no such order" };
  const yes = o.record.briefYes;
  if (o.record.state !== "paid" || !yes) {
    return { ok: false, why: "not paid, or no yes to the brief" };
  }
  const got = await store.get(p.client, "switch", p.client);
  if (!got.ok) return { ok: false, why: "no switch is kept" };
  if (got.record.planApproved) return { ok: true };
  const next = { ...got.record, planApproved: true };
  const w = await store.replace(p.client, "switch", { ...next,
    level: marketingLevelOf(next), changed: "plan" as const,
    changedBy: { userId: yes.by, name: yes.by, role: "client-owner" },
    changedAt: p.at }, got.version);
  // a store that fails is thrown, so the start is tried again
  if (!w.ok) throw new Error(w.message);
  return { ok: true };
}
