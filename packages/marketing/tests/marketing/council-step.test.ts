// The council step of a client job on the host (LEDGER 4lm 3-4, 4lc).
import { describe, expect, it } from "vitest";
import {
  marketingMemoryStore, marketingOpenJob, marketingRunCouncilStep,
  type MarketingJobEnv,
} from "../../src/marketing";
import { input, three } from "./council-kit";
import { fileCited } from "./services/inputs-kit";
import { sayYes } from "./services/yes-kit";

const OP = "operator-own", C = "rimal-cafe";
const by = { kind: "agent", id: "creative-director" } as const;

const ORDER = `${C}-2026-12-01-31d`;
const order = (state: "paid" | "awaiting-payment") => ({ id: ORDER,
  client: C, period: { start: "2026-12-01", end: "2026-12-31", days: 31 },
  tier: "website", lines: [{ kind: "service", description: "Website",
    quantity: 1, unitFils: 100, netFils: 100 }], netFils: 100,
  grossFils: 100, creditFils: 0,
  state, notices: [], createdAt: "2026-12-16T08:00:00.000Z" });

/** A job on its own order; paid unless `state` says otherwise. */
async function world(state: "paid" | "awaiting-payment" = "paid") {
  const store = marketingMemoryStore();
  let t = 0;
  const now = () => new Date(Date.UTC(2026, 11, 16, 9, 0, t++))
    .toISOString();
  const env: MarketingJobEnv = { store, now };
  await store.create(OP, "client-number", { client: OP, n: 42, owner: C,
    at: now() });
  await store.create(C, "client-file", { client: C, number: "C-0042",
    strict: true, createdAt: now() });
  await store.create(C, "signup-order", order(state) as never);
  const j = await marketingOpenJob(env, { client: C, kind: "website",
    title: "Site", order: ORDER, by });
  const job = j.ok ? j.job.number : "";
  // the council reads the brief it was called on, as a real job has it
  await fileCited(store, C, { jobNumber: job, envelope: {
    builtFrom: [{ artifact: "client-brief", version: 1 }] } });
  await sayYes(store, C, ORDER, 1);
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
  it("ends once, whichever write its process dies at", async () => {
    let at = 1;
    for (;; at += 1) {
      const w = await world();
      let writes = 0, dead = false;
      const dying = new Proxy(w.store, { get: (store, key) => {
        const real = Reflect.get(store, key) as (...a: never[]) => unknown;
        if (!["create", "replace", "transaction"].includes(String(key))) {
          return real;
        }
        return (...a: never[]) => {
          writes += 1;
          if (writes >= at) dead = true;
          if (dead) throw new Error("the process died");
          return real.apply(store, a);
        };
      } });
      const i = { client: C, jobNumber: w.job, input: { ...input,
        job: w.job }, members: three(), briefVersion: 1 };
      await marketingRunCouncilStep({ ...w.env, store: dying }, by, i)
        .catch(() => undefined);
      if (!dead) break;
      // the next process runs the step again, and once more
      const next = await marketingRunCouncilStep(w.env, by,
        { ...i, members: three() });
      expect(next.ok || next.code === "council-done").toBe(true);
      await marketingRunCouncilStep(w.env, by,
        { ...i, members: three() });
      expect(await docs(w), `died at write ${at}`).toHaveLength(1);
    }
    expect(at).toBeGreaterThan(1);
  }, 120_000);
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
  it("4re: refuses on an unpaid order and runs nothing", async () => {
    const w = await world("awaiting-payment");
    let ran = false;
    const r = await marketingRunCouncilStep(w.env, by, { client: C,
      jobNumber: w.job, input: { ...input, job: w.job },
      members: three(), briefVersion: 1,
      run: async () => { ran = true; throw new Error("must not run"); } });
    expect(r.ok ? "" : r.code).toBe("unpaid");
    expect(ran).toBe(false);
    expect(await docs(w)).toHaveLength(0);
  });
  it("4re: refuses on a job with no order at all", async () => {
    const store = marketingMemoryStore();
    const now = () => "2026-12-16T09:00:00.000Z";
    const env: MarketingJobEnv = { store, now };
    await store.create(OP, "client-number", { client: OP, n: 42,
      owner: C, at: now() });
    await store.create(C, "client-file", { client: C, number: "C-0042",
      strict: true, createdAt: now() });
    const j = await marketingOpenJob(env, { client: C, kind: "website",
      title: "Site", by });
    const job = j.ok ? j.job.number : "";
    const r = await marketingRunCouncilStep(env, by, { client: C,
      jobNumber: job, input: { ...input, job }, members: three(),
      briefVersion: 1 });
    expect(r.ok ? "" : r.code).toBe("unpaid");
  });
});
