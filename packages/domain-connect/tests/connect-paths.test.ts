// The hosting step walked through every answer the client can give
// (LEDGER 4lo, 4mb): have a domain at a provider we know, buy one,
// already on a host of ours. Each answer must reach its own next move,
// and the connect path the site-deploy package picks for it.
import { describe, expect, it } from "vitest";
import {
  connectPath, type HostingAnswer,
} from "@payroll/marketing-site-deploy";
import {
  marketingConnectNext, marketingHostingNext, type HostingDeps,
} from "../src";
import {
  MARKETING_HOST_CHOICES, marketingMemoryStore, marketingOpenJob,
  type MarketingJobEnv,
} from "@payroll/marketing/marketing";
import { fixture, lookupOf, NOW, scripted } from "./kit";

const C = "demo-bakery";
const client = { kind: "client", id: "owner" } as const;

async function world() {
  const store = marketingMemoryStore();
  const now = () => NOW.toISOString();
  const env: MarketingJobEnv = { store, now };
  await store.create("operator-own", "client-number", { client:
    "operator-own", n: 3, owner: C, at: now() });
  await store.create(C, "client-file", { client: C, number: "C-0003",
    strict: true, createdAt: now() });
  const j = await marketingOpenJob(env, { client: C, kind: "website",
    title: "Site", by: { kind: "agent", id: "account-manager" } });
  return { env, job: j.ok ? j.job.number : "" };
}
const deps = (name: string): HostingDeps => {
  const f = fixture(name);
  return { http: scripted(f), lookup: lookupOf(f), now: NOW,
    records: { ip: "192.0.2.10", cname: "site.host.test" },
    inviteTo: "ops@agency.test", lang: "en",
    redirectUri: "https://app.mubinflow.ae/client/job" };
};
const answer = (o: Partial<HostingAnswer>): HostingAnswer => ({
  host: "other", registrar: "a registrar", dnsHolder: "unknown", ...o });

describe("have a domain: connect, with the connect path", () => {
  it.each([["godaddy", "godaddy"], ["cloudflare", "cloudflare"]] as const)(
    "%s domain", async (name, holder) => {
      const f = fixture(name);
      const a = answer({ host: name, registrar: name, dnsHolder: holder });
      const r = await marketingConnectNext(f.domain, name, deps(name), a);
      if (r.kind !== "connect") throw new Error("not a connect step");
      expect(r.guide).toMatchObject({ ready: true, id: name });
      expect(r.path).toEqual(connectPath(a));
      expect(r.path?.dns).toEqual({ kind: "api", provider: holder });
      expect(r.path?.clientBuys).toBe(false);
    });
  it("without the answer there is no path, only the route", async () => {
    const f = fixture("godaddy");
    const r = await marketingConnectNext(f.domain, "godaddy",
      deps("godaddy"));
    expect(r.kind === "connect" && r.path).toBeUndefined();
  });
});

describe("buy one: the buy steps, never a purchase by us", () => {
  it("none yet gives buy with the client-buys path", async () => {
    const w = await world();
    const r = await marketingHostingNext(w.env, C, w.job, client,
      { host: "none-yet", registrar: "", dnsHolder: "unknown" },
      deps("godaddy"));
    if (!r.ok) throw new Error(r.message);
    expect(r.next.kind).toBe("buy");
    expect(r.next.path?.clientBuys).toBe(true);
    expect(r.next.path?.clientSteps.join(" ")).toContain("never buy");
  });
});

describe("already on our host: the host's own adapter is asked for", () => {
  it.each(["uae-registrar"] as const)("%s", async (host) => {
    const w = await world();
    const f = fixture("godaddy");
    const a = answer({ host, registrar: host, dnsHolder: "host" });
    const r = await marketingHostingNext(w.env, C, w.job, client,
      { host, registrar: host, domain: f.domain, dnsHolder: "host" },
      deps("godaddy"));
    if (!r.ok || r.next.kind !== "connect") throw new Error("no connect");
    expect(r.next.path).toEqual(connectPath(a));
    expect(r.next.path?.hostType).not.toBeNull();
    expect(r.next.path?.asks[0]?.via).toBe("secure-form");
  });
});

describe("a cPanel host is connected through its own adapter", () => {
  it("cpanel", async () => {
    const f = fixture("godaddy");
    const a = answer({ host: "cpanel", registrar: "cpanel",
      dnsHolder: "host" });
    const r = await marketingConnectNext(f.domain, "cpanel",
      deps("godaddy"), a);
    expect(r.kind === "connect" && r.path?.hostType).toBe("cpanel");
  });
});

describe("every answer reaches a next move", () => {
  it.each(MARKETING_HOST_CHOICES)("%s", async (host) => {
    const w = await world();
    const f = fixture("godaddy");
    const r = await marketingHostingNext(w.env, C, w.job, client,
      { host, registrar: host, domain: host === "none-yet" ? "" : f.domain,
        dnsHolder: "unknown" }, deps("godaddy"));
    if (!r.ok) throw new Error(r.message);
    expect(r.next.kind).toBe(host === "none-yet" ? "buy" : "connect");
    expect(r.next.path).toEqual(connectPath(answer({ host, registrar:
      host })));
  });
});
