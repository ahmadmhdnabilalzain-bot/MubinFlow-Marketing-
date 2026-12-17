// Live run (LEDGER 4kg) of the hosting next step: marketingHostingNext
// for a client whose domain is at GoDaddy and one at Cloudflare, with
// the real tools: real HTTPS discovery and real DNS-over-HTTPS reads.
// Read-only: no DNS change is made to any domain, no provider apply
// address is called. The job is a made-up one in a memory store.
// Usage, from packages/domain-connect:
//   node --import tsx ../../lab/w-chart-partials/live-run.ts <domain>...
import {
  marketingMemoryStore, marketingOpenJob, type MarketingJobEnv,
} from "../../packages/marketing/src/marketing";
import {
  dohLookup, marketingHostingNext, marketingLiveHttp,
} from "../../packages/domain-connect/src";

const C = "demo-bakery";
const [godaddy, cloudflare] = process.argv.slice(2);
if (!godaddy || !cloudflare) throw new Error("give two domains");

async function ask(domain: string, host: "godaddy" | "cloudflare") {
  const store = marketingMemoryStore();
  const now = () => new Date().toISOString();
  const env: MarketingJobEnv = { store, now };
  await store.create("operator-own", "client-number", { client:
    "operator-own", n: 3, owner: C, at: now() });
  await store.create(C, "client-file", { client: C, number: "C-0003",
    strict: true, createdAt: now() });
  const j = await marketingOpenJob(env, { client: C, kind: "website",
    title: "Site", by: { kind: "agent", id: "account-manager" } });
  if (!j.ok) throw new Error(j.message);
  const r = await marketingHostingNext(env, C, j.job.number,
    { kind: "client", id: "owner" }, { host, registrar: host, domain,
      dnsHolder: host }, { http: marketingLiveHttp,
      lookup: dohLookup(marketingLiveHttp), now: new Date(),
      records: { ip: "192.0.2.10", cname: "site.host.test" },
      inviteTo: "ops@agency.test", lang: "en",
      redirectUri: "https://app.mubinflow.ae/client/job" });
  if (!r.ok) throw new Error(r.message);
  const n = r.next;
  if (n.kind !== "connect") return { domain, next: n.kind };
  return { domain, receivedBy: r.receivedBy.id, next: n.kind,
    provider: n.provider, note: n.note,
    route: n.route && { method: n.route.method, agentActs:
      n.route.agentActs, url: n.route.url?.slice(0, 80),
      preparedBy: n.route.preparedBy.id },
    guide: n.guide.ready ? { id: n.guide.id, steps: n.guide.steps.length,
      servedBy: n.guide.servedBy.id } : { text: n.guide.text },
    preparedBy: n.preparedBy.id,
    path: n.path && { hostType: n.path.hostType, dns: n.path.dns,
      asks: n.path.asks.map((a) => `${a.what} [${a.via}]`),
      notes: n.path.notes } };
}

console.log(JSON.stringify([await ask(godaddy, "godaddy"),
  await ask(cloudflare, "cloudflare")], null, 2));
