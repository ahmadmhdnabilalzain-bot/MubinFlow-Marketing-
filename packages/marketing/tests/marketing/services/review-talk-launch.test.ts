// The website launch step is not approved while a talk on the job is
// not confirmed.
import { describe, expect, it } from "vitest";
import {
  marketingCloseStep, marketingMemoryStore, marketingOpenJob,
  marketingStartJobStep, type MarketingJobEnv,
} from "../../../src/marketing";
import { marketingTalkOpen } from "../../../../engine/src/marketing/talks";

const C = "rimal-cafe", AT = "2026-12-16T09:00:00.000Z";
const agent = { kind: "agent", id: "operations-manager" } as const;

describe("the launch step with a talk open", () => {
  it("refuses for the talk, and no longer once it is confirmed",
    async () => {
      const store = marketingMemoryStore();
      const env: MarketingJobEnv = { store, now: () => AT };
      await store.create("operator-own", "client-number", {
        client: "operator-own", n: 42, owner: C, at: AT });
      await store.create(C, "client-file", { client: C, number: "C-0042",
        strict: true, createdAt: AT });
      const j = await marketingOpenJob(env, { client: C, kind: "website",
        title: "Site", by: agent });
      if (!j.ok) throw new Error(j.message);
      const k = { client: C, job: j.job.number,
        artifact: "website-launch", kind: "sign-off" as const,
        role: "operations-manager", round: 1 };
      await marketingStartJobStep(env, k, agent, "sonnet", 1);
      const talk = marketingTalkOpen({ id: "talk-1", client: C,
        channel: "consult", opener: "copywriter", to: "seo-specialist",
        jobNumber: j.job.number, question: "Is the offer right?" }, AT);
      expect((await store.create(C, "consult", talk as never)).ok)
        .toBe(true);
      const why = async () => {
        const r = await marketingCloseStep(env, k, agent, "approved");
        return r.ok ? "" : r.message;
      };
      expect(await why()).toContain("not confirmed");
      const was = await store.get(C, "consult", "talk-1");
      expect((await store.replace(C, "consult", { ...talk,
        state: "confirmed", answer: "Yes.", answeredAt: AT } as never,
      was.ok ? was.version : 0)).ok).toBe(true);
      const after = await why();
      expect(after).toContain("not live");
      expect(after).not.toContain("not confirmed");
    });
});
