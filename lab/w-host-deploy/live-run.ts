// The live run of LEDGER 4kg for "hosting, adjustments and live deploy"
// (4lo): a made-up client's website job on the file host, the real
// gate, the real live check over real HTTPS to a local stand-in host
// (a self-signed certificate the check trusts by pinning it, not by
// switching verification off). DNS is a stand-in resolver: there is no
// real domain, and no client domain is touched. No paid call.
// Usage, from packages/host-file:
//   node --import tsx ../../lab/w-host-deploy/live-run.ts <scratch>
import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { createServer } from "node:https";
import { request } from "node:https";
import type { AddressInfo } from "node:net";
import { join } from "node:path";
import {
  marketingAskAdjustment, marketingCloseStep, marketingAdjustmentMade,
  marketingAdjustmentReviewed,
  marketingFileLiveCheck, marketingFinalApproval, marketingJobFolder,
  marketingLogEvent, marketingOpenJob, marketingRecordHosting,
  marketingStartJobStep,
} from "../../packages/marketing/src/marketing";
import { openFileHost } from "../../packages/host-file/src";
import {
  connectPath, liveCheck, recordProblems, type Http, type Resolver,
} from "../../packages/site-deploy/src";
import { loadFixture }
  from "../../packages/contract/tests/marketing-fixture";

const arg = process.argv[2];
if (!arg) throw new Error("give a scratch folder outside the repository");
mkdirSync(arg, { recursive: true });
const DOMAIN = "rimal-cafe.example";
const out = (s: string) => console.log(s);
const checks: [string, unknown, unknown][] = [];
const expect = (what: string, want: unknown, got: unknown) =>
  checks.push([what, want, got]);

// --- the stand-in host: HTTPS with a certificate we made ---------------
execFileSync("openssl", ["req", "-x509", "-newkey", "rsa:2048", "-nodes",
  "-keyout", join(arg, "key.pem"), "-out", join(arg, "cert.pem"),
  "-days", "1", "-subj", `/CN=${DOMAIN}`, "-addext",
  `subjectAltName=DNS:${DOMAIN}`], { stdio: "ignore" });
const cert = readFileSync(join(arg, "cert.pem"));
const docroot = new Map<string, string>();
const server = createServer({ key: readFileSync(join(arg, "key.pem")),
  cert }, (req, res) => {
  const body = docroot.get(req.url ?? "/");
  res.statusCode = body === undefined ? 404 : 200;
  res.end(body ?? "not found");
});
await new Promise<void>((r) => server.listen(0, "127.0.0.1", r));
const port = (server.address() as AddressInfo).port;

/** The Http seam: real TLS to the stand-in, certificate pinned, host
 * name checked against it. */
const http: Http = (r) => new Promise((resolve, reject) => {
  const u = new URL(r.url);
  const q = request({ host: "127.0.0.1", port, path: u.pathname,
    method: r.method, servername: u.hostname, ca: cert,
    headers: { host: u.hostname } }, (res) => {
    const parts: Buffer[] = [];
    res.on("data", (c: Buffer) => parts.push(c));
    res.on("end", () => resolve({ status: res.statusCode ?? 0,
      headers: {}, body: new Uint8Array(Buffer.concat(parts)) }));
  });
  q.on("error", reject);
  q.end();
});
let dnsAnswer = ["203.0.113.9"];
const resolver: Resolver = { a: async () => dnsAnswer,
  cname: async () => [] };

// --- the built site ----------------------------------------------------
const enc = (s: string) => new TextEncoder().encode(s);
const built = [
  { path: "/", bytes: enc("<h1>Rimal Cafe</h1><p>Open daily.</p>") },
  { path: "/menu", bytes: enc("<h1>Menu</h1><p>Coffee, dates.</p>") }];
const publish = (stale = false) => {
  docroot.clear();
  for (const p of built) {
    docroot.set(p.path, new TextDecoder().decode(p.bytes));
  }
  if (stale) docroot.set("/menu", "<h1>Old menu</h1>");
};

// --- the job -----------------------------------------------------------
const opened = await openFileHost(join(arg, "host"));
if (!opened.ok) throw new Error(opened.message);
const store = opened.host.ports.store;
let tick = 0;
const now = () => new Date(Date.UTC(2026, 11, 16, 9, 0, tick++))
  .toISOString();
const env = { store, now };
const C = "rimal-cafe", OP = "operator-own";
await store.create(OP, "client-number", { client: OP, n: 7, owner: C,
  at: now() });
await store.create(C, "client-file", { client: C, number: "C-0007",
  strict: true, createdAt: now() });
const agent = { kind: "agent", id: "operations-manager" } as const;
const owner = { kind: "client", id: "owner" } as const;
const j = await marketingOpenJob(env, { client: C, kind: "website",
  title: "Website", by: agent });
if (!j.ok) throw new Error(j.message);
const job = j.job.number;
const k = { client: C, job, artifact: "website-launch",
  kind: "sign-off" as const, role: "operations-manager", round: 1 };
await marketingStartJobStep(env, k, agent, "sonnet", 1);
const fx = loadFixture("website-build");
const V = 10;
await store.create(C, "document", { client: C, jobNumber: job,
  envelope: { ...fx["envelope"], client: C, version: V },
  body: fx["body"] } as never);
out(`# Live run: hosting, adjustments and live deploy (job ${job})\n`);

out("## 1. Where is the site hosted?\n");
const answer = { host: "cpanel", registrar: "A UAE registrar",
  dnsHolder: "uae-registrar" } as const;
const path = connectPath(answer);
out(`path: file adapter \`${path.hostType}\`, DNS \`${path.dns.kind}\``);
for (const a of path.asks) out(`- asks: ${a.what} (${a.via})`);
expect("cPanel path uses the cpanel adapter", "cpanel", path.hostType);
const h = await marketingRecordHosting(env, { client: C, jobNumber: job,
  ...answer, at: now(), by: agent });
expect("hosting recorded", true, h.ok);

out("\n## 2. Adjustment rounds\n");
for (const [i, ask] of ["Make the phone number bigger",
  "Swap the second photo"].entries()) {
  await marketingAskAdjustment(env, owner, { client: C, jobNumber: job,
    request: ask });
  await marketingAdjustmentMade(env, { client: C, job: job,
  round: i + 1 }, { kind: "agent", id: "web-developer" }, `Done: ${ask}`);
await marketingAdjustmentReviewed(env, { client: C, job: job,
  round: i + 1 }, { kind: "agent", id: "quality-reviewer" },
  "approved", `Done: ${ask}`);
  out(`round ${i + 1}: asked, changed, done`);
}

out("\n## 3. The client approves the final version\n");
const ap = await marketingFinalApproval(env, owner, { client: C,
  jobNumber: job, version: V, at: now(),
  approvedBy: { name: "Layla", role: "founder" },
  proof: "client message in the job chat" });
expect("approval recorded", true, ap.ok);

out("\n## 4. Files handed over, nothing live: the launch will not close\n");
const files = await marketingCloseStep(env, k, agent, "approved");
out(`close the launch: ${files.ok ? "closed" : files.message}`);
expect("launch refused on files alone", false, files.ok);
const jc = await marketingLogEvent(env, { client: C, job, by: agent,
  kind: "closed", what: "closed" });
out(`close the job: ${jc.ok ? "closed" : jc.message}`);
expect("job refused on files alone", false, jc.ok);

const fileCheck = async (label: string, pointsAt: string) => {
  const r = await liveCheck(http, resolver, { domain: DOMAIN,
    pointsAt: { type: "A", content: pointsAt }, pages: built, version: V,
    at: now() });
  out(`${label}: passed=${r.passed} https=${r.https} `
    + `dns=${r.dnsPointsAtHost} ${r.problems.join("; ")}`);
  const { problems: _p, ...rec } = r;
  const f = await marketingFileLiveCheck(env, agent,
    { client: C, jobNumber: job, ...rec });
  if (!f.ok) throw new Error(f.message);
  return r;
};

out("\n## 5. Deployed, but DNS still points elsewhere\n");
publish();
dnsAnswer = ["203.0.113.9"];
expect("DNS wrong fails", false,
  (await fileCheck("live check 1", "127.0.0.1")).passed);
const c1 = await marketingCloseStep(env, k, agent, "approved");
out(`close the launch: ${c1.ok ? "closed" : c1.message}`);
expect("launch refused, live check failed", false, c1.ok);

out("\n## 6. DNS right, but a stale page is served\n");
dnsAnswer = ["127.0.0.1"];
publish(true);
expect("stale page fails", false,
  (await fileCheck("live check 2", "127.0.0.1")).passed);

out("\n## 7. Live: HTTPS answers, DNS points, pages as built\n");
publish();
expect("live check passes", true,
  (await fileCheck("live check 3", "127.0.0.1")).passed);
const c2 = await marketingCloseStep(env, k, agent, "approved");
out(`close the launch: ${c2.ok ? "closed" : c2.message}`);
expect("launch closes when live", true, c2.ok);
const jc2 = await marketingLogEvent(env, { client: C, job, by: agent,
  kind: "closed", what: "closed" });
out(`close the job: ${jc2.ok ? "closed" : jc2.message}`);
expect("job closes when live", true, jc2.ok);

out("\n## 8. A host we have no adapter for: DNS records, checked\n");
const fb = connectPath({ host: "other", registrar: "Some registrar",
  dnsHolder: "unknown" });
out(`fallback=${fb.fallback}; asks: ${fb.asks.map((a) => a.via)}`);
dnsAnswer = ["198.51.100.20"];
const bad = await recordProblems(resolver, [{ name: DOMAIN, type: "A",
  content: "198.51.100.7" }]);
out(`records not yet resolving: ${bad.join("; ")}`);
expect("an unresolved record is named", 1, bad.length);
dnsAnswer = ["198.51.100.7"];
const good = await recordProblems(resolver, [{ name: DOMAIN, type: "A",
  content: "198.51.100.7" }]);
expect("a resolved record passes", 0, good.length);

const hist = await store.list(C, "job-history");
out("\n## History\n");
out(hist.ok ? hist.records.map((r) =>
  `${r.record.seq} ${r.record.kind}: ${r.record.what}`).join("\n") : "");
const tree = await marketingJobFolder(store, C, job);
out("\n## Launch files in the job folder\n");
out(tree.ok ? tree.files.filter((f) => f.path.includes("/launch/"))
  .map((f) => f.path).join("\n") : "");
writeFileSync(join(arg, "tree.json"), JSON.stringify(
  tree.ok ? tree.files.map((f) => f.path) : [], null, 2));

out("\n## Checks\n");
let bads = 0;
for (const [what, want, got] of checks) {
  const same = JSON.stringify(want) === JSON.stringify(got);
  if (!same) bads++;
  out(`${same ? "PASS" : "FAIL"} ${what}`);
}
out(`\n${checks.length - bads} of ${checks.length} checks passed; `
  + "paid calls: 0; cost USD 0");
server.close();
await opened.host.close();
process.exit(bads ? 1 : 0);
