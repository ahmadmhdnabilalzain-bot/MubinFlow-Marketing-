// The scope worked out again from what the set-up has stored, in the
// step's own transaction, so that the stored scope never lags a choice.
import { marketingUnread } from "./common";
import { marketingMayAdvertise } from "@payroll/contract";
import { marketingScope } from "@payroll/engine/marketing";
import type { MarketingStoreOps } from "../ports";
import { marketingBoughtOf } from "./orchestrator-facts";

/** Stores the scope for the period when its inputs are all held: the
 * content choice and the profile. No budget is not a budget of zero. */
export async function marketingSetupRescope(
  s: MarketingStoreOps, client: string, period: string,
): Promise<{ ok: true } | { ok: false; message: string }> {
  const [choice, profile, intake, budget, conns, caps, orders]
    = await Promise.all([
    s.get(client, "content-choice", client),
    s.get(client, "profile", client),
    s.get(client, "intake", client),
    s.get(client, "period-budget", period),
    s.list(client, "connection"), s.list(client, "capability"),
    s.list(client, "service-order")]);
  if ([choice, profile, intake, budget, conns, caps, orders]
    .some(marketingUnread)) {
    return { ok: false, message: "what is saved cannot be read" };
  }
  if (!choice.ok || !profile.ok || !conns.ok || !caps.ok || !orders.ok) {
    return { ok: true };
  }
  const p = profile.record;
  const made = marketingScope({ client, period,
    ...marketingBoughtOf(orders.records.map((r) => r.record)),
    ...(budget.ok ? { budgets: budget.record.budgets } : {}),
    ticked: intake.ok ? intake.record.socialLinks.map((l) => l.platform)
      : [],
    connections: conns.records.map((c) => ({ platform: c.record.platform,
      state: c.record.state })),
    capabilities: caps.records.map((c) => ({ platform: c.record.platform,
      offered: c.record.offered,
      ...(c.record.contentKind === undefined ? {}
        : { contentKind: c.record.contentKind }) })),
    choice: choice.record,
    paidAdvertising: marketingMayAdvertise(p) ? "allowed" : "prohibited" });
  if (!made.ok) return { ok: false, message: made.message };
  const held = await s.get(client, "scope", period);
  if (marketingUnread(held)) {
    return { ok: false, message: "the scope cannot be read" };
  }
  const w = held.ok
    ? await s.replace(client, "scope", made.scope, held.version)
    : await s.create(client, "scope", made.scope);
  return w.ok ? { ok: true } : { ok: false, message: w.message };
}
