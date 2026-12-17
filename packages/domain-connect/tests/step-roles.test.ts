// The agent named on each hosting step (LEDGER 4lx): the account
// manager receives the answer; the web developer prepares the
// connection, serves the guide and makes the grant's changes.
import { describe, expect, it } from "vitest";
import {
  marketingMemoryStore, marketingOpenJob, type MarketingJobEnv,
} from "@payroll/marketing/marketing";
import { marketingHostingNext, type HostingDeps } from "../src";
import { fixture, lookupOf, NOW, scripted } from "./kit";

const C = "demo-bakery";

async function ask(name: string) {
  const store = marketingMemoryStore();
  const now = () => NOW.toISOString();
  const env: MarketingJobEnv = { store, now };
  await store.create("operator-own", "client-number", { client:
    "operator-own", n: 3, owner: C, at: now() });
  await store.create(C, "client-file", { client: C, number: "C-0003",
    strict: true, createdAt: now() });
  const j = await marketingOpenJob(env, { client: C, kind: "website",
    title: "Site", by: { kind: "agent", id: "account-manager" } });
  if (!j.ok) throw new Error(j.message);
  const f = fixture(name);
  const d: HostingDeps = { http: scripted(f), lookup: lookupOf(f),
    now: NOW, records: { ip: "192.0.2.10", cname: "site.host.test" },
    inviteTo: "ops@agency.test", lang: "en",
    redirectUri: "https://app.mubinflow.ae/client/job" };
  return marketingHostingNext(env, C, j.job.number,
    { kind: "client", id: "owner" }, { host: name === "godaddy"
      ? "godaddy" : "cloudflare", registrar: name, domain: f.domain,
    dnsHolder: name === "godaddy" ? "godaddy" : "cloudflare" }, d);
}

describe("agents on the hosting steps", () => {
  it.each(["cloudflare", "godaddy"])("%s: who does what", async (n) => {
    const r = await ask(n);
    if (!r.ok || r.next.kind !== "connect") throw new Error("no next");
    expect(r.receivedBy).toMatchObject({ id: "account-manager" });
    expect(r.next.preparedBy).toMatchObject({ id: "web-developer",
      step: "connection", verb: "prepares" });
    expect(r.next.guide.servedBy).toMatchObject({ id: "web-developer",
      step: "guide", verb: "serves" });
    expect(r.next.route?.preparedBy).toMatchObject({ id: "web-developer" });
  });
});
