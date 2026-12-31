// Audit: the change rounds of a website job and its launch gate.
import { describe, expect, it } from "vitest";
import {
  marketingAdjustmentAsked, marketingAdjustmentMade,
  marketingAdjustmentReviewed, marketingLaunchProblems,
  marketingMemoryStore, marketingOpenJob, MARKETING_BUILD_MAKER,
  MARKETING_BUILD_REVIEWER, type MarketingJobEnv,
} from "../../src/marketing";
import { loadFixture } from "../../../contract/tests/marketing-fixture";
import { createCited } from "./services/inputs-kit";

const C = "rimal-cafe";
const op = { kind: "agent", id: "operations-manager" } as const;
const maker = { kind: "agent", id: MARKETING_BUILD_MAKER } as const;
const checker = { kind: "agent", id: MARKETING_BUILD_REVIEWER } as const;
const me = { kind: "client", id: "owner" } as const;

async function world() {
  const store = marketingMemoryStore();
  let t = 0;
  const now = () => new Date(Date.UTC(2026, 11, 16, 9, 0, t++))
    .toISOString();
  const env: MarketingJobEnv = { store, now };
  await store.create(C, "client-file", { client: C, number: "C-0042",
    strict: true, createdAt: now() });
  const j = await marketingOpenJob(env, { client: C, kind: "website",
    title: "Site", by: op });
  const job = j.ok ? j.job.number : "";
  const f = loadFixture("website-build");
  const { release: _r, ...base } = f["envelope"] as { release?: unknown };
  await createCited(store, C, { client: C, jobNumber: job,
    envelope: { ...base, client: C, version: 40, status: "signed-off",
      signOff: { by: "operations-manager", date: "2027-07-01" } },
    body: f["body"] } as never);
  return { env, store, job };
}

describe("a change the reviewer sends back", () => {
  it("is made again, reviewed again and closes the round", async () => {
    const w = await world();
    await marketingAdjustmentAsked(w.env, C, w.job, me, "bigger phone");
    const k = { client: C, job: w.job, round: 1 };
    await marketingAdjustmentMade(w.env, k, maker, "24px");
    await marketingAdjustmentReviewed(w.env, k, checker,
      "changes-asked", "24px");
    const again = await marketingAdjustmentMade(w.env, k, maker, "28px");
    expect(again.ok ? "" : again.message).toBe("");
    const back = await marketingAdjustmentReviewed(w.env, k, checker,
      "approved", "28px");
    expect(back.ok && back.backToClient).toBe(true);
    const rd = await w.store.get(C, "job-adjustment", `${w.job}/001`);
    expect(rd.ok && rd.record.done).toBe(true);
  });
});

describe("one ask sent twice at once", () => {
  it("opens one round, so the second round is still there", async () => {
    const w = await world();
    const ask = () => marketingAdjustmentAsked(w.env, C, w.job, me, "a");
    const got = await Promise.all([ask(), ask()]);
    expect(got.filter((x) => x.ok)).toHaveLength(1);
    const all = await w.store.list(C, "job-adjustment");
    expect(all.ok && all.records.length).toBe(1);
  });
});

describe("the launch gate on a record it cannot read", () => {
  it("holds the launch when the change rounds cannot be read", async () => {
    const w = await world();
    const broken = { ...w.store, get: w.store.get.bind(w.store),
      list: (async (c: string, k: string, f?: never) =>
        k === "job-adjustment"
          ? { ok: false, code: "read-failed", message: "down" }
          : w.store.list(c, k as never, f)) } as never;
    const p = await marketingLaunchProblems(broken, C, w.job);
    expect(p).toContain("the change rounds cannot be read");
  });
});
