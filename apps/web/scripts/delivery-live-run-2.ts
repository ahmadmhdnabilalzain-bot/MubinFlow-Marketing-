// Rounds 2 and 3 of the live run (LEDGER 4kg, 4lm step 1, 4mb, 4lo): the pick
// opens the job; the hosting step shows the provider's route and the
// guide needed; the deploy step writes the build folder; the client
// says "done" and is told what is wrong; the live check reads the
// folder the deploy wrote. 0 USD. The host is a scripted stand-in and
// a public UAE file stands for the deployed site (GET only).
// Usage: NODE_USE_ENV_PROXY=1 tsx scripts/delivery-live-run-2.ts
//   [discovery-domain] [stand-in-domain]
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import {
  fetchHttp, goLive, hashOf, PRE_LAUNCH, systemResolver, withTimeout,
} from "@payroll/marketing-site-deploy";
import { marketingLaunchProblems } from "@payroll/marketing/marketing";
import { jobAct, jobLiveCheck, jobOf } from "../src/server/data/mine-job";
import { buildName } from "../src/server/job-delivery";
import { payByEvent } from "../tests/pay-by-event";
import { CLIENT, jobWorld } from "../tests/job-world";
import {
  file, hostRef, on, opts, reply, scripted,
} from "../../../packages/site-deploy/tests/kit";

// the domain read for discovery (Cloudflare-hosted, read only), and the
// public file that stands for the deployed site (GET only)
const domain = process.argv[2] ?? "whatson.ae";
const standIn = process.argv[3] ?? "www.visitdubai.com";
const log = (step: string, v: unknown) =>
  console.log(`\n## ${step}\n${JSON.stringify(v, null, 2)}`);
const form = (o: Record<string, string>) => {
  const f = new FormData();
  for (const [k, v] of Object.entries(o)) f.set(k, v);
  return f;
};

async function main() {
  const builds = mkdtempSync(path.join(tmpdir(), "builds-"));
  process.env["MARKETING_BUILDS_DIR"] = builds;
  const ips = await systemResolver.a(standIn);
  process.env["MARKETING_SITE_HOST_IP"] = ips[0] ?? "";
  process.env["MARKETING_SITE_HOST_CNAME"] = "site.host.invalid";
  process.env["MARKETING_OPERATIONS_EMAIL"] = "ops@agency.invalid";
  process.env["APP_ORIGIN"] = "https://app.mubinflow.ae";
  const w = await jobWorld();
  log("1 the pick opened the job, named by the order", {
    job: w.job, order: w.orderId });
  await payByEvent(w.w, CLIENT, w.orderId);
  const hosted = await jobAct(w.owner, CLIENT, w.job, "saveHosting",
    form({ host: "cloudflare", registrar: "Cloudflare", domain }));
  const v = await jobOf(w.owner, CLIENT, w.job);
  log("2 hosting named: the provider read, route and guide shown", {
    hosted, next: v.ok ? v.value.next : v });
  const ar = await jobOf(w.owner, CLIENT, w.job, undefined, "ar");
  const an = ar.ok ? ar.value.next : null;
  log("2b the same guide in Arabic (first two steps)", an?.kind
    === "connect" && an.guide.ready ? an.guide.steps.slice(0, 2) : an);
  log("3 the client says done before anything is connected (en, ar)", [
    await jobAct(w.owner, CLIENT, w.job, "checkConnected", form({})),
    await jobAct(w.owner, CLIENT, w.job, "checkConnected",
      form({ lang: "ar" }))]);
  // the deploy step: a scripted host, the page is the stand-in's file
  const page = await withTimeout(fetchHttp, 20_000)({ method: "GET",
    url: `https://${standIn}/robots.txt`, headers: {} });
  const files = [{ path: "robots.txt", bytes: page.body }];
  const pre = Object.fromEntries(PRE_LAUNCH.map((c) =>
    [c, { pass: true, evidence: `${c} report` }]));
  const host = scripted(on("POST", "/v13/deployments", reply(200,
    { id: "dpl_new", url: "demo.vercel.example" })),
  on("POST", "/promote/", reply(200, {})),
  (r: { url: string }) => r.url.startsWith("https://demobakery.example")
    ? reply(200, "Demo Bakery") : undefined);
  const live = await goLive(opts(host.http), { host: hostRef("vercel"),
    files: files.map((f) => file(f.path, "")).map((f, i) => (
      { ...f, bytes: files[i]?.bytes ?? f.bytes })),
    backup: { files: [], notes: [], limits: [], liveRef: "dpl_old" },
    record: { takenAt: new Date(Date.now() - 600_000).toISOString(),
      hash: "h", fileCount: 0, limits: [], liveRef: "dpl_old",
      rehearsal: { state: "platform-rollback" } },
    release: { classId: "publish-page-or-site-change", by: "client-owner",
      at: "t", planHash: hashOf(files.map((f) => [f.path,
        f.bytes.length])) },
    preLaunch: pre, stagingProved: true, now: Date.now(),
    smoke: { base: "https://demobakery.example", pages: ["/"],
      marker: "Demo Bakery" },
    build: { root: builds, name: buildName(w.job) } });
  log("4 the deploy step ran and wrote the build folder",
    { ok: live.ok, folder: buildName(w.job) });
  log("5 the client says done: what is still wrong, or ready",
    await jobAct(w.owner, CLIENT, w.job, "checkConnected", form({})));
  const op = await jobLiveCheck(w.operator, CLIENT, w.job, form({
    domain: standIn, "points-at": ips[0] ?? "", version: "1" }));
  log("6 live check read the folder the deploy wrote", op);
  log("7 launch problems", await marketingLaunchProblems(
    w.kit.ports.store, CLIENT, w.job));
  await w.kit.close();
}
main().catch((e) => { console.error(e); process.exitCode = 1; });
