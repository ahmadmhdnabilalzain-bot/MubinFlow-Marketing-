// Two real processes, one PostgreSQL: an order's step runs once, a
// killed holder's lease is passed over, and the client is told once.
//   DATABASE_URL=... tsx scripts/order-lease-proof.ts [out.txt]
// The read door and the orders are stand-ins: nothing leaves the
// machine. The lease is cut to 20 s so that the kill round is short.
import { spawn } from "node:child_process";
import fs from "node:fs";
import { connectPg } from "@payroll/marketing-host-pg";
import { testQuery } from "../../listening/src/index";
import { runJobs } from "@payroll/marketing-worker-service";
import { COLL, ORDERS } from "../../worker-service/src/ads-core";
import { buildHost, migrateAll, parseConfig } from "../src";
import { pgRecords } from "../src/kv";
import { jobsEnv } from "../src/runner-steps";

const AT = "2026-12-14T06:00:00.000Z";
const config = () => {
  const r = parseConfig({ secrets: {}, connectors: {}, vendors: {},
    notifier: { kind: "scripted" } });
  if (!r.ok) throw new Error(r.message);
  return r.config;
};
const open = async () => {
  const r = await buildHost(config(), { env: process.env,
    migrate: false });
  if (!r.ok) throw new Error(r.message);
  return r.host;
};
const sleep = (ms: number) => new Promise((f) => setTimeout(f, ms));

const hits = Array.from({ length: 100 }, (_, i) => ({ id: `h${i}`,
  relevant: i < 85, draw: i % 2 ? "newest" as const : "random" as const,
  lang: i % 3 ? "ar" : "en" }));
const base = { n: 0, queryVersion: "v1", from: "2026-12-01",
  to: "2026-12-07", source: "stand-in", mix: {} };
const search = (brand: string, own: boolean) => ({ brand, own,
  version: "v1", terms: { en: [brand], ar: [`${brand} عربي`] },
  test: testQuery(hits, base) });

/** One pass of the jobs, as the worker's and the runner's both do it. */
async function child(name: string, client: string, hang: number) {
  const h = await open();
  await h.db.query("select 1");
  const listen = {
    door: { read: async () => {
      await h.db.query("insert into proof_calls values ($1, $2)",
        [name, client]);
      await sleep(hang);
      return [];
    } },
    setup: async () => ({ source: "stand-in", sentiment: null,
      searches: [search("Fixture Bakery", true),
        search("Other Bakery", false)] }),
    label: async () => "neutral" as const };
  const adsOrders = { order: { orders: async () => ["o-1"],
    config: async () => ({ closed: false,
      periodStart: "2026-12-07" }) } };
  const env = jobsEnv(h, { env: {}, jobs: { adsOrders, adsListen:
    listen } as never }, name);
  env.settings = { ...env.settings, leaseSeconds: 20 };
  const ran = await runJobs(env, client, AT);
  console.log(JSON.stringify(ran.filter((r) => r.job.startsWith(
    "ads-listen"))));
  await h.close();
}

const start = (name: string, client: string, hang: number) => {
  const p = spawn(process.execPath, ["--import", "tsx",
    import.meta.filename, "child", name, client, String(hang)],
  { env: process.env, stdio: ["ignore", "pipe", "inherit"] });
  let out = "";
  p.stdout!.on("data", (d) => { out += String(d); });
  const done = new Promise<string>((f) => p.on("exit", (code, signal) =>
    f(`${name} ${signal ?? `exit ${code}`}: ${out.split("\n").filter(
      (l) => l.startsWith("[")).join("")}`)));
  return { p, done };
};

async function main(file?: string) {
  const db = await connectPg(process.env.DATABASE_URL!, { max: 2 });
  await migrateAll(db, { isolation: config().database.isolation });
  await db.close();
  const h = await open();
  await h.db.query("create table if not exists proof_calls "
    + "(who text, client text)");
  await h.db.query("truncate proof_calls");
  const records = pgRecords(h.db, h.time.iso);
  const run = `${process.pid}`;
  const [one, two] = [`both-${run}`, `killed-${run}`];
  for (const c of [one, two]) {
    await records.put(ORDERS, `${c}/o-1`, { closed: false });
    await records.put(COLL, `${c}/o-1`, { step: "running" });
  }
  const calls = async (c: string) => (await h.db.query("select who, "
    + "count(*) n from proof_calls where client = $1 group by who "
    + "order by who", [c])).rows.map((r) => `${r.who}=${r.n}`).join(" ");
  // the digest of the week; the ads order job's own notes are others
  const told = async (c: string) => (await records.list<{
    client: string; key: string }>("client-message")).filter((m) =>
    m.value.client === c && m.value.key.includes("/listen/")).length;
  const say: string[] = [];
  const check = (what: string, got: unknown, want: unknown) => {
    say.push(`${got === want ? "ok" : "FAIL"} ${what}: ${got}`);
    if (got !== want) process.exitCode = 1;
  };
  say.push("== round 1: both processes at once");
  const a = start("worker", one, 1500);
  await sleep(100);
  const b = start("runner", one, 1500);
  say.push(await a.done, await b.done, `reads: ${await calls(one)}`);
  const total = (await calls(one)).split(" ")
    .reduce((n, x) => n + Number(x.split("=")[1]), 0);
  check("reads for one digest (2 brands, 2 languages)", total, 4);
  check("digests told to the client", await told(one), 1);
  say.push("== round 2: the holder is killed mid-step");
  const c = start("worker", two, 120_000);
  while (!await calls(two)) await sleep(100);
  c.p.kill("SIGKILL");
  say.push(await c.done);
  say.push(await start("runner", two, 0).done);
  check("reads while the dead holder's lease still stands",
    await calls(two), "worker=1");
  await sleep(21_000);
  say.push(await start("runner", two, 0).done);
  check("reads after the lease lapsed", await calls(two),
    "runner=4 worker=1");
  check("digests told to the client", await told(two), 1);
  say.push(await start("worker", two, 0).done);
  check("digests told after one more pass", await told(two), 1);
  console.log(say.join("\n"));
  if (file) fs.writeFileSync(file, `${say.join("\n")}\n`);
  await h.close();
}

if (process.argv[2] === "child") {
  await child(process.argv[3]!, process.argv[4]!,
    Number(process.argv[5]));
} else await main(process.argv[2]);
