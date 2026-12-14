// The sign-up service over the host: its records are the Store's, its
// payment provider is the host's (Stripe when its secrets open, the
// scripted one otherwise, and it says which), its e-mail proof is the
// scripted one (nothing is sent), and its prices are the client's own
// recommendation: no sample tier is ever taken. The application and the
// road take this one; neither builds its own.
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  AGENCY_VAT_BP, buildPdf, createFlow, ensureInvoice, fromFils, handleCallback,
  invoiceRows, loadTexts, maySpend, mayStudy, scriptedPay, scriptedProof,
  showAed, storeBook, storeStudyFee, storeTiers, studyProgress,
  type Supplier,
} from "@payroll/marketing-signup";
import type { ProdHost } from "./build";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)),
  "../../..");

/** The issuer of invoices: placeholders until the operator supplies. */
export const PLACEHOLDER_SUPPLIER: Supplier = { issuer: "operator-own",
  tradeName: "Operator trade name (placeholder)",
  address: "Operator address (placeholder)",
  contact: "contact@operator.example (placeholder)",
  taxNumber: "000000000000000", placeholder: true };

export type SignupOptions = { supplier?: Supplier; textsDir?: string;
  now?: () => Date; payHook?: string };

/** The sign-up world over a host. */
export async function signupOf(h: ProdHost, o: SignupOptions = {}) {
  const supplier = o.supplier ?? PLACEHOLDER_SUPPLIER;
  const now = o.now ?? (() => new Date(h.time.ms()));
  const proof = scriptedProof(h.time.ms);
  const scripted = scriptedPay(o.payHook ?? "scripted-secret");
  const chosen = await h.vendors.pay(scripted.port);
  const book = storeBook(h.ports.store, h.capabilities.billing);
  const studyFee = storeStudyFee(h.ports.store, supplier.issuer);
  const texts = loadTexts(o.textsDir ?? path.join(ROOT, "packages",
    "signup", "texts"));
  const flow = createFlow({ book, proof: proof.port, pay: chosen.port,
    supplier, texts, now, vatBp: AGENCY_VAT_BP, studyFee,
    tiers: storeTiers(h.ports.store, now) });
  const month = () => now().toISOString().slice(0, 7);
  const callback = (body: string, sig: string) => handleCallback({
    book, pay: chosen.port, supplier, now }, body, sig);
  h.useCallback(callback);
  return { flow, book, proof, texts, now, showAed, fromFils,
    provider: chosen.name, pending: scripted.pending,
    callPending: scripted.call, studyFee, callback,
    spend: (client: string) => maySpend(book, client, month()),
    study: async (client: string) =>
      mayStudy(book, client, await studyFee()),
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
