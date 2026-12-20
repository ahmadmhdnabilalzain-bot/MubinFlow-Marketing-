// The hosting step's next move (LEDGER 4mb): the answer is recorded,
// then the client is shown the guide (needed, until one is made for
// the provider) and the route its provider allows.
import { describe, expect, it } from "vitest";
import {
  marketingMemoryStore, marketingOpenJob, type MarketingJobEnv,
} from "@payroll/marketing/marketing";
import { marketingHostingNext, type HostingDeps } from "../src";
import { fixture, lookupOf, NOW, scripted } from "./kit";

const C = "demo-bakery", OP = "operator-own";
const client = { kind: "client", id: "owner" } as const;

async function world() {
  const store = marketingMemoryStore();
  const now = () => NOW.toISOString();
  const env: MarketingJobEnv = { store, now };
  await store.create(OP, "client-number", { client: OP, n: 3, owner: C,
    at: now() });
  await store.create(C, "client-file", { client: C, number: "C-0003",
    strict: true, createdAt: now() });
  const j = await marketingOpenJob(env, { client: C, kind: "website",
    title: "Site", by: { kind: "agent", id: "account-manager" } });
  return { env, store, job: j.ok ? j.job.number : "" };
}
const deps = (name: string, extra = {}): HostingDeps => {
  const f = fixture(name);
  return { http: scripted(f, extra), lookup: lookupOf(f, extra), now: NOW,
    records: { ip: "192.0.2.10", cname: "site.host.test" },
    inviteTo: "ops@agency.test",
    redirectUri: "https://app.mubinflow.ae/client/job", lang: "en" };
};

describe("after the client names the provider", () => {
  it("records it and shows the guide and the done button", async () => {
    const w = await world();
    const f = fixture("godaddy");
    const r = await marketingHostingNext(w.env, C, w.job, client,
      { host: "godaddy", registrar: "GoDaddy", domain: f.domain,
        dnsHolder: "godaddy" }, deps("godaddy"));
    if (!r.ok) throw new Error(r.message);
    expect(r.next).toMatchObject({ kind: "connect" });
    if (r.next.kind !== "connect") return;
    expect(r.next.guide).toMatchObject({ ready: true, id: "godaddy" });
    expect(r.next.route?.method).toBe("manual-steps");
    expect(r.next.route?.agentActs).toBe(false);
    const h = await w.store.get(C, "job-hosting", w.job);
    expect(h.ok && h.record.host).toBe("godaddy");
  });
  it("shows the Cloudflare token link", async () => {
    const w = await world();
    const f = fixture("cloudflare");
    const r = await marketingHostingNext(w.env, C, w.job, client,
      { host: "cloudflare", registrar: "Cloudflare", domain: f.domain,
        dnsHolder: "cloudflare" }, deps("cloudflare"));
    if (!r.ok || r.next.kind !== "connect") throw new Error("no next");
    expect(r.next.guide).toMatchObject({ ready: true, id: "cloudflare" });
    expect(r.next.route?.method).toBe("scoped-token");
    expect(r.next.route?.url).toContain("dash.cloudflare.com");
  });
  it("none yet gives the zip, not a connect step", async () => {
    const w = await world();
    const r = await marketingHostingNext(w.env, C, w.job, client,
      { host: "none-yet", registrar: "", dnsHolder: "unknown" },
      deps("godaddy"));
    expect(r.ok && r.next.kind).toBe("zip");
  });
  it("a provider that cannot be read still gets the guide", async () => {
    const w = await world();
    const bad = { ...deps("neither"), http: async () => {
      throw new Error("offline"); } };
    const r = await marketingHostingNext(w.env, C, w.job, client,
      { host: "other", registrar: "Tasjeel", domain: "bakery.example",
        dnsHolder: "unknown" }, bad);
    if (!r.ok || r.next.kind !== "connect") throw new Error("no next");
    expect(r.next.route).toBeNull();
    expect(r.next.guide).toMatchObject({ ready: true, id: "tasjeel" });
  });
  it("an unknown provider gets \"guide needed\", never a generic one",
    async () => {
      const w = await world();
      const bad = { ...deps("neither"), http: async () => {
        throw new Error("offline"); } };
      const r = await marketingHostingNext(w.env, C, w.job, client,
        { host: "other", registrar: "Zed Hosting", domain: "bakery.example",
          dnsHolder: "unknown" }, bad);
      if (!r.ok || r.next.kind !== "connect") throw new Error("no next");
      expect(r.next.guide).toMatchObject({ ready: false,
        text: "guide needed for Zed Hosting" });
    });
  it("the guide is in the client's language", async () => {
    const w = await world();
    const f = fixture("godaddy");
    const r = await marketingHostingNext(w.env, C, w.job, client,
      { host: "godaddy", registrar: "GoDaddy", domain: f.domain,
        dnsHolder: "godaddy" }, { ...deps("godaddy"), lang: "ar" });
    if (!r.ok || r.next.kind !== "connect" || !r.next.guide.ready) {
      throw new Error("no guide");
    }
    expect(r.next.guide.lang).toBe("ar");
    expect(r.next.guide.steps[0]?.text).toMatch(/[\u0600-\u06FF]/);
  });
  it("a refused answer gives no next step", async () => {
    const w = await world();
    const r = await marketingHostingNext(w.env, C, w.job, client,
      { host: "cloudflare", registrar: "Cloudflare",
        dnsHolder: "cloudflare" }, deps("cloudflare"));
    expect(r.ok).toBe(false);
  });
});

describe("4qt: the link-up after a zip hand-over", () => {
  it("4qt: naming a host from the record shows the guide and closes "
    + "the no-host follow-up", async () => {
    const w = await world();
    const id = `${w.job}/no-host-yet`;
    await w.store.create(C, "client-followup", { id, client: C,
      jobNumber: w.job, kind: "no-host-yet", state: "open",
      raisedAt: NOW.toISOString(), reminders: [{ afterDays: 30,
        dueAt: NOW.toISOString() }] });
    const f = fixture("cloudflare");
    const r = await marketingHostingNext(w.env, C, w.job, client,
      { host: "cloudflare", registrar: "Cloudflare", domain: f.domain,
        dnsHolder: "cloudflare" }, deps("cloudflare"));
    expect(r.ok && r.next.kind).toBe("connect");
    const up = await w.store.get(C, "client-followup", id);
    expect(up.ok && up.record.state).toBe("closed");
    expect(up.ok && up.record.closedBy).toBe("client:owner");
  });
});
