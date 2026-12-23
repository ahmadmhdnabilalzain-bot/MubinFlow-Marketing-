// One client's broken order must not stop the clock's work for the rest:
// the jobs step tries every client and says which one failed.
import { describe, expect, it } from "vitest";
import { runnerSteps } from "../src";
import { pgRecords } from "../src/kv";
import { holdOrders } from "../src/outside-tools";
import { freshDb, host } from "./kit";

const signUp = (h: Awaited<ReturnType<typeof host>>, client: string) =>
  h.ports.store.create(client, "signup-account", { client,
    business: "Demo", email: `${client}@demo.example`,
    createdAt: h.time.iso() });

describe("the jobs step", () => {
  it("goes on to the next client, then says who failed", async () => {
    const h = await host(await freshDb());
    await signUp(h, "a-broken");
    await signUp(h, "b-fine");
    const asked: string[] = [];
    const orders = async (c: string) => {
      asked.push(c);
      if (c === "a-broken") throw new Error("a record the store refuses");
      return [];
    };
    const steps = runnerSteps(h, { env: {},
      jobs: { websiteOrders: { orders } as never } }, "t");
    const jobs = steps.find((s) => s.id === "jobs")!;
    await expect(jobs.run()).rejects.toThrow(/a-broken.*refuses/);
    expect(asked).toContain("b-fine");
  });
});

describe("work held for a missing tool", () => {
  it("is taken up by the step of every minute, and only that work",
    async () => {
      const h = await host(await freshDb());
      for (const c of ["a-waits", "b-held", "c-idle"]) await signUp(h, c);
      const records = pgRecords(h.db, h.time.iso);
      await records.put("job-state", "a-waits/website-order:o1", {
        lastError: "not connected: missing-tool: this host lacks camel",
        state: "not-connected" });
      const port = { orders: async (_c: string) => ["o2"] };
      await holdOrders(h, "social", port, { MARKETING_OUTSIDE_TOOLS:
        "required" }, async () => [{ tool: "camel" }]).orders("b-held");
      const asked: string[] = [];
      const orders = async (c: string) => { asked.push(c); return []; };
      const steps = runnerSteps(h, { env: {},
        jobs: { websiteOrders: { orders } as never } }, "t");
      const quick = steps.find((s) => s.id === "tool-wait")!;
      expect(quick.everyMs).toBeLessThanOrEqual(60_000);
      await quick.run();
      expect(asked.sort()).toEqual(["a-waits", "b-held"]);
    });
});
