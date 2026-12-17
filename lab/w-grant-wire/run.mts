// The live run (LEDGER 4kg): no token is held in this environment, so
// the real Cloudflare API is only asked, read-only, to refuse a made-up
// token (verify), and the whole flow is run on the scripted API with a
// realistic case. No DNS is changed on any real domain.
import {
  marketingMemoryHost, marketingOpenJob,
} from "../../packages/marketing/src/marketing/index";
import { fetchHttp, withTimeout } from "../../packages/site-deploy/src/index";
import {
  marketingCfVerify, marketingConnectCloudflare,
} from "../../packages/domain-connect/src/index";
import { cfWorld } from "../../packages/domain-connect/tests/cf-kit";
import { loadLog } from "../../packages/domain-connect/src/connect-book";

const out: Record<string, unknown> = { at: new Date().toISOString() };
const real = withTimeout(fetchHttp, 15_000);
out["realApiBogusToken"] = await marketingCfVerify(
  { http: real, token: "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMN" });

const D = "palm-bakery.ae", TOKEN = "cfut_live_run_scripted_1234";
const h = marketingMemoryHost();
const now = () => new Date().toISOString();
const { store, secrets } = h.ports;
await store.create("operator-own", "client-number", { client: "operator-own",
  n: 7, owner: "palm-bakery", at: now() });
await store.create("palm-bakery", "client-file", { client: "palm-bakery",
  number: "C-0007", strict: true, createdAt: now() });
const j = await marketingOpenJob({ store, now }, { client: "palm-bakery",
  kind: "website", title: "Site",
  by: { kind: "agent", id: "account-manager" } });
if (!j.ok) throw new Error(j.message);
const cf = cfWorld({ token: TOKEN, zone: D, records: [
  { id: "m1", type: "MX", name: D, content: "mx.mail.example" },
  { id: "a1", type: "A", name: D, content: "203.0.113.9" }] });
const enc = (s: string) => new TextEncoder().encode(s);
const site = async (r: { url: string }) => ({ status: 200, headers: {},
  body: enc(r.url.includes("dns.google") ? "{\"Status\":3}" : "<html>") });
const r = await marketingConnectCloudflare({ env: { store, now }, secrets,
  adapter: h.capabilities.adapter, api: cf.http, http: site,
  lookup: { ns: async () => [], txt: async () => [], cname: async () => [],
    a: async () => ["192.0.2.10"] },
  records: { ip: "192.0.2.10", cname: "site.host.example" },
  now: new Date(), lang: "en" }, { client: "palm-bakery",
  job: j.job.number, domain: D, token: TOKEN, validForHours: 24 });
out["outcome"] = r;
out["changeLog"] = r.ok ? await loadLog({ store, now }, "palm-bakery",
  r.grant.id) : null;
out["requestsSentToCloudflare"] = cf.sent.map((s) =>
  `${s.method} ${s.path}`);
out["zoneAfter"] = cf.records;
const text = JSON.stringify(out, null, 2);
if (text.includes(TOKEN)) throw new Error("the token is in the output");
console.log(text);
