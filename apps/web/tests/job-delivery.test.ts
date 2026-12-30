import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { createCited } from
  "../../../packages/marketing/tests/marketing/services/inputs-kit";
import { writeBuild } from "@payroll/marketing-site-deploy";
import { marketingCloseStep, marketingStartJobStep }
  from "@payroll/marketing/marketing";
import { jobAct, jobOf } from "../src/server/data/mine-job";
import { autoLiveCheck } from "../src/server/job-delivery";
import { payByEvent } from "./pay-by-event";
import { CLIENT, jobWorld } from "./job-world";
import { loadFixture } from
  "../../../packages/contract/tests/marketing-fixture";

// LEDGER 4lo, 4lt: the client's job page. Payment of its own order
// releases its build; hosting, changes, approval and the live check
// are recorded through the packages' functions; the launch is refused
// until all three records exist.
type W = Awaited<ReturnType<typeof jobWorld>>;
let w: W;
beforeAll(async () => { w = await jobWorld({ list: true }); }, 120_000);
afterAll(async () => { await w?.kit.close(); });
const form = (o: Record<string, string>) => {
  const f = new FormData();
  for (const [k, v] of Object.entries(o)) f.set(k, v);
  return f;
};
const view = async () => {
  const r = await jobOf(w.owner, CLIENT, w.job);
  if (!r.ok) throw new Error(r.message);
  return r.value;
};

describe("payment releases the build of its own order", () => {
  it("holds the build while the order is unpaid", async () => {
    const v = await view();
    expect(v.order).toBe(w.orderId);
    expect(v.paid).toBe(false);
    expect(v.gate).toMatchObject({ ok: false, code: "unpaid" });
  });
  it("is not released by another order's payment", async () => {
    const other = await w.w.book.order(CLIENT, w.orderId);
    if (!other) throw new Error("no order");
    await w.w.book.saveOrder({ ...other, id: `${CLIENT}-study`,
      tier: "study", state: "paid" });
    expect((await view()).gate.ok).toBe(false);
  });
  it("is released when its own order is paid", async () => {
    await payByEvent(w.w, CLIENT, w.orderId);
    const v = await view();
    expect(v.paid).toBe(true);
    expect(v.gate.ok).toBe(true);
  });
});

describe("hosting, changes, approval and the live check", () => {
  it("none yet records no domain and shows the steps", async () => {
    const r = await jobAct(w.owner, CLIENT, w.job, "saveHosting",
      form({ host: "none-yet" }));
    expect(r.ok).toBe(true);
    const v = await view();
    expect(v.hosting?.host).toBe("none-yet");
    expect(v.steps.length).toBeGreaterThan(0);
  });
  it("a member may not act for the client", async () => {
    const r = await jobAct(w.member, CLIENT, w.job, "askChange",
      form({ request: "Bigger logo" }));
    expect(r.ok).toBe(false);
  });
  it("Cloudflare is recorded with its domain", async () => {
    const r = await jobAct(w.owner, CLIENT, w.job, "saveHosting",
      form({ host: "cloudflare", registrar: "Cloudflare",
        domain: "kestrel.example" }));
    expect(r.ok).toBe(true);
    expect((await view()).hosting).toMatchObject({ host: "cloudflare",
      domain: "kestrel.example" });
  });
  it("a change before there is a build is refused", async () => {
    const r = await jobAct(w.owner, CLIENT, w.job, "askChange",
      form({ request: "Make the phone number larger" }));
    expect(r.ok).toBe(false);
    expect((await view()).rounds).toHaveLength(0);
    const none = await jobAct(w.owner, CLIENT, w.job, "approveFinal",
      form({}));
    expect(none.ok).toBe(false);
    const f = loadFixture("website-build");
    const { release: _r, ...base } = f["envelope"] as { release?: unknown };
    const put = await createCited(w.kit.ports.store, CLIENT, {
      client: CLIENT, jobNumber: w.job, envelope: { ...base,
        client: CLIENT, version: 40, status: "signed-off",
        signOff: { by: "operations-manager", date: "2027-07-01" } },
      body: f["body"] } as never);
    expect(put.ok ? "" : put.message).toBe("");
  });
  it("one change opens one round, and a second waits", async () => {
    const a = await jobAct(w.owner, CLIENT, w.job, "askChange",
      form({ request: "Make the phone number larger" }));
    expect(a.ok).toBe(true);
    expect((await view()).rounds).toHaveLength(1);
    const b = await jobAct(w.owner, CLIENT, w.job, "askChange",
      form({ request: "And the address" }));
    expect(b.ok).toBe(false);
  });
  it("the launch is refused until approval and a live check", async () => {
    const k = { client: CLIENT, job: w.job, artifact: "website-launch",
      kind: "sign-off" as const, role: "operations-manager", round: 1 };
    const env = { store: w.kit.ports.store, now: () =>
      new Date().toISOString() };
    const agent = { kind: "agent", id: "operations-manager" } as const;
    await marketingStartJobStep(env, k, agent, "sonnet", 1);
    const first = await marketingCloseStep(env, k, agent, "approved");
    expect(first.ok ? "" : first.message).toContain("not approved");
  });
  it("4qz: the live check is the system's: with no domain or no built "
    + "site it waits and tries again", async () => {
    const none = await autoLiveCheck(w.kit, CLIENT, "C-9999-J009");
    expect(none).toMatchObject({ ok: false, code: "no-hosting" });
    const r = await autoLiveCheck(w.kit, CLIENT, w.job);
    expect(r).toMatchObject({ ok: false, code: "no-build" });
    expect(!r.ok && "retryInMs" in r && r.retryInMs).toBeGreaterThan(0);
  });
});

describe("a job page over unread tasks", () => {
  it("says it cannot be read and is no page error", async () => {
    const store = w.kit.ports.store as any;
    const real = store.list.bind(store);
    store.list = (c: string, k: string, f?: unknown) =>
      ["task", "period-budget", "scope"].includes(k)
      || (k === "signup-order" && f)
        ? Promise.resolve(k === "task" ? { ok: false,
          code: "transaction-failed", message: "down" }
          : { ok: true, records: [] })
        : real(c, k, f);
    try {
      expect(await view()).toMatchObject({ cannotRead: true });
    } finally { store.list = real; }
  });
});

describe("the client says the site is up (4qt: we never host)", () => {
  const PAGE = "<h1>Kestrel</h1>";
  const serves = (body: string) => ({ http: async () => ({ status: 200,
    headers: {}, body: new TextEncoder().encode(body) }) });
  const done = (o: Record<string, string>, body: string) => jobAct(w.owner,
    CLIENT, w.job, "checkConnected", form(o), serves(body));
  it("identical pages pass, at any host and any address", async () => {
    const builds = fs.mkdtempSync(path.join(os.tmpdir(), "up-"));
    vi.stubEnv("MARKETING_BUILDS_DIR", builds);
    writeBuild({ root: builds, name: w.job.toLowerCase() },
      [{ path: "index.html", bytes: new TextEncoder().encode(PAGE) }]);
    await jobAct(w.owner, CLIENT, w.job, "saveHosting", form({
      host: "other", registrar: "Zed Hosting", domain: "zed.example" }));
    expect((await done({}, PAGE)).ok).toBe(true);
  });
  it("another page gets the waiting line, in the language", async () => {
    const en = await done({}, "<h1>Parked</h1>");
    expect(en).toMatchObject({ ok: false, code: "not-ready" });
    expect(en.message).toContain("still waiting for zed.example");
    const ar = await done({ lang: "ar" }, "<h1>Parked</h1>");
    expect(ar.message).toContain("zed.example");
    expect(ar.message).toMatch(/ننتظر/);
    vi.unstubAllEnvs();
  });
  it("shows no record of ours", async () => {
    expect(await view()).not.toHaveProperty("next");
  });
});
