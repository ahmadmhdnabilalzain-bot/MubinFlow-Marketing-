// The delivery end (LEDGER 4lo, 4lt, 4lc): the build gate reads the
// job's own order from the sign-up book, the hosting answer, each
// adjustment's patch round, and the launch that stays refused until
// hosting, approval and a live check are all recorded.
import { passRound } from "./adjust-kit";
import { describe, expect, it } from "vitest";
import {
  marketingAdjustmentAsked, marketingCloseStep, 
  marketingFileLiveCheck, marketingFinalApproval, marketingHostingAnswered,
  marketingBuildFactsOf, marketingMayBuild, marketingMemoryStore,
  marketingOpenJob,
  marketingOrderFacts, marketingStartJobStep, MARKETING_NONE_YET_STEPS,
  type MarketingJobEnv, type MarketingStore,
} from "../../src/marketing";
import { passFloor } from "./floor-kit";
import { loadFixture } from "../../../contract/tests/marketing-fixture";
import { createCited, fileCited } from "./services/inputs-kit";

const OP = "operator-own", C = "rimal-cafe";
const agent = { kind: "agent", id: "operations-manager" } as const;
const client = { kind: "client", id: "owner" } as const;
const NEEDS = ["website-copy", "website-visuals", "website-design",
  "measurement-plan", "website-brief", "website-motion-choice",
  "website-motion"];
const ASKED = ["website-brief", "website-motion-choice"];
const SIGNER: Record<string, string> = { "website-copy": "creative-director",
  "website-visuals": "creative-director",
  "website-design": "creative-director",
  "measurement-plan": "account-manager",
  "website-motion": "creative-director" };

function order(id: string, state: "paid" | "awaiting-payment") {
  return { id, client: C, period: { start: "2026-12-01", end: "2026-12-31",
    days: 31 }, tier: "website",
    lines: [{ kind: "service", description: "Website", quantity: 1,
      unitFils: 100, netFils: 100 }], netFils: 100,
    grossFils: 100, creditFils: 0,
    state, notices: [], createdAt: "2026-12-16T08:00:00.000Z" };
}

async function world(orderId: string | null = `${C}-2026-12-01-31d`) {
  const store: MarketingStore = marketingMemoryStore();
  let t = 0;
  const now = () => new Date(Date.UTC(2026, 11, 16, 9, 0, t++))
    .toISOString();
  const env: MarketingJobEnv = { store, now };
  await store.create(OP, "client-number", { client: OP, n: 42, owner: C,
    at: now() });
  await store.create(C, "client-file", { client: C, number: "C-0042",
    // a job with no order can hold no yes to the brief, so for that case
    // what the documents are built from is filed as the client's own
    strict: orderId !== null, createdAt: now() });
  const j = await marketingOpenJob(env, { client: C, kind: "website",
    title: "Site", ...(orderId ? { order: orderId } : {}), by: agent });
  const job = j.ok ? j.job.number : "";
  for (const [i, a] of NEEDS.entries()) {
    const f = loadFixture(a);
    const { release: _r, ...base } = f["envelope"] as { release?: unknown };
    const env2 = { ...base, client: C, version: 20 + i,
      status: "signed-off", signOff: { by: SIGNER[a] ?? "operations-manager",
        date: "2027-07-01" },
      ...(ASKED.includes(a) ? { clientApproval: { name: "Layla",
        role: "founder", date: "2027-07-01", proof: "chat, 16 Dec" } }
        : {}) };
    const uncited = (env2 as { builtFrom: { artifact: string }[] })
      .builtFrom.filter((c) => c.artifact !== "client-brief");
    const doc = { client: C, jobNumber: job, body: f["body"],
      envelope: orderId ? env2 : { ...env2, builtFrom: uncited } };
    if (!orderId) await fileCited(store, C, { envelope: env2 });
    const r = orderId ? await createCited(store, C, doc as never)
      : await store.create(C, "document", doc as never);
    expect(r.ok ? "" : r.message).toBe("");
  }
  return { env, store, job, now };
}
type W = Awaited<ReturnType<typeof world>>;
const ask = async (w: W) => marketingMayBuild(w.store, C, w.job,
  await marketingBuildFactsOf(w.store, C, w.job, "2026-12-01-31d"));
const put = (w: W, o: ReturnType<typeof order>) =>
  w.store.create(C, "signup-order", o as never);

describe("the build gate reads the job's own order (4lt)", () => {
  it("refuses while the order is unpaid, then releases when paid",
    async () => {
      const w = await world();
      await put(w, order(`${C}-2026-12-01-31d`, "awaiting-payment"));
      const no = await ask(w);
      expect(no.ok).toBe(false);
      expect(no.code).toBe("unpaid");
      const got = await w.store.get(C, "signup-order", `${C}-2026-12-01-31d`);
      if (!got.ok) throw new Error("no order");
      await w.store.replace(C, "signup-order",
        order(`${C}-2026-12-01-31d`, "paid") as never, got.version);
      expect((await ask(w)).ok).toBe(true);
    });
  it("is not released by another order's payment", async () => {
    const w = await world();
    await put(w, order(`${C}-2026-12-01-31d`, "awaiting-payment"));
    await put(w, order(`${C}-2026-11-01-30d`, "paid"));
    const r = await ask(w);
    expect(r.ok).toBe(false);
    expect(r.code).toBe("unpaid");
  });
  it("holds a job that names no order", async () => {
    const w = await world(null);
    await put(w, order(`${C}-2026-11-01-30d`, "paid"));
    const r = await ask(w);
    expect(r.ok).toBe(false);
    expect(r.message).toContain("no order");
    expect((await marketingOrderFacts(w.store, C, w.job)).order)
      .toBeUndefined();
  });
});

describe("hosting, adjustments, approval, live check", () => {
  it("none yet files no domain and gives the steps to buy", async () => {
    const w = await world();
    const r = await marketingHostingAnswered(w.env, C, w.job, client,
      { host: "none-yet", registrar: "", dnsHolder: "unknown" });
    expect(r.ok && r.steps).toEqual(MARKETING_NONE_YET_STEPS);
    const h = await w.store.get(C, "job-hosting", w.job);
    expect(h.ok && h.record.host).toBe("none-yet");
    const k = { client: C, job: w.job, artifact: "website-launch",
      kind: "sign-off" as const, role: "operations-manager", round: 1 };
    await marketingStartJobStep(w.env, k, agent, "sonnet", 1);
    const closed = await marketingCloseStep(w.env, k, agent, "approved");
    expect(closed.ok ? "" : closed.message)
      .toContain("no domain and host recorded");
  });
  it("none yet may still name the domain the site will use", async () => {
    const w = await world();
    const r = await marketingHostingAnswered(w.env, C, w.job, client,
      { host: "none-yet", registrar: "", domain: "demo-bakery.ae",
        dnsHolder: "unknown" });
    expect(r.ok).toBe(true);
    const h = await w.store.get(C, "job-hosting", w.job);
    expect(h.ok && h.record.domain).toBe("demo-bakery.ae");
  });
  it("a named host needs its domain", async () => {
    const w = await world();
    const r = await marketingHostingAnswered(w.env, C, w.job, client,
      { host: "cloudflare", registrar: "Cloudflare", dnsHolder:
        "cloudflare" });
    expect(r.ok).toBe(false);
  });
  it("an adjustment is recorded and opens one patch round", async () => {
    const w = await world();
    const f = loadFixture("website-build");
    const { release: _r, ...base } = f["envelope"] as { release?: unknown };
    await createCited(w.store, C, { client: C, jobNumber: w.job,
      envelope: { ...base, client: C, version: 40, status: "signed-off",
        signOff: { by: "operations-manager", date: "2027-07-01" } },
      body: f["body"] } as never);
    const a = await marketingAdjustmentAsked(w.env, C, w.job, client,
      "Make the phone number larger");
    expect(a.ok && a.round).toBe(1);
    const rec = await w.store.get(C, "job-adjustment", `${w.job}/001`);
    expect(rec.ok && rec.record.done).toBe(false);
    const again = await marketingAdjustmentAsked(w.env, C, w.job, client,
      "And the address");
    expect(again.ok).toBe(false); // the first round is still open
    const done = await passRound(w.env,
      { client: C, jobNumber: w.job, round: 1 }, "Larger phone number");
    expect(done.ok).toBe(true);
    // two rounds are included (LEDGER 4qr): the third is refused
    const next = await marketingAdjustmentAsked(w.env, C, w.job, client,
      "And the address");
    expect(next.ok && next.round).toBe(2);
    await passRound(w.env,
      { client: C, jobNumber: w.job, round: 2 }, "Address added");
    const third = await marketingAdjustmentAsked(w.env, C, w.job, client,
      "And the hours");
    expect(!third.ok && third.code).toBe("rounds-used");
  });
  it("only the client approves; an agent's approval is refused",
    async () => {
      const w = await world();
      const a = { client: C, jobNumber: w.job, version: 1, at: w.now(),
        approvedBy: { name: "Layla", role: "founder" }, proof: "chat" };
      expect((await marketingFinalApproval(w.env, agent, a)).ok).toBe(false);
      await passFloor(w.env, C, w.job, 1);
      expect((await marketingFinalApproval(w.env, client, a)).ok)
        .toBe(true);
    });
  it("the launch stays refused without a live check", async () => {
    const w = await world();
    await marketingHostingAnswered(w.env, C, w.job, client, { host:
      "cloudflare", registrar: "Cloudflare", domain: "rimal.example",
      dnsHolder: "cloudflare" });
    const k = { client: C, job: w.job, artifact: "website-launch",
      kind: "sign-off" as const, role: "operations-manager", round: 1 };
    await marketingStartJobStep(w.env, k, agent, "sonnet", 1);
    await passFloor(w.env, C, w.job, 1);
    await marketingFinalApproval(w.env, client, { client: C,
      jobNumber: w.job, version: 1, at: w.now(), approvedBy: { name:
        "Layla", role: "founder" }, proof: "chat" });
    const r = await marketingCloseStep(w.env, k, agent, "approved");
    expect(r.ok ? "" : r.message).toContain("not checked live");
    await marketingFileLiveCheck(w.env, agent, { client: C,
      jobNumber: w.job, domain: "rimal.example", version: 1, at: w.now(),
      https: true, dnsPointsAtHost: true, pages: [{ path: "/",
        status: 200, matchesBuild: true }], passed: true });
    const w2 = await marketingCloseStep(w.env, k, agent, "approved");
    expect(w2.ok ? "" : w2.message).not.toContain("not checked live");
  });
});
