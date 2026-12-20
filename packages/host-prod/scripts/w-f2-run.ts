// LIVE RUN of the production runner (W-F2, LEDGER 4kg, 4qp, 4rg, 4rm,
// 4qu): two real hosts (buildHost) over one PostgreSQL (the in-process
// one, as PostgreSQL is not installed here), the real runner steps, the
// real scheduler and notification code, a simulated three days on the
// host's own clock, and the push double in place of a vendor's push
// service. Output: docs/verification/w-f2-run.txt.
//   npx tsx scripts/w-f2-run.ts
import { writeFileSync } from "node:fs";
import path from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { pgliteRunner } from "@payroll/marketing-host-pg";
import { doublePort, gulfHour, pgNotifyStore, subId, type WebSub }
  from "@payroll/marketing-notify";
import { storeOrderWatch } from "@payroll/marketing-site-deploy";
import { buildHost, parseConfig, runnerSteps, runnerTick }
  from "../src";

const OUT = path.resolve(import.meta.dirname,
  "../../../docs/verification/w-f2-run.txt");
const C = "demo-bakery", OP = "operator-own", H = 3_600_000;
const START = Date.UTC(2026, 11, 7, 9); // 13:00 in the Gulf
const log: string[] = [];
const say = (s: string) => { log.push(s); console.log(s); };
const stamp = (ms: number) => `${new Date(ms).toISOString().slice(0, 16)}Z`
  + ` (${String(gulfHour(new Date(ms))).padStart(2, "0")}h Gulf)`;

async function main() {
  const db = pgliteRunner(await PGlite.create() as never);
  let t = START;
  const now = () => t;
  const parsed = parseConfig({ notifier: { kind: "scripted" } });
  if (!parsed.ok) throw new Error(parsed.message);
  const open = async (migrate: boolean) => {
    const r = await buildHost(parsed.config, { db, env: {}, now,
      migrate });
    if (!r.ok) throw new Error(r.message);
    return r.host;
  };
  const a = await open(true), b = await open(false);
  const s = a.ports.store, at = new Date(START).toISOString();
  await s.create(OP, "client-number", { client: OP, n: 7, owner: C, at });
  await s.create(C, "client-file", { client: C, number: "C-0007",
    strict: true, createdAt: at });
  await s.create(C, "signup-account", { client: C, business: "Demo Bakery",
    email: "owner@demobakery.example", createdAt: at });
  await s.create(C, "signup-order", { id: "o1", client: C,
    period: { start: "2026-12-07", end: "2027-01-05", days: 30 },
    tier: "website", lines: [{ kind: "service", description: "Site",
      quantity: 1, unitFils: 100, netFils: 100 }], netFils: 100,
    vat: { rateBp: 500, amountFils: 5 }, grossFils: 105, creditFils: 0,
    state: "awaiting-payment", notices: [], createdAt: at });
  const port = doublePort();
  const sub: WebSub = { id: subId(C, "https://push.invalid/1"), client: C,
    user: "u", lang: "en", createdAt: at, kind: "web",
    endpoint: "https://push.invalid/1", keys: { p256dh: "p".repeat(20),
      auth: "a".repeat(20) } };
  await pgNotifyStore(db, a.time.iso).addSub(sub);
  const said = { waiting: true, owes: { en: "answer our questions",
    ar: "الإجابة عن أسئلتنا" }, waitingSince: at, lastClientActionAt: at };
  const wire = (h: typeof a) => ({ port, env: {}, orders:
    storeOrderWatch(h.ports.store, async () => said) });
  const A = runnerSteps(a, wire(a), "runner-A");
  const B = runnerSteps(b, wire(b), "runner-B");
  say(`two runners, one PostgreSQL; steps: ${A.map((x) => x.id).join(", ")}`);
  say(`start ${stamp(START)}; the order awaits payment and waits on the `
    + "client; push keys are not set, so the port is the double");
  const ran: Record<string, number> = {};
  for (let i = 0; i < 3 * 24 * 2 + 4; i++) {
    if (i === 29) { // 03:30 Gulf on night one
      for (const [id, reason] of [["held-delivery", "delivery"],
        ["live-now", "site-live"]]) {
        await s.create(C, "client-message", { id, client: C,
          direction: "out", state: "queued", reason, at: a.time.iso(),
          text: { en: "Your site.", ar: "موقعك." } });
        say(`${stamp(t)}: queued "${reason}" in the quiet hours`);
      }
    }
    const [x, y] = await Promise.all([runnerTick(a, A, "runner-A"),
      runnerTick(b, B, "runner-B")]);
    for (const r of [...x, ...y]) if (r.ran) {
      ran[r.step] = (ran[r.step] ?? 0) + 1;
      if (r.error) say(`${stamp(t)}: ${r.step} failed: ${r.error}`);
    }
    t += H / 2;
  }
  const rows = (await db.query("select key, updated_at from host_kv "
    + "where area = 'outbox' order by updated_at")).rows;
  for (const r of rows) say(`outbox ${String(r.key).padEnd(24)} handed on `
    + stamp(Date.parse(String(r.updated_at))));
  for (const p of port.sent) say(`push   ${p.payload.tag.padEnd(24)} "${
    p.payload.title}" (${p.payload.kind})`);
  const slots = (await db.query("select key from host_kv where area = "
    + "'runner'")).rows.length;
  say(`steps run (each slot taken by one runner): ${JSON.stringify(ran)}; `
    + `slot rows ${slots}`);
  const ids = rows.map((r) => String(r.key));
  say(`no double runs: ${new Set(ids).size === ids.length} (outbox ids), `
    + `${new Set(port.sent.map((p) => p.payload.tag)).size === port.sent
      .length} (pushes)`);
  const quiet = rows.filter((r) => { const g = gulfHour(new Date(
    String(r.updated_at))); return g >= 22 || g < 8; });
  say(`handed on during quiet hours: ${quiet.map((r) => r.key).join(", ")
    || "none"} (only site-live may be)`);
  writeFileSync(OUT, `W-F2 live run, ${new Date().toISOString()}\n`
    + log.join("\n") + "\n");
  await a.close(); await b.close();
}
main().catch((e) => { console.error(e); process.exit(1); });
