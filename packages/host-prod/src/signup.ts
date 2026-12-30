// The sign-up service over the host: its records are the Store's, its
// payment provider is the host's (Stripe when its secrets open, the
// scripted one otherwise, and it says which), its e-mail proof is the
// scripted one (nothing is sent), and its prices are the client's own
// recommendation: no sample tier is ever taken. The application and the
// road take this one; neither builds its own.
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  applyPayEvent, buildPdf, createFlow, ensureInvoice, finishPaid,
  fromFils, handleCallback,
  closePayPage, invoiceRows, loadPriceTable, loadTexts, maySpendOn, scriptedPay,
  scriptedProof, showAed, storeBook, storeListMissing,
  storeTiers, studyProgress, supplierOf, uaeDay,
  type PayEvent, type Supplier,
} from "@payroll/marketing-signup";
import { livePayOnly } from "@payroll/marketing-pay-stripe";
// one switch for the host and the web server
import { paymentsOn } from "../../../apps/web/src/server/flags";
import type { ProdHost } from "./build";
import { cardFailedOf, checkoutHolds } from "./checkout-holds";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)),
  "../../..");

export type SignupOptions = { supplier?: Supplier; textsDir?: string;
  now?: () => Date; payHook?: string; pricesFile?: string;
  paymentsOn?: () => boolean };

/** The sign-up world over a host. */
export async function signupOf(h: ProdHost, o: SignupOptions = {}) {
  const supplier = o.supplier ?? supplierOf(process.env);
  const now = o.now ?? (() => new Date(h.time.ms()));
  const proof = scriptedProof(h.time.ms);
  const scripted = scriptedPay(o.payHook ?? "scripted-secret");
  const chosen = livePayOnly(await h.vendors.pay(scripted.port),
    process.env);
  const book = storeBook(h.ports.store, h.capabilities.billing);
  const texts = loadTexts(o.textsDir ?? path.join(ROOT, "packages",
    "signup", "texts"));
  const prices = loadPriceTable(o.pricesFile ?? process.env[
    "MARKETING_PRICES_FILE"] ?? path.join(ROOT, "org", "prices.json"));
  const holds = checkoutHolds(h.ports.store, h);
  const flow = createFlow({ book, proof: proof.port, pay: chosen.port,
    supplier, texts, now, prices,
    listMissing: storeListMissing(h.ports.store),
    planned: async (c) => {
      const l = await h.ports.store.list(c, "period-budget");
      return l.ok ? l.records.map((r) => r.record).sort((a, b) =>
        b.enteredAt.localeCompare(a.enteredAt))[0]?.period : undefined;
    },
    ...holds,
    paymentsOn: o.paymentsOn ?? (() => paymentsOn()),
    onPaid: (order) => onPaid(order),
    tiers: storeTiers(h.ports.store, now) });
  // LEDGER 4rp: the verified payment puts a unit that starts the order
  // at once, so the concept run waits for no tick and no person
  const onPaid = async (order: { client: string; id: string; service?:
    string | undefined }) => {
    if (order.service === undefined) return;
    await h.queue.enqueue({ client: order.client,
      kind: "website-order-start", key: `order:${order.id}`,
      payload: { order: order.id } });
  };
  const paidWorld = { book, pay: chosen.port, supplier, now, onPaid,
<<<<<<< HEAD
    owed: flow.owed, onHeld: holds.onHeld };
||||||| merged common ancestors
  const paidWorld = { book, pay: chosen.port, supplier, now, onPaid };
=======
    onThirdFailure: cardFailedOf(h) };
>>>>>>> origin/claude/w-fourth-join
  const callback = (body: string, sig: string) =>
    handleCallback(paidWorld, body, sig);
  h.useCallback(callback);
  return { flow, book, proof, texts, now, showAed, fromFils,
    provider: chosen.name, pending: scripted.pending,
    closePage: (client: string, id: string) =>
      closePayPage({ book, pay: chosen.port }, client, id),
    callPending: scripted.call, callback,
    /** For the runner's pass: the provider's paid pages, one of them
     * taken as its call-back would be, and a hand-over not yet done. */
    paidSince: chosen.port.paidSince,
    onHeld: paidWorld.onHeld,
    applyPaid: (e: PayEvent) => applyPayEvent(paidWorld, e),
    finishPaid: (client: string, id: string) =>
      finishPaid(paidWorld, client, id),
    spend: (client: string) => maySpendOn(book, h.ports.store, client,
      uaeDay(now())),
    progress: (client: string) => studyProgress(h.ports.store, client),
    async pdf(client: string, number: string) {
      const v = await book.invoice(client, number);
      return v ? buildPdf(invoiceRows(v)) : null;
    },
    ensureInvoice: async (client: string, id: string) => {
      const o2 = await book.order(client, id);
      return o2 ? ensureInvoice({ book, supplier, order: o2,
        at: now().toISOString() }) : null;
    } };
}
export type SignupWorld = Awaited<ReturnType<typeof signupOf>>;
