// The council step of a client job on the host (LEDGER 4lm 3-4, 4lc).
import { describe, expect, it } from "vitest";
import {
  marketingMemoryStore, marketingOpenJob, marketingRunCouncilStep,
  type MarketingJobEnv,
} from "../../src/marketing";
import { input, three } from "./council-kit";

const OP = "operator-own", C = "rimal-cafe";
const by = { kind: "agent", id: "creative-director" } as const;

async function world() {
  const store = marketingMemoryStore();
  let t = 0;
  const now = () => new Date(Date.UTC(2026, 11, 16, 9, 0, t++))
    .toISOString();
  const env: MarketingJobEnv = { store, now };
  await store.create(OP, "client-number", { client: OP, n: 42, owner: C,
    at: now() });
  await store.create(C, "client-file", { client: C, number: "C-0042",
    strict: true, createdAt: now() });
  const j = await marketingOpenJob(env, { client: C, kind: "website",
    title: "Site", by });
  const job = j.ok ? j.job.number : "";
  return { env, store, job };
}
const docs = async (w: Awaited<ReturnType<typeof world>>) => {
  const r = await w.store.list(C, "document", (x) =>
    x.envelope.artifact === "council-record");
  return r.ok ? r.records : [];
};

describe("the council step on the host", () => {
  it("files the council-record of an accepted run, once", async () => {
    const w = await world();
    const i = { client: C, jobNumber: w.job, input: { ...input,
      job: w.job }, members: three(), briefVersion: 1 };
    const r = await marketingRunCouncilStep(w.env, by, i);
    expect(r.ok).toBe(true);
    const got = await docs(w);
    expect(got).toHaveLength(1);
    expect(got[0]!.record.body["five"]).toHaveLength(5);
    const again = await marketingRunCouncilStep(w.env, by,
      { ...i, members: three() });
    expect(again.ok ? "" : again.code).toBe("council-done");
    expect(await docs(w)).toHaveLength(1);
  });
  it("files nothing for a refused council", async () => {
    const w = await world();
    const r = await marketingRunCouncilStep(w.env, by, { client: C,
      jobNumber: w.job, input: { ...input, job: w.job },
      members: three({ bench: "reference" }), briefVersion: 1 });
    expect(r.ok ? "" : r.code).toBe("council-refused");
    expect(await docs(w)).toHaveLength(0);
  });
  it("refuses an input made for another job", async () => {
    const w = await world();
    const r = await marketingRunCouncilStep(w.env, by, { client: C,
      jobNumber: w.job, input, members: three(), briefVersion: 1 });
    expect(r.ok ? "" : r.code).toBe("wrong-job");
  });
});
