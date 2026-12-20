// The real production wiring the journeys sign up on (LEDGER 4sy): the
// host over an in-process database, its sign-up world, the queue, and
// Stripe as the host chooses it (its HTTP is the one stand-in).
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { workRound } from "../../packages/queue/src";
import {
  hostServices, machinesOf, orderStarter, wiringOf,
} from "../../packages/host-prod/src";
import { FULL, freshDb, host } from "../../packages/host-prod/tests/kit";
import { giveRecommendation } from "../../packages/signup/tests/kit";
import { loadFixture } from "../../packages/contract/tests/marketing-fixture";

export const SECRET = "whsec_0001";
const PRICES = path.join(fs.mkdtempSync(path.join(os.tmpdir(), "wj-")),
  "prices.json");
fs.writeFileSync(PRICES, JSON.stringify({ website: "2500.00" }));

/** Stripe's session answer, the only outside call the journeys make. */
const stripeHttp = async (r: { method: string; url: string }) => {
  if (r.method === "POST" && r.url.endsWith("/v1/checkout/sessions")) {
    return { status: 200, body: JSON.stringify({ id: "cs_test_1",
      url: "https://checkout.stripe.test/cs_test_1" }) };
  }
  return { status: 404, body: "{}" };
};

export async function world() {
  process.env["MARKETING_PRICES_FILE"] = PRICES;
  process.env["MARKETING_PAYMENTS"] = "1";
  const db = await freshDb();
  const h = await host(db, { http: { stripe: stripeHttp } }, {
    secrets: { ...FULL.secrets, "stripe-hook": "HOOK" },
    vendors: { stripe: { on: true, keySecret: "stripe-key",
      webhookSecret: "stripe-hook" } } });
  const s = await hostServices(h).signup();
  // the production door of a verified payment (the cli's own wiring)
  const ordersDir = fs.mkdtempSync(path.join(os.tmpdir(), "wo-"));
  const wiring = await wiringOf(h, { MARKETING_ORDERS_DIR: ordersDir });
  h.useStartOrder(orderStarter(h, await machinesOf(h, wiring, "journey")));
  const round = () => workRound({ db, now: h.time.ms,
    handlers: h.queue.handlers, id: "w", slots: 1,
    settings: h.queue.settings });
  return { db, h, s, round, ordersDir };
}
export type World = Awaited<ReturnType<typeof world>>;

/** A client signs up (e-mail proof, mobile, terms) and picks `service`.
 * Returns the refusal as `refused` when the service cannot be picked. */
export async function signUp(w: World, service = "website") {
  const started = await w.s.flow.start("noor@demo-bakery.example");
  if (!started.ok) throw new Error(started.message);
  const code = w.s.proof.sent.at(-1)!.code;
  const ok = await w.s.flow.confirm(started.proof, code);
  if (!ok.ok) throw new Error(ok.message);
  const c = await w.s.flow.complete({ mobile: "0500000001",
    email: "noor@demo-bakery.example", proof: started.proof,
    business: "Demo Bakery", terms: w.s.texts.terms.version,
    privacy: w.s.texts.privacy.version });
  if (!c.ok) throw new Error(c.message);
  const rig = { host: { ports: { store: w.h.ports.store } } };
  await giveRecommendation(rig as never, c.client);
  const o = await w.s.flow.choose(c.client, "standard",
    { start: "2026-12-20", days: 45 }, service);
  if (!o.ok) return { client: c.client, refused: { code: o.code,
    message: o.message } };
  return { client: c.client, order: o.order, job: o.job };
}

/** The client's confirmation of the read-back brief. */
export async function confirmBrief(w: World, client: string, job: string) {
  const f = loadFixture("client-brief");
  const { release: _r, ...base } = f["envelope"] as { release?: unknown };
  await w.h.ports.store.create(client, "document", { client,
    jobNumber: job, envelope: { ...base, client, version: 1,
      status: "signed-off", signOff: { by: "account-manager",
        date: "2026-12-20" }, clientApproval: { name: "Noor",
        role: "client-owner", date: "2026-12-20", proof: "chat" } },
    body: f["body"] } as never);
}
