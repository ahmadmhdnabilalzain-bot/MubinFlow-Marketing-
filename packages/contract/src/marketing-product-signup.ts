// A new client's order, the payments the provider reported for it,
// and its invoices. Money here is whole fils (integers), as the
// sign-up package computes it; a page shows it as dirhams.
import { z } from "zod";
import { Timestamp, text } from "./primitives";
import { MarketingOrderId } from "./marketing-order-id";
import { MarketingPlanPeriod, marketingPeriodKey }
  from "./marketing-period";
import { MarketingClientId } from "./marketing-product-ids";
import { MarketingSignupService } from "./marketing-intake-chat";
import { MARKETING_URL_CHARS, boundedText } from "./marketing-bounds";

const Fils = z.number().int().min(0).max(99_999_999_999);

/** One line of an order or an invoice. A boosting line is money the
 * product passes to a platform: its tax treatment is not decided by
 * the product, and the line says so (`taxNote`). */
export const MarketingSignupLine = z.strictObject({
  // "study": on a record of the fee that once was; never written now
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

/** Records written before 4ru held a `vat` field; it is ignored on
 * read and never written (no record carries VAT). */
const dropVat = (v: unknown) => {
  if (v && typeof v === "object" && "vat" in v) {
    const { vat: _gone, ...rest } = v as Record<string, unknown>;
    return rest.title === "Tax invoice" ? { ...rest, title: "Invoice" }
      : rest;
  }
  return v;
};

/** The order of one client for one period (4nr): the start, the end
 * and the days the client chose. Key: its id. */
const SignupOrderBase = z.strictObject({
  id: MarketingOrderId,
  client: MarketingClientId,
  period: MarketingPlanPeriod,
  /** The key of the plan the order was made from, when the client moved
   * the start at payment: what was filed under it is what they pay
   * for. */
  planned: z.string().regex(/^\d{4}-\d\d-\d\d-\d+d$/).optional(),
  tier: text(1, 40),
  /** The service the client picked at sign-up (LEDGER 4lm step 1). */
  service: MarketingSignupService.optional(),
  /** The content package the client picked (1 or 2, LEDGER 4uk): it
   * names the price of a social order (4vf). */
  package: z.union([z.literal(1), z.literal(2)]).optional(),
  lines: z.array(MarketingSignupLine).min(1),
  netFils: Fils,
  grossFils: Fils,
  /** A tier's services, as the intake list knows them (LEDGER 5dq). */
  orderedServices: z.array(MarketingSignupService).optional(),
  state: z.enum(["awaiting-payment", "payment-failed", "paid"]),
  /** The client's yes to the whole brief of this order, and the hash
   * of the brief as shown (5dw). Gone when the brief is reopened. */
  briefYes: z.strictObject({ at: Timestamp, by: text(1, 120),
    hash: z.string().regex(/^[0-9a-f]{64}$/),
    /** The platforms of the form the yes was given to: what this order
     * may connect. Absent when the form was filed from a page. */
    // bound: rule: the platforms of one form
    platforms: z.array(text(1, 40)).max(20).optional() }).optional(),
  /** The monthly ad budget of a paid ads order, as the client last said
   * yes to it (4gr, 4hn). Kept when the brief is reopened. */
  adYes: z.strictObject({ aed: z.number().int().positive(),
    at: Timestamp, by: text(1, 120),
    hash: z.string().regex(/^[0-9a-f]{64}$/) }).optional(),
  session: text(1, 200).optional(),
  paidAt: Timestamp.optional(),
  /** When the work the payment starts was handed to the host: empty on
   * a paid service order means it is still to be handed over. */
  startedAt: Timestamp.optional(),
  /** Money taken that differs from what the order asked, for our team:
   * a page made before a price change, or a second payment (due 0). */
  differs: z.array(z.strictObject({ session: text(1, 200),
    dueFils: Fils, paidFils: Fils })).optional(),
  /** Payment pages closed with the provider when the client changed the
   * plan: money that lands on one opens nothing. */
  closedPages: z.array(text(1, 200)).optional(),
  /** What each payment page was made for: service, tier and package. */
  pages: z.record(text(1, 200), text(1, 300)).optional(),
  /** Money taken for a page that no longer matches the order: kept, and
   * no work starts. `missing`: it starts by itself once nothing is. */
  held: z.strictObject({ session: text(1, 200), amountFils: Fils,
    at: Timestamp, missing: z.boolean(), why: text(1, 4000) }).optional(),
  /** The order that took this one's place when the client changed the
   * period: this one can no longer be paid. */
  replacedBy: MarketingOrderId.optional(),
  invoice: text(1, 60).optional(),
  /** The payment provider's invoice, kept after a paid event so the
   * client page and the operator can open it. */
  providerInvoice: z.strictObject({
    id: boundedText(1, 100, "id"), url: boundedText(1, MARKETING_URL_CHARS,
      "url").optional() }).optional(),
  notices: z.array(z.strictObject({
<<<<<<< HEAD
    kind: z.enum(["paid", "payment-failed", "held"]), text: text(1, 300),
||||||| merged common ancestors
    kind: z.enum(["paid", "payment-failed"]), text: text(1, 300),
=======
    kind: z.enum(["paid", "payment-failed", "card-declined"]),
    text: text(1, 300),
>>>>>>> origin/claude/w-fourth-join
    at: Timestamp })),
  createdAt: Timestamp,
});
/** The credit of the study fee that once was (LEDGER 5dq): a record
 * that holds it still reads, without it. */
const dropOld = (v: unknown) => {
  const read = dropVat(v);
  if (!read || typeof read !== "object") return read;
  const { creditFils: _a, creditFrom: _b, creditedTo: _c, ...rest } =
    read as Record<string, unknown>;
  return rest;
};

export const MarketingSignupOrder = z.preprocess(dropOld,
  SignupOrderBase.superRefine((o, ctx) => {
  const net = o.lines.reduce((a, l) => a + l.netFils, 0);
  if (net !== o.netFils) {
    ctx.addIssue({ code: "custom", path: ["netFils"],
      message: "the net is the sum of the lines" });
  }
  if (o.netFils !== o.grossFils) {
    ctx.addIssue({ code: "custom", path: ["grossFils"],
      message: "the gross is the net: nothing is added to the price" });
  }
}));
export type MarketingSignupOrder = z.infer<typeof MarketingSignupOrder>;

/** What the provider reported once; written once, so the same event
 * id acts once. Key: the provider's event id. */
export const MarketingSignupPayment = z.strictObject({
  id: boundedText(1, 120, "id"),
  client: MarketingClientId,
  order: MarketingOrderId,
  kind: z.enum(["paid", "declined", "failed", "expired"]),
  amountFils: Fils,
  at: Timestamp,
});
export type MarketingSignupPayment =
  z.infer<typeof MarketingSignupPayment>;

const Party = z.strictObject({
  name: text(1, 200), address: text(1, 300).optional(),
  contact: text(1, 200).optional(),
  commercialRegistration: text(1, 60).optional(),
  licence: text(1, 80).optional(),
  nameAr: text(1, 200).optional(),
  taxNumber: text(1, 40).optional(),
});

/** An invoice of a paid order. Key: its number, which the Store
 * issues once for an issuer and a year across all clients. */
const SignupInvoiceBase = z.strictObject({
  number: text(1, 80),
  client: MarketingClientId,
  order: MarketingOrderId,
  issuedOn: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  supplier: Party.extend({ issuer: boundedText(1, 63, "standard"),
    placeholder: z.boolean() }),
  customer: Party,
  lines: z.array(MarketingSignupLine).min(1),
  netFils: Fils,
  grossFils: Fils,
  currency: z.literal("AED"),
  title: z.literal("Invoice"),
});
export const MarketingSignupInvoice = z.preprocess(dropOld,
  SignupInvoiceBase);
export type MarketingSignupInvoice =
  z.infer<typeof MarketingSignupInvoice>;

/** Who signed up: the business as written, and the address its
 * owner proved. Key: the client. */
export const MarketingSignupAccount = z.strictObject({
  client: MarketingClientId,
  business: text(2, 120),
  email: boundedText(3, 254, "standard"),
  /** The owner's mobile number, +971 5xxxxxxxx: sign-up requires it
   * (LEDGER 4bs). Optional only so an older record still reads. */
  mobile: z.string().regex(/^\+9715\d{8}$/).optional(),
  createdAt: Timestamp,
});
export type MarketingSignupAccount =
  z.infer<typeof MarketingSignupAccount>;

/** The one key an order's work is filed and paid under. */
export const marketingOrderPlanKey = (o: { planned?: string | undefined;
  period: unknown }): string => o.planned
  ?? marketingPeriodKey(o.period as MarketingPlanPeriod);
