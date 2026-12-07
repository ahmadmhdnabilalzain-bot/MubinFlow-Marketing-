import { describe, expect, it } from "vitest";
import { marketingAccountCosts } from "@payroll/marketing/marketing";
import { drive } from "../src/driver";
import { openPilot } from "../src/host";
import { CLIENT, ROOT, decisionsOf, scripted, tempRun } from "./kit";

describe("the cost of every agent run is in the store", () => {
  it("is a cost entry linked to its task, agent and document",
    async () => {
      const o = await openPilot({ folder: tempRun(), root: ROOT,
        session: scripted(), parallel: 12 });
      if (!o.ok) throw new Error(o.message);
      await drive(o.pilot, decisionsOf());
      const st = o.pilot.ports.store;
      const runs = await st.list(CLIENT, "agent-run");
      const costs = await st.list(CLIENT, "cost-entry",
        (e) => e.source.type === "run");
      if (!runs.ok || !costs.ok) throw new Error("not listed");
      expect(runs.records.length).toBeGreaterThan(5);
      expect(costs.records.length).toBe(runs.records.length);
      for (const { record: e } of costs.records) {
        expect(e.task && e.agent && e.artifact && e.version).toBeTruthy();
        const run = runs.records.find((r) => r.record.id
          === e.source.id)!.record;
        expect(run.task).toBe(e.task);
        expect(run.agent).toBe(e.agent);
      }
      const x = await marketingAccountCosts(st, CLIENT);
      expect(x.study.total).toBeGreaterThan(0);
      expect(x.unlinked).toBe(0);
      await o.pilot.close();
    }, 200_000);
});
