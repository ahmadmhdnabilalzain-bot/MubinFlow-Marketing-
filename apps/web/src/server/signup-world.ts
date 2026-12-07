// The scripted sign-up and payment world the new routes run on until
// the hosts give the real ones: an e-mail proof that sends nothing, a
// payment provider that is a page of our own, and records in memory.
// It is loaded by file address (like host-file.ts) so the bundler
// never reads the workspace package. A restart forgets everything.
import path from "node:path";
import {
  buildPdf, createFlow, fromFils, handleCallback, invoiceText, loadTexts,
  maySpend, memoryBook, orderShown, scriptedPay, scriptedProof,
  showAed, tierLinesFrom, type Supplier, type TierLines,
} from "@payroll/marketing-signup";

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
export { TIER_NAMES } from "./signup-tiers";
const tierByName = (n: string): TierLines | null =>
  tierLinesFrom(TIERS.find((t) => (t as { tier: string }).tier === n));

/** The issuer of invoices: placeholders until the operator supplies. */
const SUPPLIER: Supplier = { issuer: "operator-own",
  tradeName: "Operator trade name (placeholder)",
  address: "Operator address (placeholder)",
  contact: "contact@operator.example (placeholder)",
  taxNumber: "000000000000000", placeholder: true };

function open() {
  const proof = scriptedProof(() => Date.now());
  const pay = scriptedPay(process.env.MARKETING_PAY_SECRET
    ?? "scripted-secret");
  const book = memoryBook();
  const texts = loadTexts(path.join(process.cwd(), "..", "..",
    "packages", "signup", "texts"));
  const now = () => new Date();
  const flow = createFlow({ book, proof: proof.port, pay: pay.port,
    supplier: SUPPLIER, texts, now, vatBp: 500, tier: tierByName });
  const month = () => now().toISOString().slice(0, 7);
  return { flow, book, proof, pay, texts, supplier: SUPPLIER, now,
    tierByName, orderShown, showAed, fromFils,
    /** May spending work run for this client this month? */
    spend: (client: string) => maySpend(book, client, month()),
    /** The provider's call-back, verified and acted on once. */
    callback: (body: string, sig: string) => handleCallback({ book,
      pay: pay.port, supplier: SUPPLIER, now }, body, sig),
    pdf: (n: string) => {
      const v = book.invoices.get(n);
      return v ? buildPdf(invoiceText(v)) : null;
    } };
}

export type SignupWorld = ReturnType<typeof open>;
export const world = (): SignupWorld => {
  const g = globalThis as unknown as { __signup?: SignupWorld };
  return (g.__signup ??= open());
};
