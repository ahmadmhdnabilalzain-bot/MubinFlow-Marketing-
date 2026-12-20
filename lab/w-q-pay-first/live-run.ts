// Live run of LEDGER 4re, 4qs, 4qx, 4rj (2026-12-20): one made-up
// client from sign-up to a paid order and the first concept step.
// The real sign-up flow, the real Stripe adapter (its HTTP seam is a
// recording: no network, no real money, test-mode keys made up here
// and never stored), the real signed-event check, the real council
// step of the host and the real flow tool. The price is set in a
// temporary file for this run only: the product's own table is empty.
// Stripe test mode only: made-up test keys (sk_test_, whsec_test_), no
// live key anywhere.
// Run: node --import tsx lab/w-q-pay-first/live-run.ts
import { createHmac } from "node:crypto";
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import {
  marketingMemoryHost, marketingOpenJob, marketingRunCouncilStep,
  type MarketingJobEnv,
} from "../../packages/marketing/src/marketing";
import {
  AGENCY_VAT_BP, createFlow, handleCallback, loadPriceTable, loadTexts,
  scriptedProof, storeBook, storeTiers, type Supplier,
} from "../../packages/signup/src";
import { stripePay } from "../../packages/pay-stripe/src";
import { loadFixture } from
  "../../packages/contract/tests/marketing-fixture";
import {
  giveRecommendation,
} from "../../packages/signup/tests/kit";
import { input, three } from
  "../../packages/marketing/tests/marketing/council-kit";
import { briefConfirmed } from "../../apps/web/src/server/brief-confirmed";

const say = (k: string, v: unknown) => console.log(`${k}: ${
  typeof v === "string" ? v : JSON.stringify(v)}`);
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "pay-first-"));
const prices = path.join(tmp, "prices.json");
const repoPrices = path.join(import.meta.dirname, "..", "..", "packages",
  "signup", "texts", "prices.json");
const supplier: Supplier = { issuer: "operator-own", tradeName: "Example",
  address: "Placeholder", contact: "p@example.test",
  taxNumber: "100000000000003", placeholder: true };
const KEY = "sk_test_made_up_for_this_run";
const HOOK = "whsec_test_made_up_for_this_run";
const sent: { url: string; amount?: string | null }[] = [];

async function main() {
  console.log("--- 0. the product's price table is empty");
  say("packages/signup/texts/prices.json", loadPriceTable(repoPrices));
  fs.writeFileSync(prices, JSON.stringify({ website: "2500.00" }));
  const host = marketingMemoryHost({ start: "2026-12-07T09:00:00.000Z" });
  const store = host.ports.store;
  const now = () => new Date("2026-12-20T09:00:00Z");
  const proof = scriptedProof(() => now().getTime());
  let confirmedNow = false;
  const stripe = stripePay({ key: async () => KEY,
    webhookSecret: async () => HOOK, http: async (r) => {
      const f = new URLSearchParams(r.body ?? "");
      sent.push({ url: r.url, amount:
        f.get("line_items[0][price_data][unit_amount]") });
      return { status: 200, body: JSON.stringify({ id: "cs_test_1",
        url: "https://checkout.stripe.test/c/cs_test_1" }) };
    } });
  const book = storeBook(store, host.capabilities.billing);
  const texts = loadTexts(path.join(import.meta.dirname, "..", "..",
    "packages", "signup", "texts"));
  const flow = createFlow({ book, proof: proof.port, pay: stripe, supplier,
    texts, now, vatBp: AGENCY_VAT_BP, tiers: storeTiers(store, now),
    studyFee: async () => null, prices: loadPriceTable(prices),
    briefConfirmed: (c, o) => confirmedNow
      ? briefConfirmed({ ports: { store } } as never)(c, o)
      : Promise.resolve(false) });
  const s = await flow.start("owner@example.test");
  if (!s.ok) throw new Error(s.message);
  const cf = await flow.confirm(s.proof, proof.sent.at(-1)!.code);
  if (!cf.ok) throw new Error(`confirm: ${cf.code} ${cf.message}`);
  const c = await flow.complete({ proof: s.proof, mobile: "0500000001",
    email: "owner@example.test", business: "Rimal Cafe",
    terms: texts.terms.version, privacy: texts.privacy.version });
  if (!c.ok) throw new Error(c.message);
  const w = { host, book, now };
  await giveRecommendation({ host } as never, c.client);
  const chosen = await flow.choose(c.client, "standard",
    { start: "2026-12-20", days: 45 }, "website");
  if (!chosen.ok || !chosen.job) throw new Error("no job");
  const job = chosen.job;
  const id = chosen.order.id;
  console.log("\n--- 1. sign-up done, the website picked, the order opened");
  say("order", { id, state: chosen.order.state, job });

  console.log("\n--- 2. the intake is under way: payment is not asked");
  say("pay()", await flow.pay(c.client, id, { success: "/ok",
    cancel: "/no" }));
  say("stripe sessions made", sent.length);

  console.log("\n--- 3. concept work is refused on the unpaid order");
  const env: MarketingJobEnv = { store, now: () => now().toISOString() };
  const by = { kind: "agent", id: "creative-director" } as const;
  const council = (j: string) => marketingRunCouncilStep(env, by,
    { client: c.client, jobNumber: j, input: { ...input, job: j },
      members: three(), briefVersion: 1 });
  const refused = await council(job);
  say("council step", refused.ok ? "RAN (wrong)" : refused.code
    + ": " + refused.message);

  console.log("\n--- 4. the client confirms the brief (signed brief, "
    + "approved by the client)");
  const f = loadFixture("client-brief");
  const { release: _r, ...base } = f["envelope"] as { release?: unknown };
  const made = await store.create(c.client, "document", { client: c.client,
    jobNumber: job, envelope: { ...base, client: c.client, version: 1,
      status: "signed-off", signOff: { by: "account-manager",
        date: "2026-12-20" }, clientApproval: { name: "Noor Owner",
        role: "client-owner", date: "2026-12-20", proof: "chat" } },
    body: f["body"] } as never);
  say("brief filed", made.ok);
  confirmedNow = true;

  console.log("\n--- 5. payment is asked: one session, the full amount");
  const asked = await flow.pay(c.client, id, { success: "/ok",
    cancel: "/no" });
  say("pay()", asked.ok ? { url: asked.url } : asked);
  say("amount asked in fils (full, no deposit)", sent.at(-1)!.amount ?? "");
  say("order state", (await book.order(c.client, id))!.state);
  say("council step, still unpaid", (await council(job)).ok
    ? "RAN (wrong)" : "refused: unpaid");

  console.log("\n--- 6. a forged Stripe test event pays nothing");
  const o = (await book.order(c.client, id))!;
  const body = JSON.stringify({ id: "evt_test_1", type:
    "checkout.session.completed", data: { object: { id: o.session,
      payment_status: "paid", amount_total: o.grossFils, currency: "aed",
      metadata: { client: c.client, order: id, period: id } } } });
  const t = Math.floor(now().getTime() / 1000);
  const sig = (secret: string) => `t=${t},v1=${createHmac("sha256",
    secret).update(`${t}.${body}`).digest("hex")}`;
  const started: string[] = [];
  const deps = { book, pay: stripe, supplier, now,
    onPaid: async (o: { id: string }) => { started.push(o.id); } };
  say("wrong secret", await handleCallback(deps, body, sig("whsec_other")));
  say("order state", (await book.order(c.client, id))!.state);

  console.log("\n--- 7. the signed Stripe test event pays the order");
  say("verified call-back", await handleCallback(deps, body, sig(HOOK)));
  const paid = (await book.order(c.client, id))!;
  say("order", { state: paid.state, grossFils: paid.grossFils,
    invoice: paid.invoice });
  say("same event again", await handleCallback(deps, body, sig(HOOK)));
  say("orders started by the verified payment (4rp, once)", started);

  console.log("\n--- 8. the concept step is now allowed");
  const ran = await council(job);
  say("council step", ran.ok ? `ran, filed ${ran.key}` : ran.code);
  console.log("\n--- 9. a job on another, unpaid order stays refused");
  const j2 = await marketingOpenJob(env, { client: c.client,
    kind: "website", title: "Another", order: `${c.client}-other`, by });
  say("council step", await council(j2.ok ? j2.job.number : "J").then(
    (r) => r.ok ? "RAN (wrong)" : r.code));
  void w;
  toolSection();
}

/** The flow tool, on the same scenario, from a signed intake. */
function toolSection() {
  console.log("\n--- 10. the flow tool: the same refusals on an order file");
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "pay-first-tool-"));
  // the owner's judging hold is a different rule; open it as tests do
  process.env["MF_JUDGING_HOLD_FILE"] = path.resolve(
    "tools/fixtures/judging-open.json");
  const code = `
    import { openOrder } from "${path.resolve("tools/lib/make-testkit.mjs")}";
    console.log(openOrder(process.argv[1], {}, { unpaid: true }));`;
  const file = spawnSync("node", ["--input-type=module", "-e", code, dir],
    { encoding: "utf8" }).stdout.trim().split("\n").at(-1)!;
  const tool = (...a: string[]) => {
    const r = spawnSync("node", ["tools/visual-flow.mjs", ...a],
      { encoding: "utf8" });
    return r.stdout + r.stderr;
  };
  const why = (t: string) => t.split("\n").filter((l) =>
    /unpaid-order|step/.test(l)).join(" | ").slice(0, 230) || t.slice(0, 230);
  say("make website-concept", why(tool("make", file, "website-concept",
    "--job-number", "J1")));
  say("make concept-preview", why(tool("make", file, "concept-preview",
    "--job-number", "J1")));
  say("council", why(tool("council", file)));
  say("next", why(tool("next", file)));
  console.log("(the tool tests stand for the verified event with a "
    + "fixture, as every tool test does; the app path above is the "
    + "real signed event)");
  const paidFile = spawnSync("node", ["--input-type=module", "-e", `
    import { receiveEvent } from "${path.resolve(
    "tools/payment-event.fixture.mjs")}";
    receiveEvent(process.argv[1]);`, file], { encoding: "utf8" });
  void paidFile;
  say("next, once paid", why(tool("next", file)));
}

main().catch((e) => { console.error(e); process.exit(1); });
