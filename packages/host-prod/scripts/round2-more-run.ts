// A second live run over the real host on an in-process PostgreSQL,
// with a stand-in for Stripe: an order covered by the study credit, a
// website order that cannot be opened yet, and a plan changed after the
// payment page was left, with Stripe and with the test provider.
// Run: npx tsx scripts/round2-more-run.ts
import { createHmac } from "node:crypto";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { pgliteRunner } from "@payroll/marketing-host-pg";
import { buildHost, parseConfig, signupOf } from "../src";
import { machinesOf, orderStarter } from "../src/order-machines";
import { paymentsStep } from "../src/runner-payments";
import { giveRecommendation, PERIOD } from "../../signup/tests/kit";

const say = (k: string, v: unknown) => console.log(`${k}: ${
  typeof v === "string" ? v : JSON.stringify(v)}`);
const must = <T extends { ok: boolean }>(r: T) => {
  if (!r.ok) throw new Error(JSON.stringify(r));
  return r as Extract<T, { ok: true }>;
};
const NOW = Date.UTC(2026, 11, 7, 9);
const URLS = { success: "https://x.test/ok", cancel: "https://x.test/no" };
const pages = new Map<string, { status: string }>();
let n = 0;

async function stripe(r: { method: string; url: string }) {
  const id = /sessions\/([^/?]+)/.exec(r.url)?.[1];
  if (r.method === "POST" && r.url.endsWith("/expire")) {
    pages.get(id!)!.status = "expired";
    return { status: 200, body: "{}" };
  }
  if (r.method === "POST") {
    const made = `cs_${++n}`;
    pages.set(made, { status: "open" });
    return { status: 200, body: JSON.stringify({ id: made,
      url: `https://stand-in.test/${made}` }) };
  }
  return { status: 200, body: JSON.stringify({ data: [],
    has_more: false }) };
}

async function hostWith(stripeOn: boolean) {
  const parsed = parseConfig(stripeOn ? { secrets: {
    "stripe-key": "STRIPE_KEY", "stripe-hook": "HOOK" }, vendors: {
    stripe: { on: true, keySecret: "stripe-key",
      webhookSecret: "stripe-hook" } } } : {});
  if (!parsed.ok) throw new Error(parsed.message);
  const db = pgliteRunner(await PGlite.create() as never);
  return must(await buildHost(parsed.config, { db, now: () => NOW,
    http: { stripe } as never, env: {
      MARKETING_SECRETS_KEY: "ab".repeat(32), STRIPE_KEY: "sk_test_s",
      HOOK: "whsec_s" } })).host;
}
type H = Awaited<ReturnType<typeof hostWith>>;
type S = Awaited<ReturnType<typeof signupOf>>;

async function client(h: H, s: S, email: string) {
  const a = must(await s.flow.start(email));
  must(await s.flow.confirm(a.proof, s.proof.sent.at(-1)!.code));
  const c = must(await s.flow.complete({ mobile: "0500000001", email,
    proof: a.proof, business: "Demo Cafe", terms: s.texts.terms.version,
    privacy: s.texts.privacy.version }));
  await giveRecommendation({ host: h } as never, c.client);
  return c.client;
}

const units = async (h: H) => (await h.db.query("select unique_key, "
  + "not_before_ms from queue_units where kind = "
  + "'website-order-start' order by seq")).rows.map((r) =>
  `${String(r.unique_key).replace(/order:.*?(:try:\d+)?$/, "order$1")} `
  + `+${(Number(r.not_before_ms) - NOW) / 60_000}m`);

async function byCreditAndOpen() {
  const h = await hostWith(true);
  const s = await signupOf(h);
  const c = await client(h, s, "one@demo.example");
  await s.book.saveOrder({ id: `${c}-study`, client: c, tier: "study",
    period: { start: "2026-12-07", end: "2026-12-07", days: 1 },
    lines: [{ kind: "service", description: "Study", quantity: 1,
      unitFils: 9e6, netFils: 9e6 }], netFils: 9e6, grossFils: 9e6,
    creditFils: 0, state: "paid", notices: [],
    paidAt: "2026-12-07T09:00:00.000Z",
    createdAt: "2026-12-07T09:00:00.000Z" });
  const o = must(await s.flow.choose(c, "standard", PERIOD, "website"));
  say("1 covered by credit", { state: o.order.state,
    creditFils: o.order.creditFils });
  await paymentsStep(h).run();
  say("1b starts queued after a runner pass", await units(h));
  const dir = mkdtempSync(path.join(tmpdir(), "r2-"));
  const start = orderStarter(h, await machinesOf(h, { env: {
    MARKETING_ORDERS_DIR: dir }, order: { files: () => ({}),
    tools: {} as never, flow: { main: async () => {} } } }, "w"));
  for (let i = 0; i < 5; i++) await start(c, o.order.id);
  say("2 no signed intake yet, 5 tries", await units(h));
  const told = await h.db.query("select key from host_kv where area = "
    + "'runner-held' and key like 'open:%'");
  say("2b our team told", told.rows.length);
  await h.close();
}

async function cancelled(stripeOn: boolean, label: string) {
  const h = await hostWith(stripeOn);
  const s = await signupOf(h);
  const c = await client(h, s, "two@demo.example");
  const o = must(await s.flow.choose(c, "standard", PERIOD)).order;
  must(await s.flow.pay(c, o.id, URLS));
  const old = (await s.book.order(c, o.id))!;
  const next = await s.flow.choose(c, "ambitious", PERIOD);
  say(`3 ${label}: plan changed at once`, next.ok);
  if (stripeOn) say("3b old page at Stripe", pages.get(old.session!)!.status);
  else say("3b old page still open", s.pending.has(old.session!));
  const event = { id: "evt-late", kind: "paid" as const,
    session: old.session!, client: c, period: o.id,
    amount: old.grossFils - old.creditFils, currency: "AED" };
  let r;
  if (stripeOn) {
    const body = JSON.stringify({ id: "evt-late",
      type: "checkout.session.completed", data: { object: {
        id: old.session, payment_status: "paid", currency: "aed",
        amount_total: event.amount,
        metadata: { client: c, order: o.id } } } });
    const at = NOW / 1000;
    r = await s.callback(body, `t=${at},v1=${createHmac("sha256",
      "whsec_s").update(`${at}.${body}`).digest("hex")}`);
  } else {
    const made = s.callPending(event);
    r = await s.callback(made.body, made.signature);
  }
  say("3c money arrives on the old page", r);
  await paymentsStep(h).run();
  const after = (await s.book.order(c, o.id))!;
  say("3d order", { state: after.state, tier: after.tier,
    recorded: after.differs?.map((d) => d.paidFils) });
  say("3e starts queued, team told", [(await units(h)).length,
    (await h.db.query("select key from host_kv where area = "
      + "'runner-held' and key like 'money:%'")).rows.length]);
  await h.close();
}

async function main() {
  await byCreditAndOpen();
  await cancelled(true, "Stripe");
  await cancelled(false, "test provider");
}
main().then(() => process.exit(0),
  (e) => { console.error(e); process.exit(1); });
