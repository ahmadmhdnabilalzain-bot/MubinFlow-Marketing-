import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { marketingCloseStep, marketingStartJobStep }
  from "@payroll/marketing/marketing";
import { jobAct, jobLiveCheck, jobOf } from "../src/server/data/mine-job";
import { runLiveCheck } from "../src/server/job-delivery";
import type { HostingDeps } from "@payroll/marketing-domain-connect";
import { CLIENT, jobWorld } from "./job-world";
import {
  fixture, lookupOf, NOW, scripted,
} from "../../../packages/domain-connect/tests/kit";

// LEDGER 4lo, 4lt: the client's job page. Payment of its own order
// releases its build; hosting, changes, approval and the live check
// are recorded through the packages' functions; the launch is refused
// until all three records exist.
type W = Awaited<ReturnType<typeof jobWorld>>;
let w: W;
beforeAll(async () => { w = await jobWorld(); }, 120_000);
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
    await w.w.flow.markPaid(CLIENT, w.orderId, "operator-own");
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
    const none = await jobAct(w.owner, CLIENT, w.job, "approveFinal",
      form({}));
    expect(none.ok).toBe(false);
  });
  it("the live check is the operator's, and a client may not run it",
    async () => {
      const no = await jobLiveCheck(w.owner, CLIENT, w.job,
        form({ build: "none" }));
      expect(no.ok).toBe(false);
      const bad = await runLiveCheck(w.kit, CLIENT, w.job,
        form({ build: "../x" }));
      expect(bad.ok).toBe(false);
    });
});

describe("connecting the domain (LEDGER 4mb)", () => {
  const site = (ip: string, status = 200): HostingDeps => ({
    http: async () => ({ status, headers: {}, body: new Uint8Array() }),
    lookup: { ns: async () => [], txt: async () => [], cname: async () => [],
      a: async () => [ip] }, now: NOW,
    records: { ip: "192.0.2.10", cname: "site.host.test" },
    inviteTo: "ops@agency.test", redirectUri: "https://x.test/" });
  it("shows the provider's route and the guide needed", async () => {
    const f = fixture("godaddy");
    await jobAct(w.owner, CLIENT, w.job, "saveHosting", form({
      host: "godaddy", registrar: "GoDaddy", domain: f.domain }));
    const r = await jobOf(w.owner, CLIENT, w.job, { ...site("0.0.0.0"),
      http: scripted(f), lookup: lookupOf(f) });
    if (!r.ok) throw new Error(r.message);
    expect(r.value.next).toMatchObject({ kind: "connect",
      guide: { ready: false } });
    expect(r.value.next?.kind === "connect" && r.value.next.route?.method)
      .toBe("delegate-invite");
  });
  it("tells the client what is still wrong, then passes", async () => {
    const bad = await jobAct(w.owner, CLIENT, w.job, "checkConnected",
      form({}), site("203.0.113.9"));
    expect(bad).toMatchObject({ ok: false, code: "not-ready" });
    expect(bad.message).toContain("192.0.2.10");
    const good = await jobAct(w.owner, CLIENT, w.job, "checkConnected",
      form({}), site("192.0.2.10"));
    expect(good.ok).toBe(true);
  });
});
