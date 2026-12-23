// A closed step keeps its verdict, and only the one it waits for closes it.
import { describe, expect, it } from "vitest";
import {
  marketingCloseStep, marketingMemoryStore, marketingOpenJob,
  marketingStartJobStep, type MarketingJobEnv,
} from "../../src/marketing";

const C = "rimal-cafe", OP = "operator-own";
const rev = { kind: "agent", id: "quality-reviewer" } as const;

async function step() {
  const store = marketingMemoryStore();
  let t = 0;
  const env: MarketingJobEnv = { store, now: () =>
    new Date(Date.UTC(2026, 11, 16, 9, 0, t++)).toISOString() };
  await store.create(OP, "client-number", { client: OP, n: 42, owner: C,
    at: env.now() });
  await store.create(C, "client-file", { client: C, number: "C-0042",
    strict: true, createdAt: env.now() });
  const j = await marketingOpenJob(env, { client: C, kind: "website",
    title: "Site", by: { kind: "agent", id: "operations-manager" } });
  const k = { client: C, job: j.ok ? j.job.number : "",
    artifact: "creative-brief", kind: "review" as const,
    role: "quality-reviewer", round: 1 };
  await marketingStartJobStep(env, k, rev, "sonnet", 1);
  return { env, k };
}

describe("closing a step", () => {
  it("is for the one the step waits for alone", async () => {
    const { env, k } = await step();
    for (const by of [{ kind: "agent", id: "web-developer" },
      { kind: "client", id: "quality-reviewer" }] as const) {
      expect(await marketingCloseStep(env, k, by, "approved"))
        .toMatchObject({ ok: false, code: "refused" });
    }
    expect((await marketingCloseStep(env, k, rev, "approved")).ok)
      .toBe(true);
  });
  it("is never done again with another verdict", async () => {
    const { env, k } = await step();
    await marketingCloseStep(env, k, rev, "rejected");
    expect(await marketingCloseStep(env, k, rev, "approved"))
      .toMatchObject({ ok: false, code: "refused" });
    const again = await marketingCloseStep(env, k, rev, "rejected");
    expect(again.ok && again.record.verdict).toBe("rejected");
  });
});
