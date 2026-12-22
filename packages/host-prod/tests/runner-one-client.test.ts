// One client's broken order must not stop the clock's work for the rest:
// the jobs step tries every client and says which one failed.
import { describe, expect, it } from "vitest";
import { runnerSteps } from "../src";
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
