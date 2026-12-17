// The floor gate before the client's final approval (LEDGER 4mg): a page
// is put to the client only with a passing floor verdict of that very
// version; verdicts are filed once, round by round, and checked against
// their own scores.
import { describe, expect, it } from "vitest";
import {
  marketingFileFloorVerdict, marketingFinalApproval, marketingMemoryStore,
  marketingOpenJob, type MarketingJobEnv, type MarketingStore,
} from "../../src/marketing";
import { passFloor, verdictOf } from "./floor-kit";

const OP = "operator-own", C = "rimal-cafe";
const agent = { kind: "agent", id: "creative-director" } as const;
const client = { kind: "client", id: "owner" } as const;

async function world() {
  const store: MarketingStore = marketingMemoryStore();
  let t = 0;
  const now = () => new Date(Date.UTC(2026, 11, 17, 9, 0, t++))
    .toISOString();
  const env: MarketingJobEnv = { store, now };
  await store.create(OP, "client-number", { client: OP, n: 42, owner: C,
    at: now() });
  await store.create(C, "client-file", { client: C, number: "C-0042",
    strict: true, createdAt: now() });
  const j = await marketingOpenJob(env, { client: C, kind: "website",
    title: "Site", by: agent });
  return { env, store, now, job: j.ok ? j.job.number : "" };
}
type W = Awaited<ReturnType<typeof world>>;

const approve = (w: W, version: number) => marketingFinalApproval(w.env,
  client, { client: C, jobNumber: w.job, version, at: w.now(),
    approvedBy: { name: "Layla", role: "founder" }, proof: "chat" });
const file = (w: W, o: Parameters<typeof verdictOf>[0] extends infer P
  ? Partial<P> : never) => marketingFileFloorVerdict(w.env, agent,
  { client: C, ...verdictOf({ job: w.job, subject: "v1", ours: 8,
    ...o }) });
const why = (r: { ok: boolean; message?: string }) =>
  r.ok ? "" : r.message ?? "";

describe("the final approval needs a passing floor verdict", () => {
  it("refuses with no verdict at all", async () => {
    const w = await world();
    expect(why(await approve(w, 1))).toContain("no passing floor verdict");
  });
  it("refuses a page that fell short, and says it went back", async () => {
    const w = await world();
    expect((await file(w, { ours: 4 })).ok).toBe(true);
    expect(why(await approve(w, 1))).toContain("v1 has no passing floor");
  });
  it("refuses a verdict of another version of the build", async () => {
    const w = await world();
    await passFloor(w.env, C, w.job, 1);
    expect(why(await approve(w, 2))).toContain("v2 has no passing floor");
  });
  it("accepts once the very version passed", async () => {
    const w = await world();
    await passFloor(w.env, C, w.job, 1);
    expect((await approve(w, 1)).ok).toBe(true);
  });
});

describe("the rounds of a page", () => {
  it("run one by one: round 2 needs a round 1 that went back", async () => {
    const w = await world();
    expect(why(await file(w, { round: 2, ours: 8 }))).toContain("one by one");
    expect((await file(w, { round: 1, ours: 4 })).ok).toBe(true);
    expect((await file(w, { round: 2, ours: 8 })).ok).toBe(true);
  });
  it("nothing follows a pass", async () => {
    const w = await world();
    await file(w, { round: 1, ours: 8 });
    expect(why(await file(w, { round: 2, ours: 8 })))
      .toContain("already passed or held");
  });
  it("holds the work after two returns, and a fourth is no round", async () => {
    const w = await world();
    await file(w, { round: 1, ours: 4 });
    await file(w, { round: 2, ours: 4 });
    const third = await file(w, { round: 3, ours: 4 });
    expect(third.ok).toBe(true);
    expect(why(await file(w, { round: 4 as 3, ours: 8 }))).toContain("<=3");
    expect(why(await approve(w, 1))).toContain("no passing floor verdict");
  });
});

describe("a filed verdict is checked against its own scores", () => {
  it("refuses a verdict that says pass over scores that fall short",
    async () => {
      const w = await world();
      const v = { client: C, ...verdictOf({ job: w.job, subject: "v1",
        ours: 4 }), outcome: "pass" as const };
      const r = await marketingFileFloorVerdict(w.env, agent, v);
      expect(why(r)).toContain("outcome");
    });
  it("refuses a lowest that is not the lowest", async () => {
    const w = await world();
    const v = verdictOf({ job: w.job, subject: "v1", ours: 8 });
    const bad = { client: C, ...v, lowest: { ...v.lowest, type: 1 } };
    expect(why(await marketingFileFloorVerdict(w.env, agent, bad)))
      .toContain("lowest");
  });
});
