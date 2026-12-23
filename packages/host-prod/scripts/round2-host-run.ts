// A live run over the real host on an in-process PostgreSQL, with a
// stand-in for Stripe: who may take money, a payment whose call-back
// never comes, a start that fails once, a sum from an older page, the
// study credit chosen twice at once, one folder lock among several
// processes, and a burst of ids. Nothing is sent and no money moves.
// Run: npx tsx scripts/round2-host-run.ts
import { spawn } from "node:child_process";
import { createHmac } from "node:crypto";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { takeFolder } from "../../host-file/src/folder";
import { pgIds, pgliteRunner } from "@payroll/marketing-host-pg";
import { webPushPort } from "@payroll/marketing-notify";
import { buildHost, parseConfig, runnerTick, signupOf } from "../src";
import { paymentsStep } from "../src/runner-payments";
import { giveRecommendation, PERIOD } from "../../signup/tests/kit";

const say = (k: string, v: unknown) => console.log(`${k}: ${
  typeof v === "string" ? v : JSON.stringify(v)}`);
const must = <T extends { ok: boolean }>(r: T) => {
  if (!r.ok) throw new Error(JSON.stringify(r));
  return r as Extract<T, { ok: true }>;
};

/** The host's clock; a pass of the runner moves it on. */
let clock = Date.UTC(2026, 11, 7, 9);
type Page = { id: string; client: string; order: string; fils: number;
  paid: boolean };
const pages: Page[] = [];
const session = (p: Page) => ({ id: p.id, payment_status: "paid",
  amount_total: p.fils, currency: "aed",
  metadata: { client: p.client, order: p.order } });

/** Stripe's create and list, answered here. */
async function stripe(r: { method: string; url: string; body?: string }) {
  if (r.method === "POST") {
    const f = new URLSearchParams(r.body);
    let fils = 0;
    for (let n = 0; f.has(`line_items[${n}][quantity]`); n++) {
      fils += Number(f.get(`line_items[${n}][quantity]`))
        * Number(f.get(`line_items[${n}][price_data][unit_amount]`));
    }
    const p = { id: `cs_${pages.length + 1}`, fils, paid: false,
      client: f.get("metadata[client]")!, order: f.get("metadata[order]")! };
    pages.push(p);
    return { status: 200, body: JSON.stringify({ id: p.id,
      url: `https://stand-in.test/${p.id}` }) };
  }
  return { status: 200, body: JSON.stringify({ has_more: false,
    data: pages.filter((p) => p.paid).map(session) }) };
}

async function hostWith(stripeOn: boolean) {
  const parsed = parseConfig(stripeOn ? { secrets: {
    "stripe-key": "STRIPE_KEY", "stripe-hook": "HOOK" }, vendors: {
    stripe: { on: true, keySecret: "stripe-key",
      webhookSecret: "stripe-hook" } } } : {});
  if (!parsed.ok) throw new Error(parsed.message);
  const db = pgliteRunner(await PGlite.create() as never);
  return must(await buildHost(parsed.config, { db, now: () => clock,
    http: { stripe } as never, env: {
    MARKETING_SECRETS_KEY: "ab".repeat(32), STRIPE_KEY: "sk_test_stand",
    HOOK: "whsec_stand" } })).host;
}

type S = Awaited<ReturnType<typeof signupOf>>;
type H = Awaited<ReturnType<typeof hostWith>>;

async function client(h: H, s: S, email: string) {
  const a = must(await s.flow.start(email));
  must(await s.flow.confirm(a.proof, s.proof.sent.at(-1)!.code));
  const c = must(await s.flow.complete({ mobile: "0500000001", email,
    proof: a.proof, business: "Demo Cafe", terms: s.texts.terms.version,
    privacy: s.texts.privacy.version }));
  await giveRecommendation({ host: h } as never, c.client);
  return c.client;
}

const signed = (event: object) => {
  const body = JSON.stringify(event);
  const at = Math.floor(clock / 1000);
  return [body, `t=${at},v1=${createHmac("sha256", "whsec_stand")
    .update(`${at}.${body}`).digest("hex")}`] as const;
};
const completed = (id: string, p: Page) => signed({ id,
  type: "checkout.session.completed", data: { object: session(p) } });

async function closed() {
  const h = await hostWith(false);
  const s = await signupOf(h, { paymentsOn: () => true });
  const c = await client(h, s, "one@demo.example");
  const o = must(await s.flow.choose(c, "standard", PERIOD));
  const r = await s.flow.pay(c, o.order.id, { success: "/ok",
    cancel: "/no" });
  say("1 production, no Stripe, provider", s.provider);
  say("1b asked to pay", r.ok ? "PAGE MADE" : r.code);
  const own = s.callPending({ id: "e0", kind: "paid", session: "s",
    client: c, period: o.order.id, amount: 1, currency: "AED" });
  say("1c a test-provider call-back", await s.callback(own.body,
    own.signature));
  await h.close();
}

async function money() {
  const h = await hostWith(true);
  const s = await signupOf(h);
  const urls = { success: "https://x.test/ok",
    cancel: "https://x.test/no" };
  const c = await client(h, s, "two@demo.example");
  const pick = async (start: string, service?: string) => must(await
    s.flow.choose(c, "standard", { start, days: 45 }, service)).order;
  const starts = async () => (await h.db.query("select unique_key from "
    + "queue_units where kind = 'website-order-start'")).rows.length;
  const told = async () => (await h.db.query("select key from host_kv "
    + "where area = 'runner-held' and key like 'money:%'")).rows.length;
  const step = paymentsStep(h);
  const tick = async () => {
    clock += step.everyMs;
    return (await runnerTick(h, [step], "runner"))[0];
  };
  const state = async (id: string) => (await s.book.order(c, id))!.state;

  // a call-back that never comes
  const a = await pick("2026-12-20");
  must(await s.flow.pay(c, a.id, urls));
  pages.at(-1)!.paid = true;
  say("2 paid at Stripe, no call-back; order", await state(a.id));
  const t = await tick();
  say("2b after the runner's pass", { order: await state(a.id),
    error: t?.error ?? "none", invoices: (await s.book.invoices(c)).length });
  say("2c the late call-back", await s.callback(...completed("evt_1",
    pages.at(-1)!)));
  return { h, s, c, urls, pick, starts, told, state, tick };
}

async function later(m: Awaited<ReturnType<typeof money>>) {
  const { h, s, c, urls, pick, starts, told, state, tick } = m;
  // the start of the work fails once
  const b = await pick("2027-03-01", "website");
  const made = await s.book.order(c, b.id);
  const page: Page = { id: "cs_old", client: c, order: b.id, paid: true,
    fils: made!.grossFils - made!.creditFils };
  await s.book.saveOrder({ ...made!, session: page.id });
  const enqueue = h.queue.enqueue.bind(h.queue);
  h.queue.enqueue = async () => { throw new Error("queue is down"); };
  say("3 call-back while the queue is down", await s.callback(
    ...completed("evt_2", page)).then(() => "answered",
    (e) => (e as Error).message));
  say("3b order, starts queued", [await state(b.id), await starts()]);
  h.queue.enqueue = enqueue;
  await s.callback(...completed("evt_2", page));
  await s.callback(...completed("evt_2", page));
  await tick();
  say("3c after two retries and a pass, starts queued", await starts());

  // a sum from a page made before the price changed
  const d = await pick("2027-06-01");
  must(await s.flow.pay(c, d.id, urls));
  const old: Page = { id: "cs_before", client: c, order: d.id, paid: true,
    fils: d.grossFils - d.creditFils - 500 };
  say("4 older page, another sum", await s.callback(
    ...completed("evt_3", old)));
  await tick();
  await tick();
  const o = (await s.book.order(c, d.id))!;
  say("4b order", { state: o.state, grossFils: o.grossFils,
    differs: o.differs });
  say("4c our team told (once)", await told());
}

async function credit() {
  const h = await hostWith(true);
  const s = await signupOf(h);
  const c = await client(h, s, "three@demo.example");
  await s.book.saveOrder({ id: `${c}-study`, client: c, tier: "study",
    period: { start: "2026-12-07", end: "2026-12-07", days: 1 },
    lines: [{ kind: "service", description: "Study", quantity: 1,
      unitFils: 25_000, netFils: 25_000 }], netFils: 25_000,
    grossFils: 25_000, creditFils: 0, state: "paid", notices: [],
    paidAt: "2026-12-07T09:00:00.000Z",
    createdAt: "2026-12-07T09:00:00.000Z" });
  const two = await Promise.all(["2027-03-01", "2027-06-01"].map((start) =>
    s.flow.choose(c, "standard", { start, days: 45 })));
  say("5 two orders at once, credit fils", two.map((r) =>
    r.ok ? r.order.creditFils : r.code));
  await h.close();
}

async function locks() {
  const results: number[] = [];
  for (let round = 0; round < 5; round++) {
    const dir = mkdtempSync(path.join(tmpdir(), "lk-"));
    writeFileSync(path.join(dir, "LOCK"), "999999999");
    const go = String(Date.now() + 2500);
    const got = await Promise.all(Array.from({ length: 6 }, () =>
      new Promise<string>((done) => {
        const k = spawn(process.execPath, ["--import", "tsx",
          process.argv[1]!, "--take", dir, go]);
        let out = "";
        k.stdout.on("data", (x) => { out += String(x); });
        k.on("close", () => done(out.trim()));
      })));
    results.push(got.filter((x) => x === "took").length);
  }
  say("6 takers of a left lock, 6 processes, 5 rounds", results);
}

async function rest() {
  const db = pgliteRunner(await PGlite.create() as never);
  await db.exec("create table id_counter (name text primary key, next "
    + "bigint not null); insert into id_counter values ('main', 1)");
  const ids = await pgIds(db);
  const got = Array.from({ length: 20_000 }, () => ids());
  say("7 ids in one burst, distinct", new Set(got).size);
  const port = webPushPort({ subject: "https://example.test",
    publicKey: "x", privateKey: "y" });
  say("9 push to this machine", await port.send({ id: "s", client: "a",
    user: "u", lang: "en", createdAt: "", kind: "web",
    endpoint: "https://127.0.0.1:9/p", keys: { p256dh: "p", auth: "a" } },
  { title: "t", body: "b", url: "/", tag: "t", kind: "site-live",
    lang: "en" }));
}

/** One of several processes racing for the folder: held a while. */
async function take(dir: string, at: number) {
  await new Promise((r) => setTimeout(r, Math.max(0, at - Date.now())));
  const r = await takeFolder(dir, true);
  console.log(r.ok ? "took" : "refused");
  await new Promise((done) => setTimeout(done, 1500));
}

async function main() {
  if (process.argv[2] === "--take") {
    return take(process.argv[3]!, Number(process.argv[4]));
  }
  process.env["NODE_ENV"] = "production";
  await closed();
  const m = await money();
  await later(m);
  await m.h.close();
  await credit();
  await locks();
  await rest();
}
main().then(() => process.exit(0),
  (e) => { console.error(e); process.exit(1); });
