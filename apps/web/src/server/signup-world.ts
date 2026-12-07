// The sign-up service of the application, over the host: its records
// are the Store's, its owner's session is the host's, its payment
// provider is Stripe when both secrets are stored and the scripted
// one otherwise, and the page says which. The e-mail proof is still
// the scripted one (nothing is sent). Loaded by file address, like
// host-file.ts, so the bundler never reads the workspace packages.
import path from "node:path";
import {
  buildPdf, createFlow, ensureInvoice, fromFils, handleCallback,
  invoiceRows, loadTexts, maySpend, scriptedPay, scriptedProof,
  showAed, storeBook, tierLinesFrom, type Supplier, type TierLines,
} from "@payroll/marketing-signup";
import { choosePay } from "@payroll/marketing-pay-stripe";
import type { HostKit } from "./kit";

export { TIER_NAMES } from "./signup-tiers";

/** Tiers as priced lines, in the shape of the recommendation's tier
 * rows. The join with the real tiers replaces `TIERS` only. */
const row = (platform: string, presents: string, kind: string,
  perWeek: number, priceEach: string, lengthSeconds?: number) =>
  ({ platform, presents, kind, perWeek, priceEach,
    ...(lengthSeconds ? { lengthSeconds } : {}) });
const TIERS: unknown[] = [
  { tier: "lean", monthlyBoosting: "0.00",
    plan: [row("instagram", "picture-post", "image", 2, "8.03")],
    services: [] },
  { tier: "standard", monthlyBoosting: "400.00",
    plan: [row("instagram", "picture-post", "image", 3, "8.03"),
      row("instagram", "reel", "short-video", 2, "75.47", 15)],
    services: [{ workId: "search-month", name: "Search optimisation",
      priceMonthly: "137.72" }] },
  { tier: "ambitious", monthlyBoosting: "900.00",
    plan: [row("instagram", "picture-post", "image", 4, "8.03"),
      row("instagram", "reel", "short-video", 3, "75.47", 15),
      row("tiktok", "creator-film", "short-video", 1, "210.00", 30)],
    services: [{ workId: "search-month", name: "Search optimisation",
      priceMonthly: "137.72" }] },
];
const tierByName = (n: string): TierLines | null =>
  tierLinesFrom(TIERS.find((t) => (t as { tier: string }).tier === n));

/** The issuer of invoices: placeholders until the operator supplies. */
const SUPPLIER: Supplier = { issuer: "operator-own",
  tradeName: "Operator trade name (placeholder)",
  address: "Operator address (placeholder)",
  contact: "contact@operator.example (placeholder)",
  taxNumber: "000000000000000", placeholder: true };

async function open(k: HostKit) {
  const env = process.env;
  const proof = scriptedProof(() => Date.now());
  const scripted = scriptedPay(env.MARKETING_PAY_SECRET
    ?? "scripted-secret");
  const chosen = await choosePay({ secrets: k.ports.secrets,
    adapter: k.capabilities.adapter,
    holder: env.MARKETING_PAY_HOLDER ?? "",
    keyRef: env.MARKETING_STRIPE_KEY_REF,
    webhookRef: env.MARKETING_STRIPE_WEBHOOK_REF }, scripted.port);
  const book = storeBook(k.ports.store, k.capabilities.billing);
  const texts = loadTexts(path.join(process.cwd(), "..", "..",
    "packages", "signup", "texts"));
  const now = () => new Date();
  const flow = createFlow({ book, proof: proof.port, pay: chosen.port,
    supplier: SUPPLIER, texts, now, vatBp: 500, tier: tierByName });
  const month = () => now().toISOString().slice(0, 7);
  return { flow, book, proof, texts, now, showAed, fromFils,
    /** Which provider takes the payment: said on the page. */
    provider: chosen.name, pending: scripted.pending,
    callPending: scripted.call,
    spend: (client: string) => maySpend(book, client, month()),
    /** The provider's call-back, verified and acted on once. */
    callback: (body: string, sig: string) => handleCallback({ book,
      pay: chosen.port, supplier: SUPPLIER, now }, body, sig),
    /** An invoice as a PDF: asked of the book, never from the URL. */
    async pdf(client: string, number: string) {
      const v = await book.invoice(client, number);
      return v ? buildPdf(invoiceRows(v)) : null;
    },
    /** An order the operator marks paid. */
    ensureInvoice: async (client: string, id: string) => {
      const o = await book.order(client, id);
      return o ? ensureInvoice({ book, supplier: SUPPLIER, order: o,
        at: now().toISOString() }) : null;
    } };
}

export type SignupWorld = Awaited<ReturnType<typeof open>>;
export function world(k: HostKit): Promise<SignupWorld> {
  const g = globalThis as unknown as { __signup?: Promise<SignupWorld> };
  return (g.__signup ??= open(k));
}
