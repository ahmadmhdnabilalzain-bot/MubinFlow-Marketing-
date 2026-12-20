// LIVE RUN 2 of the production runner (W-F2 addendum): the three
// hand-offs of a website order, by the real runner steps over a real
// host on PostgreSQL (the in-process one): (1) a locked concept pick
// joins the order and the next step runs; (2) a verified payment moves
// the order within one tick (the hook the payment work calls); (3) a
// built site of an approved order with no host is delivered as a zip with
// its set-up guides, and the client is told. The flow's steps are
// recorded stand-ins (no paid call is made).
//   npx tsx scripts/w-f2-orders-run.ts
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { pgliteRunner } from "@payroll/marketing-host-pg";
import { doublePort, pgNotifyStore, subId, type WebSub }
  from "@payroll/marketing-notify";
import { marketingOpenJob, marketingStartJobStep }
  from "@payroll/marketing/marketing";
import { writeBuild } from "@payroll/marketing-site-deploy";
import { ready } from "../../marketing/tests/marketing/zip-kit";
import {
  buildHost, filesIn, loadTools, parseConfig, recordVerifiedPayment,
  runnerSteps, runnerTick,
} from "../src";
import { hostRights } from "../../../apps/web/src/server/asset-rights";
import { deliverSiteZip } from "../../../apps/web/src/server/zip-deliver";

const OUT = path.resolve(import.meta.dirname,
  "../../../docs/verification/w-f2-run-2.txt");
const C = "rimal-cafe", OP = "operator-own";
let JOB = "";
const log: string[] = [];
const say = (s: string) => { log.push(s); console.log(s); };

async function main() {
  const tools = await loadTools();
  if (!tools) throw new Error("tools/lib is not here");
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "w-f2-"));
  process.env["MARKETING_ZIPS_DIR"] = path.join(dir, "zips");
  const db = pgliteRunner(await PGlite.create() as never);
  let t = Date.UTC(2026, 11, 7, 9);
  const parsed = parseConfig({ notifier: { kind: "scripted" } });
  if (!parsed.ok) throw new Error(parsed.message);
  const r = await buildHost(parsed.config, { db, env: {}, now: () => t });
  if (!r.ok) throw new Error(r.message);
  const h = r.host, s = h.ports.store, at = () => h.time.iso();
  await s.create(OP, "client-number", { client: OP, n: 7, owner: C,
    at: at() });
  await s.create(C, "client-file", { client: C, number: "C-0007",
    strict: true, createdAt: at() });
  await s.create(C, "signup-account", { client: C, business: "Demo Bakery",
    email: "owner@demobakery.example", createdAt: at() });
  await s.create(C, "signup-order", { id: "o1", client: C,
    period: { start: "2026-12-07", end: "2027-01-05", days: 30 },
    tier: "website", lines: [{ kind: "service", description: "Site",
      quantity: 1, unitFils: 100, netFils: 100 }], netFils: 100,
    vat: { rateBp: 500, amountFils: 5 }, grossFils: 105, creditFils: 0,
    state: "awaiting-payment", notices: [], createdAt: at() });
  // the website job, built and approved, as the zip delivery needs it
  const env = { store: s, now: at };
  const agent = { kind: "agent", id: "operations-manager" } as const;
  const j = await marketingOpenJob(env, { client: C, kind: "website",
    title: "Site", by: agent });
  JOB = j.ok ? j.job.number : "";
  await marketingStartJobStep(env, { client: C, job: JOB,
    artifact: "website-launch", kind: "sign-off" as const,
    role: "operations-manager", round: 1 }, agent, "sonnet", 1);
  await s.create(C, "job-hosting", { client: C, jobNumber: JOB,
    host: "none-yet", registrar: "not yet chosen", dnsHolder: "unknown",
    at: at(), by: { kind: "client", id: "u-1" } });
  const port = doublePort();
  const sub: WebSub = { id: subId(C, "https://push.invalid/1"),
    client: C, user: "u", lang: "en", createdAt: at(), kind: "web",
    endpoint: "https://push.invalid/1", keys: { p256dh: "p".repeat(20),
      auth: "a".repeat(20) } };
  await pgNotifyStore(db, at).addSub(sub);

  // the order file, at the pick (pictures made, no pick on it yet)
  const file = path.join(dir, C, "order.json");
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const write = (o: object) => fs.writeFileSync(file,
    JSON.stringify(o, null, 2));
  const order = { client: C, job: "client", jobNumber: JOB,
    orderId: "o1", pictures: 5, shortlist: ["idea-1", "idea-2", "idea-3",
      "idea-4", "idea-5"], brand: { kind: "existing" }, orderVersion: 1,
    signed: ["website-concept", "website-concept-pictures"],
    spend: { cap: 5 }, records: [{ artifact: "council-record" },
      { artifact: "website-concept" }, { artifact: "concept-preview" },
      { artifact: "website-concept-pictures" }] };
  write(order);
  const calls: string[] = [];
  const flow = { main: async (a: string[]) => { calls.push(a[1] ?? a[0]!); } };
  const makers = new Proxy({}, { get: (_t, step: string) =>
    async () => { calls.push(`maker:${step}`); return { records: [] }; } });
  const sent: string[] = [];
  const builds = path.join(dir, "builds");
  const enc = (x: string) => new TextEncoder().encode(x);
  // one asset, recorded by `ready` (made through fal): the delivery
  // reads its licence line from that record (WU-6)
  writeBuild({ root: builds, name: JOB.toLowerCase() }, [
    { path: "/index.html", bytes: enc("<html>hello</html>") },
    { path: "/assets/logo.svg", bytes: enc("<svg/>") }] as never);
  const wiring = { port, env: {}, builds,
    order: { files: filesIn(dir), tools, flow, makers },
    deliver: async (i: Parameters<typeof deliverSiteZip>[1]) => {
      const d = await deliverSiteZip({ ports: { store: s } } as never,
        { ...i, rights: hostRights() });
      if (d.ok) sent.push(`zip ${i.name} (${i.files.length} file)`);
      else say(`delivery refused: ${d.message}`);
      return d;
    } };
  const steps = runnerSteps(h, wiring, "runner");
  const tick = async (why: string) => {
    t += 60_000;
    const rep = await runnerTick(h, steps, "runner");
    const o = JSON.parse(fs.readFileSync(file, "utf8"));
    say(`TICK ${why}: picks on order=${o.picks?.length ?? 0} `
      + `payments=${o.payments?.length ?? 0} flow/maker calls=`
      + `${JSON.stringify(calls)} errors=${rep.filter((x) => x.error)
        .map((x) => x.error).join("; ") || "none"}`);
  };

  say("== 1. the client's pick, locked, joins the order");
  const first = new Date(t).toISOString();
  const lock = new Date(t + 300_000).toISOString();
  const pk = await s.create(C, "concept-pick", { client: C, jobNumber: JOB,
    pick: "idea-2", order: ["idea-2", "idea-1", "idea-3", "idea-4",
      "idea-5"], comments: "I like it", by: { name: "Noor",
      role: "owner" }, firstAt: first, lockedAt: lock, changes: 0,
    at: first } as never);
  say(`pick filed: ${pk.ok ? "ok" : pk.message}; it locks at ${lock}`);
  await tick("inside the five minutes");
  t += 300_000;
  await tick("after the lock");

  say("== 2. a verified payment moves the order within one tick");
  write({ ...JSON.parse(fs.readFileSync(file, "utf8")),
    signed: ["website-concept", "website-concept-pictures",
      "website-visuals", "website-design", "website-motion"],
    motion: { motion: "static" } });
  calls.length = 0;
  await tick("before payment (the order waits at payment)");
  const ok = await recordVerifiedPayment(db, { client: C, order: C,
    event: { id: "evt_demo_1", amountFils: 250_000 }, at: at() });
  say(`verified payment event recorded: ${ok}`);
  await tick("the tick after the event");

  say("== 3. a built site of an approved order is delivered as a zip");
  await ready({ env, store: s, job: JOB, now: at } as never);
  write({ ...JSON.parse(fs.readFileSync(file, "utf8")),
    signed: [...JSON.parse(fs.readFileSync(file, "utf8")).signed,
      "website-build"], approved: true });
  await tick("the order is approved, no host");
  const msgs = await s.list(C, "client-message");
  say(`delivery recorded: ${JSON.stringify(sent)}; client messages: `
    + `${msgs.ok ? msgs.records.map((m) => m.record.id + "/"
      + m.record.reason).join(", ") : "none"}`);
  await tick("again (nothing is delivered twice)");
  t += 10 * 60_000;
  await tick("ten minutes on: the scheduler hands the message on");
  const z = fs.existsSync(path.join(dir, "zips", C))
    ? fs.readdirSync(path.join(dir, "zips", C)) : [];
  say(`zips on disk: ${z.length}; delivery calls: ${sent.length}`);
  say(`pushes to the client's device: ${port.sent.map((p) =>
    p.payload.kind).join(", ") || "none"}`);
  fs.writeFileSync(OUT, `W-F2 live run 2, ${new Date().toISOString()}\n`
    + log.join("\n") + "\n");
  await h.close();
}
main().catch((e) => { console.error(e); process.exit(1); });
