// LEDGER 4ol, 4pi: the task of a maker on a judged piece carries the
// sector of its order, the one the intake recorded on the client brief,
// so that the runner gives the maker that sector's guidelines. It is
// never guessed from the brief's facts.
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

async function taskFor(business: string, sector: string,
  s: MarketingStep) {
  const r = await m2aRig();
  const d = await r.ports.store.list(CLIENT, "document", (x) =>
    x.envelope.artifact === "client-brief");
  if (!d.ok || !d.records[0]) throw new Error("no brief");
  const doc = d.records[0];
  const body = { ...doc.record.body, sector, snapshot: { ...(doc.record.body as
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
  it("is the order's sector, for a judged piece", async () => {
    const t = await taskFor("A dental clinic in Jumeirah.", "health",
      step("design-deliverable", "graphic-designer"));
    expect(t.sector).toBe("health");
  });
  it("is the recorded one, never the one the facts suggest", async () => {
    const t = await taskFor("A tea house and bakery cafe in Al Quoz.",
      "law", step("design-deliverable", "graphic-designer"));
    expect(t.sector).toBe("law");
  });
  it("is a sector the flow added, as recorded", async () => {
    const t = await taskFor("Falconry supplies.", "falconry-supplies",
      step("design-deliverable", "graphic-designer"));
    expect(t.sector).toBe("falconry-supplies");
  });
  it("is left off a piece nobody judges", async () => {
    const t = await taskFor("A dental clinic.", "health", step(
      "access-checklist", "client-onboarding"));
    expect(t.sector).toBeUndefined();
  });
});
