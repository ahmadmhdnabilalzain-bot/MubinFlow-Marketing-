// A new client's order, the payments the provider reported for it,
// and its invoices. Money here is whole fils (integers), as the
// sign-up package computes it; a page shows it as dirhams.
import { z } from "zod";
import { Timestamp, text } from "./primitives";
import { MarketingOrderId } from "./marketing-order-id";
import { MarketingPlanPeriod } from "./marketing-period";
import { MarketingClientId } from "./marketing-product-ids";
import { MarketingSignupService } from "./marketing-intake-chat";

const Fils = z.number().int().min(0).max(99_999_999_999);

/** One line of an order or an invoice. A boosting line is money the
 * product passes to a platform: its tax treatment is not decided by
 * the product, and the line says so (`taxNote`). */
export const MarketingSignupLine = z.strictObject({
  kind: z.enum(["content", "boosting", "service", "study"]),
  description: text(1, 250),
  quantity: z.number().int().min(1).max(100_000),
  unitFils: Fils,
  netFils: Fils,
  taxNote: z.literal("to-be-confirmed-by-accountant").optional(),
}).refine((l) => l.unitFils * l.quantity === l.netFils,
  { message: "the line is the unit price times the quantity",
    path: ["netFils"] });
export type MarketingSignupLine = z.infer<typeof MarketingSignupLine>;

/** VAT is a line of its own: a rate in basis points and the sum. */
const Vat = z.strictObject({
  rateBp: z.number().int().min(0).max(10_000), amountFils: Fils });

/** The order of one client for one period (4nr): the start, the end
 * and the days the client chose. Key: its id. */
export const MarketingSignupOrder = z.strictObject({
  id: MarketingOrderId,
  client: MarketingClientId,
  period: MarketingPlanPeriod,
  tier: text(1, 40),
  /** The service the client picked at sign-up (LEDGER 4lm step 1). */
  service: MarketingSignupService.optional(),
  lines: z.array(MarketingSignupLine).min(1),
  netFils: Fils,
  vat: Vat,
  grossFils: Fils,
  /** The study fee already paid, taken off what this order asks. */
  creditFils: Fils.default(0),
  /** The study order whose payment is credited here, or, on a study
   * order, the order it was credited to. */
  creditFrom: text(1, 100).optional(),
  creditedTo: text(1, 100).optional(),
  state: z.enum(["awaiting-payment", "payment-failed", "paid"]),
  session: text(1, 200).optional(),
  markedBy: text(1, 80).optional(),
  paidAt: Timestamp.optional(),
  invoice: text(1, 60).optional(),
  /** The payment provider's invoice, kept after a paid event so the
   * client page and the operator can open it. */
  providerInvoice: z.strictObject({
    id: text(1, 100), url: text(1, 500).optional() }).optional(),
  notices: z.array(z.strictObject({
    kind: z.enum(["paid", "payment-failed"]), text: text(1, 300),
    at: Timestamp })),
  createdAt: Timestamp,
}).superRefine((o, ctx) => {
  const net = o.lines.reduce((a, l) => a + l.netFils, 0);
  if (net !== o.netFils) {
    ctx.addIssue({ code: "custom", path: ["netFils"],
      message: "the net is the sum of the lines" });
  }
  if (o.netFils + o.vat.amountFils !== o.grossFils) {
    ctx.addIssue({ code: "custom", path: ["grossFils"],
      message: "net plus VAT is the gross" });
  }
  if (o.creditFils > o.grossFils) {
    ctx.addIssue({ code: "custom", path: ["creditFils"],
      message: "the credit is not above the gross" });
  }
});
export type MarketingSignupOrder = z.infer<typeof MarketingSignupOrder>;

/** What the provider reported once; written once, so the same event
 * id acts once. Key: the provider's event id. */
export const MarketingSignupPayment = z.strictObject({
  id: text(1, 120),
  client: MarketingClientId,
  order: MarketingOrderId,
  kind: z.enum(["paid", "failed", "expired"]),
  amountFils: Fils,
  at: Timestamp,
});
export type MarketingSignupPayment =
  z.infer<typeof MarketingSignupPayment>;

const Party = z.strictObject({
  name: text(1, 200), address: text(1, 300).optional(),
  contact: text(1, 200).optional(),
  commercialRegistration: text(1, 60).optional(),
  taxNumber: text(1, 40).optional(),
});

/** An invoice of a paid order. Key: its number, which the Store
 * issues once for an issuer and a year across all clients. */
export const MarketingSignupInvoice = z.strictObject({
  number: text(1, 80),
  client: MarketingClientId,
  order: MarketingOrderId,
  issuedOn: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  supplier: Party.extend({ issuer: text(1, 63),
    placeholder: z.boolean() }),
  customer: Party,
  lines: z.array(MarketingSignupLine).min(1),
  netFils: Fils,
  vat: Vat,
  grossFils: Fils,
  creditFils: Fils.default(0),
  creditFrom: text(1, 60).optional(),
  currency: z.literal("AED"),
  title: z.enum(["Tax invoice", "Invoice"]),
});
export type MarketingSignupInvoice =
  z.infer<typeof MarketingSignupInvoice>;

/** Who signed up: the business as written, and the address its
 * owner proved. Key: the client. */
export const MarketingSignupAccount = z.strictObject({
  client: MarketingClientId,
  business: text(2, 120),
  email: text(3, 254),
  /** The owner's mobile number, +971 5xxxxxxxx: sign-up requires it
   * (LEDGER 4bs). Optional only so an older record still reads. */
  mobile: z.string().regex(/^\+9715\d{8}$/).optional(),
  createdAt: Timestamp,
});
export type MarketingSignupAccount =
  z.infer<typeof MarketingSignupAccount>;
