import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { marketingCloseStep, marketingStartJobStep }
  from "@payroll/marketing/marketing";
import { jobAct, jobOf } from "../src/server/data/mine-job";
import { autoLiveCheck, connectCloudflare } from "../src/server/job-delivery";
import { cfWorld } from "../../../packages/domain-connect/tests/cf-kit";
import type { HostingDeps } from "@payroll/marketing-domain-connect";
import { payByEvent } from "./pay-by-event";
import { CLIENT, jobWorld } from "./job-world";
import { loadFixture } from
  "../../../packages/contract/tests/marketing-fixture";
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
    const put = await w.kit.ports.store.create(CLIENT, "document", {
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

describe("connecting the domain (LEDGER 4mb)", () => {
  const site = (ip: string, status = 200): HostingDeps => ({
    http: async () => ({ status, headers: {}, body: new Uint8Array() }),
    lookup: { ns: async () => [], txt: async () => [], cname: async () => [],
      a: async () => [ip] }, now: NOW,
    records: { ip: "192.0.2.10", cname: "site.host.test" },
    inviteTo: "ops@agency.test", redirectUri: "https://x.test/",
    lang: "en" });
  it("a GoDaddy domain gets the GoDaddy guide, in its language",
    async () => {
      const f = fixture("godaddy");
      await jobAct(w.owner, CLIENT, w.job, "saveHosting", form({
        host: "godaddy", registrar: "GoDaddy", domain: f.domain }));
      const deps = { ...site("0.0.0.0"), http: scripted(f),
        lookup: lookupOf(f) };
      const r = await jobOf(w.owner, CLIENT, w.job, deps);
      if (!r.ok) throw new Error(r.message);
      const n = r.value.next;
      expect(n?.kind === "connect" && n.guide).toMatchObject({
        ready: true, id: "godaddy", lang: "en" });
      expect(n?.kind === "connect" && n.route?.method)
        .toBe("manual-steps");
      expect(n?.kind === "connect" && n.route?.agentActs).toBe(false);
      const ar = await jobOf(w.owner, CLIENT, w.job, deps, "ar");
      const m = ar.ok ? ar.value.next : null;
      expect(m?.kind === "connect" && m.guide).toMatchObject({
        ready: true, lang: "ar" });
    });
  it("an unknown provider gets 'guide needed', not a generic guide",
    async () => {
      await jobAct(w.owner, CLIENT, w.job, "saveHosting", form({
        host: "other", registrar: "Zed Hosting", domain: "zed.example" }));
      const off = { ...site("0.0.0.0"), http: async () => {
        throw new Error("offline"); } };
      const r = await jobOf(w.owner, CLIENT, w.job, off);
      const n = r.ok ? r.value.next : null;
      expect(n?.kind === "connect" && n.guide).toEqual({ ready: false,
        text: "guide needed for Zed Hosting",
        servedBy: { kind: "agent", id: "web-developer", step: "guide",
          verb: "serves" } });
    });
  it("an unknown provider opens a guide task; once checked it is served",
    async () => {
      const t = await w.kit.ports.store.get(CLIENT, "guide-task",
        `${w.job}/zedhosting`);
      expect(t.ok && t.record.state).toBe("drafting");
      const at = new Date().toISOString();
      const put = await w.kit.ports.store.create("operator-own",
        "provider-guide", { id: "zedhosting", checked: true, built: true,
          arabicApproved: false, read: "2026-12-17",
          provider: { en: "Zed Hosting", ar: "زد" },
          root: { en: "@", ar: "@" }, nameServers: [],
          sources: [{ url: "https://help.zed.example/dns", about: at }],
          steps: [{ id: "a", text: { en: "Open DNS.", ar: "افتح." },
            screen: "DNS", source: 0 }, { id: "b", each: true,
            text: { en: "Add {type} {name} {value}",
              ar: "أضف {type} {name} {value}" }, screen: "Add",
            source: 0 }] });
      expect(put.ok ? "" : put.message).toBe("");
      const off = { ...site("0.0.0.0"), http: async () => {
        throw new Error("offline"); } };
      const r = await jobOf(w.owner, CLIENT, w.job, off);
      const n = r.ok ? r.value.next : null;
      expect(n?.kind === "connect" && n.guide).toMatchObject({
        ready: true, id: "zedhosting" });
      const ar = await jobOf(w.owner, CLIENT, w.job, off, "ar");
      const m = ar.ok ? ar.value.next : null;
      expect(m?.kind === "connect" && m.guide.ready).toBe(false);
    });
  it("a missing record gets the plain sentence, in the language",
    async () => {
      const none = { ...site("0.0.0.0"), lookup: { ...site("").lookup,
        a: async () => [] as string[] } };
      const en = await jobAct(w.owner, CLIENT, w.job, "checkConnected",
        form({}), none);
      expect(en.message).toContain("has no A record yet");
      const ar = await jobAct(w.owner, CLIENT, w.job, "checkConnected",
        form({ lang: "ar" }), none);
      expect(ar.message).toMatch(/لا يوجد سجل A/);
    });
  it("a wrong record is told plainly, then the site passes", async () => {
    const bad = await jobAct(w.owner, CLIENT, w.job, "checkConnected",
      form({}), site("203.0.113.9"));
    expect(bad).toMatchObject({ ok: false, code: "not-ready" });
    expect(bad.message).toContain("still points to 203.0.113.9");
    expect(bad.message).toContain("192.0.2.10");
    const good = await jobAct(w.owner, CLIENT, w.job, "checkConnected",
      form({}), site("192.0.2.10"));
    expect(good.ok).toBe(true);
  });
});

describe("Cloudflare: the token given back on the job page", () => {
  const TOKEN = "cfut_web_secret_987";
  const ok = (ip: string): HostingDeps => ({
    http: async () => ({ status: 200, headers: {},
      body: new Uint8Array() }),
    lookup: { ns: async () => [], txt: async () => [], cname: async () => [],
      a: async () => [ip] }, now: new Date(),
    records: { ip: "192.0.2.10", cname: "site.host.test" },
    inviteTo: "ops@agency.test", redirectUri: "https://x.test/",
    lang: "en" });
  const save = () => jobAct(w.owner, CLIENT, w.job, "saveHosting", form({
    host: "cloudflare", registrar: "Cloudflare", domain: "kestrel.example",
  }));
  it("seals it, makes the two records, ends the grant, tells where to "
    + "delete", async () => {
    await save();
    const cf = cfWorld({ token: TOKEN, zone: "kestrel.example" });
    const r = await connectCloudflare(w.kit, w.owner, CLIENT, w.job,
      form({ token: TOKEN, hours: "24" }), ok("192.0.2.10"), cf.http);
    expect(r).toEqual({ ok: true });
    expect(cf.records.map((x) => x.type)).toEqual(["A", "CNAME"]);
    const v = await view();
    expect(v.grant).toMatchObject({ state: "ended",
      domain: "kestrel.example" });
    expect(v.grant?.advice).toMatch(/dash\.cloudflare\.com\/profile/);
    expect(JSON.stringify(v)).not.toContain(TOKEN);
    expect(JSON.stringify(v.grant)).not.toContain("secret:");
  });
  it("a wrong token is told plainly and nothing is made", async () => {
    await save();
    const cf = cfWorld({ token: TOKEN, zone: "kestrel.example" });
    const r = await connectCloudflare(w.kit, w.owner, CLIENT, w.job,
      form({ token: "cfut_wrong", hours: "open" }), ok("192.0.2.10"),
      cf.http);
    expect(r).toMatchObject({ ok: false, code: "token-refused" });
    expect(JSON.stringify(r)).not.toContain("cfut_wrong");
    expect(cf.writes()).toHaveLength(0);
  });
  it("no token in the field is refused, never read from the chat",
    async () => {
      await save();
      const r = await connectCloudflare(w.kit, w.owner, CLIENT, w.job,
        form({}), ok("192.0.2.10"), cfWorld({ token: TOKEN }).http);
      expect(r).toMatchObject({ ok: false, code: "no-token" });
    });
  it("a member may not give a token for the client", async () => {
    const r = await jobAct(w.member, CLIENT, w.job, "connectCloudflare",
      form({ token: TOKEN }), ok("192.0.2.10"));
    expect(r.ok).toBe(false);
  });
});
