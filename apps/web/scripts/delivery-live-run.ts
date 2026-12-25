// The live run of the delivery end (LEDGER 4kg, 4lo): one made-up
// client, end to end, in a local store, through the same functions the
// web app's server actions call. No payment is taken and nothing is
// deployed: the order is marked paid as the operator does, and a real
// public UAE address stands in for the deployed site (read only).
// A static file of the address (robots.txt) stands for the built page.
// Usage: tsx scripts/delivery-live-run.ts <stand-in-domain>
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import {
  marketingCloseStep, marketingAdjustmentMade,
  marketingAdjustmentReviewed, marketingLaunchProblems,
  marketingStartJobStep,
} from "@payroll/marketing/marketing";
import {
  fetchHttp, systemResolver, withTimeout,
} from "@payroll/marketing-site-deploy";
import { loadFixture } from
  "../../../packages/contract/tests/marketing-fixture";
import { jobAct, jobOf } from "../src/server/data/mine-job";
import { autoLiveCheck } from "../src/server/job-delivery";
import { payByEvent } from "../tests/pay-by-event";
import { CLIENT, jobWorld } from "../tests/job-world";

const domain = process.argv[2] ?? "www.visitdubai.com";
const log = (step: string, v: unknown) =>
  console.log(`\n## ${step}\n${JSON.stringify(v, null, 2)}`);
const form = (o: Record<string, string>) => {
  const f = new FormData();
  for (const [k, v] of Object.entries(o)) f.set(k, v);
  return f;
};

async function main() {
  const w = await jobWorld();
  const env = { store: w.kit.ports.store, now: () =>
    new Date().toISOString() };
  const view = async () => {
    const r = await jobOf(w.owner, CLIENT, w.job);
    if (!r.ok) throw new Error(r.message);
    return r.value;
  };
  const gate = (v: Awaited<ReturnType<typeof view>>) =>
    ({ order: v.order, paid: v.paid, build: v.gate });
  log("1 order unpaid: the build is refused", gate(await view()));
  await w.w.book.saveOrder({ ...(await w.w.book.order(CLIENT, w.orderId))!,
    id: `${CLIENT}-study`, tier: "study", state: "paid" });
  log("2 another order paid: still refused", gate(await view()));
  await payByEvent(w.w, CLIENT, w.orderId);
  log("3 its own order paid: the build may start", gate(await view()));
  const b = loadFixture("website-build");
  const built = await w.kit.ports.store.create(CLIENT, "document", {
    client: CLIENT, jobNumber: w.job, envelope: { ...(b["envelope"] as
      object), client: CLIENT, version: 30 }, body: b["body"] } as never);
  log("4 the build is filed (a fixture stands in for the developer)",
    { ok: built.ok });
  log("5 hosting none yet: steps shown", {
    saved: await jobAct(w.owner, CLIENT, w.job, "saveHosting",
      form({ host: "none-yet" })), steps: (await view()).steps });
  log("6 hosting Cloudflare recorded", {
    saved: await jobAct(w.owner, CLIENT, w.job, "saveHosting",
      form({ host: "cloudflare", registrar: "Cloudflare", domain })),
    hosting: (await view()).hosting });
  log("7 one adjustment asked", await jobAct(w.owner, CLIENT, w.job,
    "askChange", form({ request: "Make the phone number larger" })));
  await marketingAdjustmentMade(env, { client: CLIENT, job: w.job,
  round: 1 }, { kind: "agent", id: "web-developer" }, "Larger phone number");
await marketingAdjustmentReviewed(env, { client: CLIENT, job: w.job,
  round: 1 }, { kind: "agent", id: "quality-reviewer" },
  "approved", "Larger phone number");
  log("8 adjustment done", (await view()).rounds);
  log("9 final approval", {
    member: await jobAct(w.member, CLIENT, w.job, "approveFinal", form({})),
    owner: await jobAct(w.owner, CLIENT, w.job, "approveFinal", form({})) });
  log("10 launch before the live check", await marketingLaunchProblems(
    env.store, CLIENT, w.job));
  const folder = path.join(process.cwd(), ".live-run-builds");
  mkdirSync(path.join(folder, "site"), { recursive: true });
  process.env["MARKETING_BUILDS_DIR"] = folder;
  const http = withTimeout(fetchHttp, 20_000);
  const page = await http({ method: "GET",
    url: `https://${domain}/robots.txt`, headers: {} });
  writeFileSync(path.join(folder, "site", "robots.txt"), page.body);
  const ips = await systemResolver.a(domain);
  log("11 stand-in site read (GET only)", { domain, status: page.status,
    bytes: page.body.length, a: ips });
  const live = await autoLiveCheck(w.kit, CLIENT, w.job);
  log("12 live check run and filed", live);
  const k = { client: CLIENT, job: w.job, artifact: "website-launch",
    kind: "sign-off" as const, role: "operations-manager", round: 1 };
  const agent = { kind: "agent", id: "operations-manager" } as const;
  await marketingStartJobStep(env, k, agent, "sonnet", 1);
  log("13 launch problems after the live check",
    await marketingLaunchProblems(env.store, CLIENT, w.job));
  log("14 launch close", await marketingCloseStep(env, k, agent,
    "approved"));
  await w.kit.close();
}
main().catch((e) => { console.error(e); process.exitCode = 1; });
