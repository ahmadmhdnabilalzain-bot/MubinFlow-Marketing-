// Live run of LEDGER 4no (2026-12-17): the real billing service on the
// real memory host, the real sign-up flow on the real terms file. A
// logo order is estimated, paid, sealed, edited and delivered; a
// provider reversal arrives; every refund path is looked for.
// Run: node --import tsx lab/w-no-refunds/live.ts
import path from "node:path";
import { marketingBilling } from "../../packages/marketing/src/marketing";
import {
  loadTexts, marketingTermsPlainProblems,
} from "../../packages/signup/src";
import { rig, uid } from "../../packages/marketing/tests/marketing/services/kit";

const say = (k: string, v: unknown) => console.log(`${k}: ${
  typeof v === "string" ? v : JSON.stringify(v)}`);
const HASH = "c".repeat(64);

const r = await rig();
const billing = marketingBilling(r.ports, r.host.capabilities.billing,
  r.settings, { serviceTerms: () => ({ version: "plain-1",
    wordingHash: HASH }) });
const est: any = await billing.orderEstimate({ session: r.owner,
  client: r.client, id: uid(10), route: "logo",
  inquiry: "brief-rimal-logo", scope: { markName: "Rimal Cafe",
    languages: ["en", "ar"], usageList: ["card", "sign"],
    colours: ["#112233"] },
  sheet: { workMicros: 10_000_000, roundMicros: 2_000_000,
    sheetDate: "2026-12-17", lines: [{ label: "logo routes", count: 2 }] } });
say("estimate", { ok: est.ok, price: est.order.estimate.price });
const paid: any = await billing.orderService({ session: r.owner,
  client: r.client, id: uid(10), cardRef: await r.card(),
  expectedPrice: est.order.estimate.price, termsAccepted: true,
  termsHash: HASH });
say("paid", { ok: paid.ok, state: paid.charge?.state });
const store = r.host.ports.store;
const seal: any = await store.get(r.client, "paid-request", uid(10));
say("sealed record", { ok: seal.ok, lines: seal.record.lines,
  price: seal.record.price, sha256: seal.record.sha256 });
say("edit the sealed record", await store.replace(r.client, "paid-request",
  { ...seal.record, price: "1.00" }, seal.version));
say("remove the sealed record", await store.remove(r.client,
  "paid-request", uid(10), seal.version));
const move = (to: string) => billing.orderMove({ session: r.operator,
  client: r.client, order: uid(10), to });
say("to working", (await move("working") as any).ok);
const o: any = await store.get(r.client, "service-order", uid(10));
await store.replace(r.client, "service-order", { ...o.record,
  estimate: { ...o.record.estimate,
    lines: [{ label: "logo routes", count: 1 }] } }, o.version);
say("deliver after the order's lines were edited", await move("delivered"));
await store.replace(r.client, "service-order", o.record,
  ((await store.get(r.client, "service-order", uid(10))) as any).version);
say("deliver when it matches what was paid", (await move("delivered") as any).ok);
const ch: any = paid.charge;
r.host.test.payments.providerReverses(ch.providerRef, "100.00");
const payload = JSON.stringify({ id: "evt_live_1", kind: "charge.refunded",
  providerRef: ch.providerRef, at: "2026-12-17T10:00:00Z" });
say("provider reports a reversal", await billing.event({ payload,
  signature: r.host.test.payments.signEvent(payload) }));
const stored: any = await store.get(r.client, "charge", ch.id);
say("our charge still reads", stored.record.state);
say("billing methods", Object.keys(billing).sort().join(","));
say("refund method present", typeof (billing as any).refund);
const texts = loadTexts(path.join(process.cwd(), "packages/signup/texts"));
say("terms plain-point problems (en)",
  marketingTermsPlainProblems(texts.terms.body, "en"));
say("terms body", texts.terms.body);
