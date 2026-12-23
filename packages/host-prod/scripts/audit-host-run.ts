// A live run over the real production host on an in-process PostgreSQL:
// sign-up, an order, a signed payment call-back, the invoice, a second
// ask to pay, a forged call-back, the outbox in quiet hours, and the
// guards on addresses. Nothing is sent and no money moves.
// Run: npx tsx scripts/audit-host-run.ts
import { PGlite } from "@electric-sql/pglite";
import { pgliteRunner } from "@payroll/marketing-host-pg";
import { PushBody } from "../../client-api/src";
import {
  createFlow, scriptedPay, scriptedProof, storeBook, storeTiers,
  supplierOf,
} from "@payroll/marketing-signup";
import {
  buildHost, drainOutbox, outboxChannel, parseConfig,
  recorderTransport, signupOf,
} from "../src";
import { queueTeamAlert } from "../src/runner-outbox";
import { siteGet } from "../src/search-doors";
import { giveRecommendation, PERIOD } from "../../signup/tests/kit";

const say = (k: string, v: unknown) => console.log(`${k}: ${
  typeof v === "string" ? v : JSON.stringify(v)}`);
const must = <T extends { ok: boolean }>(r: T) => {
  if (!r.ok) throw new Error(JSON.stringify(r));
  return r as Extract<T, { ok: true }>;
};

async function main() {
  process.env["NODE_ENV"] = "production";
  let ms = Date.UTC(2026, 11, 7, 9);
  const parsed = parseConfig({});
  if (!parsed.ok) throw new Error(parsed.message);
  const db = pgliteRunner(await PGlite.create() as never);
  const { host: h } = must(await buildHost(parsed.config, { db,
    env: { MARKETING_SECRETS_KEY: "ab".repeat(32) }, now: () => ms }));
  const s = await signupOf(h, { paymentsOn: () => true });
  const sent = await signUp(h, s);
  say("2 client signed up, order chosen", sent);
  say("2b production with no Stripe: asked to pay", await s.flow.pay(
    sent.client, sent.order, { success: "/ok", cancel: "/no" }));
  const forged = scriptedPay("scripted-secret").call({ id: "evt-0",
    kind: "paid", session: "s", client: sent.client, period: sent.order,
    amount: 100, currency: "AED" });
  say("3 production, a call-back signed with the test secret",
    await s.callback(forged.body, forged.signature));
  // the payment steps need a provider: the test one, outside production
  process.env["NODE_ENV"] = "development";
  const dev = await signupOf(h, { paymentsOn: () => true });
  await pay(dev, sent.client, sent.order);
  await mail(h, db, (t) => { ms = t; });
  await guards();
  await h.close();
}

type H = Parameters<typeof signupOf>[0];
type S = Awaited<ReturnType<typeof signupOf>>;

/** Signs a client up through the flow itself, with an e-mail proof
 * whose codes this run can read; nothing is sent. */
async function signUp(h: H, s: S) {
  const p = scriptedProof(h.time.ms);
  const now = () => new Date(h.time.ms());
  const flow = createFlow({ book: storeBook(h.ports.store,
    h.capabilities.billing), proof: p.port, pay: scriptedPay().port,
    supplier: supplierOf({}), texts: s.texts, now,
    studyFee: async () => null, tiers: storeTiers(h.ports.store, now) });
  const a = must(await flow.start("owner@demo.example"));
  must(await flow.confirm(a.proof, p.sent.at(-1)!.code));
  const form = () => flow.complete({ mobile: "0500000001",
    email: "owner@demo.example", proof: a.proof, business: "Demo Cafe",
    terms: s.texts.terms.version, privacy: s.texts.privacy.version });
  const both = await Promise.all([form(), form()]);
  say("1b form sent twice at once, clients made",
    both.filter((r) => r.ok).length);
  const client = must(both.find((r) => r.ok)!).client;
  await giveRecommendation({ host: h } as never, client);
  const o = must(await s.flow.choose(client, "standard", PERIOD));
  return { client, order: o.order.id, aed: o.order.grossFils / 100 };
}

async function pay(s: S, client: string, id: string) {
  const urls = { success: "/ok", cancel: "/no" };
  const owed = async () => (await s.book.order(client, id))!;
  must(await s.flow.pay(client, id, urls));
  const o = await owed();
  const event = { id: "evt-1", kind: "paid" as const,
    session: o.session!, client, period: id, amount: o.grossFils,
    currency: "AED" };
  const own = s.callPending(event);
  say("4 signed call-back", await s.callback(own.body, own.signature));
  say("4b the same again", await s.callback(own.body, own.signature));
  say("4c order", { state: (await owed()).state,
    invoice: (await owed()).invoice });
  const again = await s.flow.pay(client, id, urls);
  say("5 asked to pay again", again.ok ? "PAGE MADE" : again.code);
}

async function mail(h: H, db: ReturnType<typeof pgliteRunner>,
  set: (t: number) => void) {
  const out = outboxChannel(db, h.time.ms);
  for (let i = 0; i < 60; i++) {
    await out.send({ id: `m${i}`, client: "c1", to: "a@demo.example",
      subject: "s", en: "e", ar: "e", reason: "preview" } as never);
  }
  set(Date.UTC(2026, 11, 7, 19));
  await queueTeamAlert(db, { id: "alert-1", to: "team@demo.example",
    subject: "s", text: "t" }, h.time.iso());
  const t = recorderTransport();
  const r = await drainOutbox(h, t);
  say("6 outbox at 23:00 Gulf", { sent: t.sent.map((m) => m.id),
    held: r.held });
}

async function guards() {
  for (const u of ["http://127.0.0.1/", "http://10.0.0.1/"]) {
    say(`7 read ${u}`, await siteGet(u).then(() => "READ",
      (e) => (e as Error).message));
  }
  const push = (endpoint: string) => PushBody.safeParse({ kind: "web",
    endpoint, keys: { p256dh: "p".repeat(20), auth: "a".repeat(20) } })
    .success;
  say("8 push address taken: browser service",
    push("https://fcm.googleapis.com/fcm/send/x"));
  say("8b push address taken: private name",
    push("https://metadata.google.internal/x"));
}

main().catch((e) => { console.error(e); process.exit(1); });
