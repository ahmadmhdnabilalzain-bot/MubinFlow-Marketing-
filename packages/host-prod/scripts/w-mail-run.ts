// LIVE RUN of the mail sender (W-MAIL, LEDGER 4kg): two real hosts over
// one PostgreSQL (the in-process one), the real runner steps and
// scheduler, 52 hours on the host's own clock, and the recorder
// transport in place of a provider: no mail is sent to anyone, USD 0.
// The outbox is filled by the real channel: a preview (21:00 Gulf), a
// site-live note (23:00) and the scheduler's own reminder (day 2). The
// provider is switched on at 22:30 and its first send is refused.
// Output: docs/verification/w-mail-run.txt.   npx tsx scripts/w-mail-run.ts
import { writeFileSync } from "node:fs";
import path from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { pgliteRunner } from "@payroll/marketing-host-pg";
import { doublePort, gulfHour } from "@payroll/marketing-notify";
import { storeOrderWatch } from "@payroll/marketing-site-deploy";
import { buildHost, outboxChannel, parseConfig, recorderTransport,
  runnerSteps, runnerTick, wiringOf, hashOf } from "../src";

const OUT = path.resolve(import.meta.dirname,
  "../../../docs/verification/w-mail-run.txt");
const C = "demo-bakery", OP = "operator-own", H = 3_600_000;
const START = Date.UTC(2026, 11, 7, 9); // 13:00 in the Gulf
const TO = "owner@demobakery.example";
const log: string[] = [];
const say = (s: string) => { log.push(s); console.log(s); };
const stamp = (ms: number) => `${new Date(ms).toISOString().slice(5, 16)}Z`
  + ` (${String(gulfHour(new Date(ms))).padStart(2, "0")}h Gulf)`;
const at = (day: number, hourUtc: number, min = 0) =>
  Date.UTC(2026, 11, 7 + day, hourUtc, min);

async function main() {
  const db = pgliteRunner(await PGlite.create() as never);
  let t = START;
  const now = () => t;
  const parsed = parseConfig({ notifier: { kind: "scripted" } });
  if (!parsed.ok) throw new Error(parsed.message);
  const open = async (migrate: boolean) => {
    const r = await buildHost(parsed.config, { db, env: {}, now, migrate });
    if (!r.ok) throw new Error(r.message);
    return r.host;
  };
  const a = await open(true), b = await open(false);
  const s = a.ports.store, stamp0 = new Date(START).toISOString();
  await s.create(OP, "client-number", { client: OP, n: 7, owner: C,
    at: stamp0 });
  await s.create(C, "client-file", { client: C, number: "C-0007",
    strict: true, createdAt: stamp0 });
  await s.create(C, "signup-account", { client: C, business: "Demo Bakery",
    email: TO, createdAt: stamp0 });
  await s.create(C, "signup-order", { id: "o1", client: C,
    period: { start: "2026-12-07", end: "2027-01-05", days: 30 },
    tier: "website", lines: [{ kind: "service", description: "Site",
      quantity: 1, unitFils: 100, netFils: 100 }], netFils: 100,
    vat: { rateBp: 500, amountFils: 5 }, grossFils: 105, creditFils: 0,
    state: "awaiting-payment", notices: [], createdAt: stamp0 });
  const said = { waiting: true, owes: { en: "answer our questions",
    ar: "الإجابة عن أسئلتنا" }, waitingSince: stamp0,
  lastClientActionAt: stamp0 };
  const port = doublePort();
  // the env names no provider and no order folder: the host says so
  const base = await wiringOf(a, {});
  const wire = (h: typeof a) => ({ ...base, port, env: {}, orders:
    storeOrderWatch(h.ports.store, async () => said) });
  const WA = wire(a), WB = wire(b);
  const A = runnerSteps(a, WA, "runner-A"), B = runnerSteps(b, WB,
    "runner-B");
  say(`steps: ${A.map((x) => x.id).join(", ")}`);
  for (const p of a.report().parts.filter((x) => /^(mail|runner:)/
    .test(x.id))) say(`report  ${p.id.padEnd(14)} ${p.state.padEnd(14)} `
    + p.note);
  const rec = recorderTransport({ fail: 1 });
  const channel = outboxChannel(db, now);
  const queue = (id: string, reason: string, subject: string) => channel
    .send({ id, client: C, to: TO, subject, en: `${subject}.`, ar:
      "شكراً لكم.", reason } as never).then((r) => say(`${stamp(t)}: `
      + `queued ${id} (${reason}): ${r.ok ? "in the outbox"
        : (r as { message: string }).message}`));
  const mailLine = () => a.report().parts.find((p) => p.id === "mail")!;
  const seen = new Set<string>();
  for (let i = 0; i < 104; i++) {
    if (t === at(0, 17)) await queue("prev-1", "preview", "Your preview");
    if (t === at(0, 18, 30)) {
      const m = mailLine(); say(`${stamp(t)}: report  mail ${m.state}: `
        + m.note);
      for (const w of [WA, WB]) Object.assign(w, { mail: {
        transport: rec, why: "" } });
      say(`${stamp(t)}: a provider is switched on (the recorder; its first `
        + "send is refused)");
    }
    if (t === at(0, 19)) await queue("live-1", "site-live", "Your site is "
      + "live");
    const [x, y] = await Promise.all([runnerTick(a, A, "runner-A"),
      runnerTick(b, B, "runner-B")]);
    for (const r of [...x, ...y]) if (r.ran && r.error) say(`${stamp(t)}: `
      + `${r.step} failed: ${r.error}`);
    for (const m of rec.sent) if (!seen.has(m.id)) { seen.add(m.id);
      say(`${stamp(t)}: SENT ${m.id} to #${hashOf(m.to)} "${m.subject}"`); }
    t += H / 2;
  }
  const tries = (await db.query("select key, value from host_kv where "
    + "area = 'mail-try' order by key")).rows;
  for (const r of tries) { const v = JSON.parse(String(r.value));
    say(`record  ${String(r.key).padEnd(16)} ${v.at.slice(5, 16)}Z `
      + `${v.result.padEnd(6)} to #${v.toHash} ${v.providerId ?? v.error
        ?? ""}`); }
  const outbox = (await db.query("select key from host_kv where area = "
    + "'outbox'")).rows.map((r) => String(r.key));
  const ids = rec.sent.map((m) => m.id);
  say(`outbox rows: ${outbox.join(", ")}; recorder sends: ${ids.join(", ")}`
    + `; provider calls ${rec.calls} (1 refused)`);
  say(`each id sent once: ${new Set(ids).size === ids.length && outbox
    .every((o) => ids.includes(o))}`);
  const quiet = tries.map((r) => JSON.parse(String(r.value)) as {
    id: string; at: string; result: string }).filter((v) => v.result
    === "sent" && (gulfHour(new Date(v.at)) >= 22 || gulfHour(new Date(
    v.at)) < 8)).map((v) => v.id);
  say(`sent in the quiet hours: ${quiet.join(", ") || "none"} (only `
    + "site-live may be)");
  const m = mailLine();
  say(`report  mail ${m.state}: ${m.note}`);
  say(`no address in the records: ${!JSON.stringify(tries).includes("demob")
  }`);
  say("real e-mail sent: none (recorder only); cost: USD 0");
  writeFileSync(OUT, `W-MAIL live run, ${new Date().toISOString()}\n`
    + log.join("\n") + "\n");
  await a.close(); await b.close();
}
main().catch((e) => { console.error(e); process.exit(1); });
