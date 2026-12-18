// LEDGER 4ol: the task of a maker on a judged piece carries the floor
// sector of its client, read from the brief's facts, so that the runner
// gives the maker that sector's guidelines.
import { describe, expect, it } from "vitest";
import type { MarketingStep } from "@payroll/engine/marketing";
import {
  marketingEnsureTask,
} from "../../../src/marketing/services/orchestrator-tasks";
import {
  marketingReadView,
} from "../../../src/marketing/services/orchestrator-facts";
import { CLIENT, PERIOD, m2aRig } from "./m2a-kit";

const step = (artifact: string, by: string) => ({ kind: "start", artifact,
  version: 1, period: PERIOD, key: "k1", by }) as MarketingStep;

async function taskFor(business: string, s: MarketingStep) {
  const r = await m2aRig();
  const d = await r.ports.store.list(CLIENT, "document", (x) =>
    x.envelope.artifact === "client-brief");
  if (!d.ok || !d.records[0]) throw new Error("no brief");
  const doc = d.records[0];
  const body = { ...doc.record.body, snapshot: { ...(doc.record.body as
    { snapshot: object }).snapshot, business, serviceLines: ["Service"],
  businessModel: undefined, revenueDrivers: undefined } };
  await r.ports.store.replace(CLIENT, "document", { ...doc.record, body },
    doc.version);
  const v = await marketingReadView(r.ports, r.ports.store, CLIENT, PERIOD);
  if (!v.ok) throw new Error(v.message);
  const now = await r.ports.clock.now();
  const t = await marketingEnsureTask(r.ports.store, CLIENT, s, v.view,
    now.ok ? now.instant : "2026-12-18T09:00:00.000Z");
  if (!t.ok || t.outcome.kind !== "run") throw new Error("no task");
  return t.outcome.task;
}

describe("the sector on a maker's task", () => {
  it("is the client's floor sector, for a judged piece", async () => {
    const t = await taskFor("A dental clinic in Jumeirah.",
      step("design-deliverable", "graphic-designer"));
    expect(t.sector).toBe("health");
  });
  it("follows the brief's trade, not another: a tea house is food-drink",
    async () => {
      const t = await taskFor("A tea house and bakery cafe in Al Quoz.",
        step("design-deliverable", "graphic-designer"));
      expect(t.sector).toBe("food-drink");
    });
  it("is left off a piece nobody judges", async () => {
    const t = await taskFor("A dental clinic.", step("access-checklist",
      "client-onboarding"));
    expect(t.sector).toBeUndefined();
  });
  it("is left off where no floor sector is the business's own",
    async () => {
      const t = await taskFor("A trade nobody names.", step(
        "design-deliverable", "graphic-designer"));
      expect(t.sector).toBeUndefined();
    });
});
