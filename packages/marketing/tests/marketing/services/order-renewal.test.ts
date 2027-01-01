// A renewal paid from mid-month, its period overlapping the first: each
// order starts its calendar in its own period, once; a piece that names
// no order on a day both run is asked about, never guessed.
import { describe, expect, it } from "vitest";
import { marketingPeriodFrom } from "@payroll/contract";
import { marketingEnsureTask }
  from "../../../src/marketing/services/orchestrator-tasks";
import { marketingServiceSteps }
  from "../../../src/marketing/services/orchestrator-service-steps";
import { marketingHaveOf, marketingReadView }
  from "../../../src/marketing/services/orchestrator-facts";
import { marketingClientOrders, marketingSameOrder }
  from "../../../src/marketing/services/order-of";
import { CAL, J, job, NOW, rig, START } from "./order-starts-kit";
import { paidOrder, PERIOD } from "./paid-kit";

const LATER = marketingPeriodFrom("2026-12-15", 31)!;
const NEXT = `${LATER.start}-${LATER.days}d`;

describe("a renewal in mid-month", () => {
  it("starts each order's calendar in its period, once", async () => {
    const r = await rig(1);
    await paidOrder(r as never, { id: "order-2", start: "2026-12-15",
      service: "organic-social" });
    await job(r, 2, "order-2");
    for (let tick = 0; tick < 3; tick += 1) {
      for (const period of [PERIOD, NEXT]) {
        const v = await marketingReadView(r.ports, r.ports.store,
          r.client, period);
        if (!v.ok) throw new Error(v.message);
        const docs = v.view.docs.filter((d) =>
          d.envelope.status !== "draft"
          && d.envelope.artifact !== "social-report");
        const view = { ...v.view, docs, have: docs.map(marketingHaveOf) };
        const steps = await marketingServiceSteps(r.ports.store, view,
          [{ ...START(CAL)[0]!, period } as never], NOW);
        for (const s of steps.filter((x) => x.artifact === CAL)) {
          const made = await marketingEnsureTask(r.ports.store, r.client,
            s, view, NOW);
          expect(made.ok).toBe(true);
        }
      }
    }
    const l: any = await r.ports.store.list(r.client, "task",
      (t) => t.artifact === CAL);
    expect(l.records.map((x: any) => [x.record.jobNumber, x.record.period,
      x.record.version]).sort()).toEqual([[J(1), PERIOD, 1],
      [J(2), NEXT, 101]]);
    const orders = await marketingClientOrders(r.ports.store, r.client);
    const bare = { period: PERIOD, envelope: {
      artifact: "copy-deliverable" } };
    expect(marketingSameOrder(bare, { jobNumber: J(1) }, orders))
      .toBe("unknown");
  });
});
