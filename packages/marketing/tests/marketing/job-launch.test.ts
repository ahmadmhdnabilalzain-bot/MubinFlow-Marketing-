// The website launch gate (LEDGER 4lo): the launch closes only with the
// hosting recorded, every adjustment done, the client's approval of
// the final version, and a passed live check at that version. Handing
// over files alone never closes it.
import { passRound } from "./adjust-kit";
import { describe, expect, it } from "vitest";
import {
  marketingAskAdjustment, marketingCloseStep, 
  marketingFileLiveCheck, marketingFileSiteBar, marketingFinalApproval,
  marketingJobFolder,
  marketingLogEvent,
  marketingMemoryStore, marketingOpenJob, marketingRecordHosting,
  marketingStartJobStep, type MarketingJobEnv, type MarketingStore,
} from "../../src/marketing";
import { passFloor } from "./floor-kit";
import { REQUIRED_CHECKS } from "@payroll/marketing-site-check/bar";
import { loadFixture } from "../../../contract/tests/marketing-fixture";
import { createCited } from "./services/inputs-kit";
import { KIT_ORDER } from "./services/yes-kit";

// The pack example builds from versions up to 9, so ours start at 10.
const V1 = 10, V2 = 11;
const OP = "operator-own", C = "rimal-cafe";
const agent = { kind: "agent", id: "operations-manager" } as const;
const client = { kind: "client", id: "owner" } as const;

async function world(kind = "website") {
  const store: MarketingStore = marketingMemoryStore();
  let t = 0;
  const now = () => new Date(Date.UTC(2026, 11, 16, 9, 0, t++))
    .toISOString();
  const env: MarketingJobEnv = { store, now };
  await store.create(OP, "client-number", { client: OP, n: 42, owner: C,
    at: now() });
  await store.create(C, "client-file", { client: C, number: "C-0042",
    strict: true, createdAt: now() });
  const j = await marketingOpenJob(env, { client: C, kind, title: "Site",
    order: KIT_ORDER, by: agent });
  const job = j.ok ? j.job.number : "";
  const k = { client: C, job, artifact: "website-launch",
    kind: "sign-off" as const, role: "operations-manager", round: 1 };
  await marketingStartJobStep(env, k, agent, "sonnet", 1);
  return { env, store, job, k, now };
}
type W = Awaited<ReturnType<typeof world>>;

async function build(w: W, version: number) {
  const b = loadFixture("website-build");
  const r = await createCited(w.store, C, { client: C,
    jobNumber: w.job, envelope: { ...b["envelope"], client: C, version },
    body: b["body"] } as never);
  expect(r.ok ? "" : r.message).toBe("");
}
const hosting = (w: W) => marketingRecordHosting(w.env, { client: C,
  jobNumber: w.job, host: "cpanel", registrar: "A UAE registrar",
  domain: "rimal.example",
  dnsHolder: "uae-registrar", at: w.now(), by: agent });
const approve = async (w: W, version: number) => {
  await passFloor(w.env, C, w.job, version);
  return marketingFinalApproval(w.env, client, { client: C,
    jobNumber: w.job, version, at: w.now(),
    approvedBy: { name: "Layla", role: "founder" },
    proof: "chat message of the client, 16 Dec" });
};
const live = (w: W, version: number, ok = true) => marketingFileLiveCheck(
  w.env, agent, { client: C, jobNumber: w.job, domain: "rimal.example",
    version, at: w.now(), https: ok, dnsPointsAtHost: true,
    pages: [{ path: "/", status: ok ? 200 : 404, matchesBuild: ok }],
    passed: ok });
const WIN = Array.from({ length: 21 }, (_, i) => [String(i + 1),
  ["win", "tie", "win"]]);
const bar = (w: W, version: number, o: { fail?: string;
  cold?: boolean } = {}) => marketingFileSiteBar(w.env, agent,
  { client: C, jobNumber: w.job, version, at: w.now(),
    results: REQUIRED_CHECKS.map((id) => ({ id,
      status: id === o.fail ? "FAIL" : "PASS", evidence: "measured" })),
    cold: { sites: ["a", "b", "c"], scores: Object.fromEntries(
      o.cold === false ? [] : WIN) } } as never);
const close = (w: W) => marketingCloseStep(w.env, w.k, agent, "approved");
const reason = async (w: W) => {
  const r = await close(w);
  return r.ok ? "" : r.message;
};

describe("the launch does not close", () => {
  it("with nothing recorded, and says what is missing", async () => {
    const w = await world();
    const m = await reason(w);
    expect(m).toContain("no hosting record");
    expect(m).toContain("has not approved the final version");
    expect(m).toContain("handing over files does not close the job");
  });
  it("on handed-over files alone: hosting and approval, no live", async () => {
    const w = await world();
    await build(w, V1);
    await hosting(w);
    await approve(w, V1);
    const m = await reason(w);
    expect(m).toContain("not checked live");
    expect(m).not.toContain("no hosting record");
  });
  it("when the live check failed", async () => {
    const w = await world();
    await build(w, V1); await hosting(w); await approve(w, V1);
    await live(w, V1, false);
    expect(await reason(w)).toContain("live check of rimal.example failed");
  });
  it("when an adjustment round is not done", async () => {
    const w = await world();
    await build(w, V1); await hosting(w);
    await marketingAskAdjustment(w.env, client, { client: C,
      jobNumber: w.job, request: "Make the phone number bigger" });
    await approve(w, V1); await live(w, V1);
    expect(await reason(w)).toContain("adjustment round 1 is not done");
  });
  it("when a round was asked after the approval", async () => {
    const w = await world();
    await build(w, V1); await hosting(w); await approve(w, V1);
    await marketingAskAdjustment(w.env, client, { client: C,
      jobNumber: w.job, request: "One more thing" });
    await passRound(w.env,
      { client: C,
      jobNumber: w.job, round: 1 }, "Added it");
    await live(w, V1);
    expect(await reason(w)).toContain("asked after the approval");
  });
  it("when the client approved an older version than the build", async () => {
    const w = await world();
    await build(w, V1); await build(w, V2); await hosting(w);
    await approve(w, V1); await live(w, V1);
    expect(await reason(w)).toContain("approved version 10, the build is "
      + "at version 11");
  });
  it("when the live site is not the approved version", async () => {
    const w = await world();
    await build(w, V2); await hosting(w); await approve(w, V2);
    await live(w, V1);
    expect(await reason(w)).toContain("live site is version 10");
  });
});

describe("the site bar gate (4el, 4iq)", () => {
  it("a build with a failing required check is not launched", async () => {
    const w = await world();
    await build(w, V1); await hosting(w); await approve(w, V1);
    await live(w, V1); await bar(w, V1, { fail: "overflow" });
    expect(await reason(w)).toContain('site_check fails "overflow"');
  });
  it("a build the cold review does not win is not launched", async () => {
    const w = await world();
    await build(w, V1); await hosting(w); await approve(w, V1);
    await live(w, V1); await bar(w, V1, { cold: false });
    expect(await reason(w)).toContain("is not won or tied");
  });
  it("a build with no site bar filed is not launched", async () => {
    const w = await world();
    await build(w, V1); await hosting(w); await approve(w, V1);
    await live(w, V1);
    expect(await reason(w)).toContain("site bar was not checked");
  });
  it("a bar filed for an older version does not count", async () => {
    const w = await world();
    await build(w, V2); await hosting(w); await approve(w, V2);
    await live(w, V2); await bar(w, V1);
    expect(await reason(w)).toContain("site bar was not checked");
  });
});

describe("a client with no domain or host yet", () => {
  const none = (w: W) => marketingRecordHosting(w.env, { client: C,
    jobNumber: w.job, host: "none-yet", registrar: "none",
    dnsHolder: "unknown", at: w.now(), by: agent });
  it("cannot reach launch until a domain and host are recorded",
    async () => {
      const w = await world();
      await build(w, V1); await none(w); await approve(w, V1);
      await live(w, V1);
      expect(await reason(w)).toContain("no domain and host recorded");
      await hosting(w); await bar(w, V1);
      expect((await close(w)).ok).toBe(true);
    });
});

describe("the launch closes", () => {
  it("when all four hold, and then the job may close", async () => {
    const w = await world();
    await build(w, V1);
    expect((await hosting(w)).ok).toBe(true);
    await marketingAskAdjustment(w.env, client, { client: C,
      jobNumber: w.job, request: "Make the phone number bigger" });
    expect((await passRound(w.env,
      { client: C,
      jobNumber: w.job, round: 1 }, "Phone number set larger")).ok)
      .toBe(true);
    expect((await approve(w, V1)).ok).toBe(true);
    expect((await bar(w, V1)).ok).toBe(true);
    expect((await live(w, V1)).ok).toBe(true);
    expect((await close(w)).ok).toBe(true);
    const end = await marketingLogEvent(w.env, { client: C, job: w.job,
      by: agent, kind: "closed", what: "closed" });
    expect(end.ok).toBe(true);
  });
  it("hosting is replaced when the client corrects it", async () => {
    const w = await world();
    await hosting(w);
    const r = await marketingRecordHosting(w.env, { client: C,
      jobNumber: w.job, host: "cloudflare", registrar: "Other registrar",
      dnsHolder: "cloudflare", at: w.now(), by: agent });
    expect(r.ok).toBe(true);
    const got = await w.store.get(C, "job-hosting", w.job);
    expect(got.ok && got.record.host).toBe("cloudflare");
  });
});

describe("the job does not close on files alone", () => {
  it("a website job refuses 'closed' with no live site", async () => {
    const w = await world();
    await marketingLogEvent(w.env, { client: C, job: w.job, by: agent,
      kind: "delivered", what: "files handed over" });
    const end = await marketingLogEvent(w.env, { client: C, job: w.job,
      by: agent, kind: "closed", what: "closed" });
    expect(end).toMatchObject({ ok: false, code: "not-live" });
  });
  it("another kind of job closes as before", async () => {
    const w = await world("logo");
    const end = await marketingLogEvent(w.env, { client: C, job: w.job,
      by: agent, kind: "closed", what: "closed" });
    expect(end.ok).toBe(true);
  });
});

describe("what is recorded is checked", () => {
  it("an agent cannot give the client's approval", async () => {
    const w = await world();
    const r = await marketingFinalApproval(w.env, agent, { client: C,
      jobNumber: w.job, version: V1, at: w.now(),
      approvedBy: { name: "Layla", role: "founder" }, proof: "x" });
    expect(r).toMatchObject({ ok: false, code: "not-the-client" });
  });
  it("a live check cannot say passed when a page differs", async () => {
    const w = await world();
    const r = await marketingFileLiveCheck(w.env, agent, { client: C,
      jobNumber: w.job, domain: "rimal.example", version: V1, at: w.now(),
      https: true, dnsPointsAtHost: true, passed: true,
      pages: [{ path: "/", status: 200, matchesBuild: false }] });
    expect(r).toMatchObject({ ok: false, code: "invalid-record" });
  });
  it("a round is done only with its change", async () => {
    const w = await world();
    const r = await w.store.create(C, "job-adjustment", { client: C,
      jobNumber: w.job, round: 1, request: "x", askedAt: w.now(),
      done: true });
    expect(r).toMatchObject({ ok: false, code: "invalid-record" });
  });
  it("the host answer is one of the six", async () => {
    const w = await world();
    const r = await w.store.create(C, "job-hosting", { client: C,
      jobNumber: w.job, host: "godaddy-shared", registrar: "x",
      dnsHolder: "unknown", at: w.now(), by: agent });
    expect(r).toMatchObject({ ok: false, code: "invalid-record" });
  });
});

describe("the job folder shows the launch records", () => {
  it("one file each, only when there are records", async () => {
    const w = await world();
    const before = await marketingJobFolder(w.store, C, w.job);
    expect(before.ok && before.files.some((f) =>
      f.path.includes("/launch/"))).toBe(false);
    await hosting(w);
    await marketingAskAdjustment(w.env, client, { client: C,
      jobNumber: w.job, request: "Bigger phone number" });
    const after = await marketingJobFolder(w.store, C, w.job);
    const paths = after.ok ? after.files.map((f) => f.path) : [];
    expect(paths.filter((p) => p.includes("/launch/")).map((p) =>
      p.split("/").at(-1))).toEqual(["hosting.json", "adjustments.json"]);
  });
});
