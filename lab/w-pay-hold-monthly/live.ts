// Live run of LEDGER 4nq and 4nr (2026-12-17). The real billing service
// on the real memory host runs a UGC request through every state; the
// real Stripe and Telr adapters make their requests against a recorded
// seam (no real money moves, no network). Run:
//   node --import tsx lab/w-pay-hold-monthly/live.ts
import { marketingBilling } from "../../packages/marketing/src/marketing";
import { stripePay } from "../../packages/pay-stripe/src";
import { telrPay } from "../../packages/pay-telr/src";
import {
  rig, uid,
} from "../../packages/marketing/tests/marketing/services/kit";

const say = (k: string, v: unknown) => console.log(`${k}: ${
  typeof v === "string" ? v : JSON.stringify(v)}`);
const ID = uid(60);

async function case1(label: string, accept: boolean) {
  console.log(`\n--- ${label}`);
  const r = await rig();
  const store = r.host.ports.store;
  const pay = r.host.test.payments;
  const post: any = await r.billing.ugcPost({ session: r.owner,
    client: r.client, id: ID, cardRef: await r.card(),
    criteria: "Reel for a Dubai Marina cafe, Arabic voice, 20 seconds",
    amount: "300.00", deadlineDays: 3 });
  say("posted", { ok: post.ok, state: post.request.state,
    hold: post.request.hold.state, deadline: post.request.deadline });
  const prov = async () => ((await r.host.ports.payments.readCharge(
    r.client, post.request.hold.providerRef)) as any).charge.state;
  say("provider holds", await prov());
  say("money taken so far", pay.effects());
  if (accept) {
    const a: any = await r.billing.ugcAccept({ session: r.operator,
      client: r.client, request: ID, creator: "creator-noor" });
    say("creator-noor accepts", { ok: a.ok, state: a.request.state });
    say("provider now", await prov());
    say("money taken", pay.effects());
    r.host.test.clock.set("2026-12-17T10:00:00.000Z");
    const q: any = await r.billing.ugcQuiet({ client: r.client,
      request: ID });
    say("3 working days silent", { strike: q.strike,
      state: q.request.state, silent: q.request.silent });
    const b: any = await r.billing.ugcAccept({ session: r.operator,
      client: r.client, request: ID, creator: "creator-sara" });
    say("creator-sara accepts", { ok: b.ok, state: b.request.state });
    say("money taken in all", pay.effects());
  } else {
    r.host.test.clock.set("2026-12-30T09:00:00.000Z");
    const s: any = await r.billing.ugcSweep({ client: r.client,
      request: ID });
    say("deadline passed", { did: s.did, state: s.request.state,
      hold: s.request.hold.state });
    say("provider now", await prov());
    say("money taken", pay.effects());
    const rec: any = await store.get(r.client, "ugc-request", ID);
    say("record", { state: rec.record.state });
  }
}
await case1("a creator accepts, then goes quiet, another takes it", true);
await case1("nobody accepts by the deadline", false);

console.log("\n--- Stripe, recorded seam");
const seen: { url: string; body?: string }[] = [];
const ok = { status: 200, body: JSON.stringify({ id: "cs_live_1",
  url: "https://pay.test/h" }) };
const stripe = stripePay({ key: async () => "sk_test_x",
  webhookSecret: async () => "whsec", http: async (q) => {
    seen.push({ url: q.url, ...(q.body ? { body: q.body } : {}) });
    return ok; } });
const page = { client: "c-1", period: "ugc-0001", email: "a@b.test",
  idempotencyKey: "live-hold-1", amount: 30_000,
  successUrl: "https://x.test/ok", cancelUrl: "https://x.test/no",
  lines: [{ description: "UGC clip", quantity: 1, unit: 30_000 }] };
await stripe.hold!.createHold(page);
await stripe.hold!.capture({ ref: "pi_3LiveHold1", amount: 30_000,
  idempotencyKey: "cap-1" });
await stripe.hold!.release({ ref: "pi_3LiveHold1", amount: 30_000,
  idempotencyKey: "rel-1" });
for (const s of seen) say(s.url, (s.body ?? "").split("&")
  .filter((x) => /capture|amount_to|hold/.test(x)).join(" "));

console.log("\n--- Telr, recorded seam");
const sent: { url: string; body: string }[] = [];
const telr = telrPay({ store: async () => "12345",
  authKey: async () => "k", webhookSecret: async () => "s",
  http: async (q) => { sent.push({ url: q.url, body: q.body });
    return q.url.endsWith("order.json") ? { status: 200, body:
      JSON.stringify({ order: { ref: "REF1234567", url: "https://secure."
        + "telr.com/gateway/process.html?o=REF1234567" } }) }
      : { status: 200, body: "<remote><auth><status>A</status></auth>"
        + "</remote>" }; } });
await telr.hold!.createHold(page);
await telr.hold!.capture({ ref: "040035754099", amount: 30_000,
  idempotencyKey: "c" });
await telr.hold!.release({ ref: "040035754099", amount: 30_000,
  idempotencyKey: "r" });
for (const s of sent) say(s.url, s.body.replace(/<key>.*<\/key>/, "<key/>")
  .replace(/"authkey":"[^"]*"/, "\"authkey\":\"-\"").slice(0, 190));
void marketingBilling;
