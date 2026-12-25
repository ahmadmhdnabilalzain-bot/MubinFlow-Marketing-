// A standalone service bought on its own (website, logo, company
// profile and kit), paid in full before work starts (LEDGER 4dw, 4ea).
// The record keeps counts and prices the client may see, never cost
// or any cost-based figure (4bh, 4ml).
import { z } from "zod";
import { IsoDate, Money, Timestamp, text } from "./primitives";
import { MarketingId } from "./marketing-id";
import { MARKETING_REVISION_ROUNDS, MarketingJobNumber }
  from "./marketing-product-job";
import {
  MarketingClientId, MarketingHash, MarketingPositiveMoney,
  MarketingSigner,
} from "./marketing-product-ids";
import { MARKETING_RUNAWAY_ITEMS } from "./marketing-bounds";

/** The three services sold alone. */
export const MarketingServiceRoute = z.enum(
  ["website", "logo", "profile"]);
export type MarketingServiceRoute = z.infer<typeof MarketingServiceRoute>;

/** Where an order stands. */
export const MarketingServiceOrderState = z.enum(
  ["inquiry", "estimated", "paid", "working", "delivered", "closed"]);
export type MarketingServiceOrderState =
  z.infer<typeof MarketingServiceOrderState>;

const Line = z.strictObject({
  label: text(1, 80),
  count: z.number().int().min(1).max(1000),
});

/** The estimate as the client sees it: counts and prices only. */
export const MarketingServiceEstimate = z.strictObject({
  sheetDate: IsoDate,
  rateDate: IsoDate,
  /** What the client pays: the work and the rounds line together. */
  /** 0.00 only on a practice order (5ca): no price is set yet. */
  price: Money,
  roundsSold: z.literal(MARKETING_REVISION_ROUNDS),
  /** The rounds line, shown apart and included in `price`, only when
   * the owner has set one (4ml): it is never worked out from cost. */
  roundsPrice: MarketingPositiveMoney.optional(),
  lines: z.array(Line).min(1).max(MARKETING_RUNAWAY_ITEMS),
});

/** The terms the client owner accepted before paying. */
export const MarketingServiceTerms = z.strictObject({
  version: text(1, 40),
  wordingHash: MarketingHash,
  by: MarketingSigner,
  at: Timestamp,
}).refine((t) => t.by.role === "client-owner",
  { message: "the client owner accepts", path: ["by", "role"] });

/** Work beyond the estimate, priced and paid before it starts. */
export const MarketingServiceChange = z.strictObject({
  id: MarketingId,
  reason: text(1, 300),
  price: MarketingPositiveMoney,
  requestedAt: Timestamp,
  charge: MarketingId.optional(),
});
export type MarketingServiceChange =
  z.infer<typeof MarketingServiceChange>;

/** One order of a service. Key: its id. */
export const MarketingServiceOrder = z.strictObject({
  id: MarketingId,
  client: MarketingClientId,
  /** The job this order is, and its title (LEDGER 4ki). */
  jobNumber: MarketingJobNumber.optional(),
  title: text(1, 80).optional(),
  /** The most the job's paid calls may cost, in US dollars. The usage
   * gateway reads it (LEDGER 4la); `order-file/cap.json` mirrors it. */
  capUsd: z.number().min(0).optional(),
  route: MarketingServiceRoute,
  state: MarketingServiceOrderState,
  /** Names the stored inquiry (the first part of the client brief). */
  inquiry: text(1, 200),
  estimate: MarketingServiceEstimate.optional(),
  terms: MarketingServiceTerms.optional(),
  charge: MarketingId.optional(),
  paidAt: Timestamp.optional(),
  roundsUsed: z.number().int().min(0).max(MARKETING_REVISION_ROUNDS)
    .default(0),
  changes: z.array(MarketingServiceChange).default([]),
  openedAt: Timestamp,
  /** A dry run's order made while no price is set (5ca). */
  practice: z.literal(true).optional(),
}).superRefine((o, ctx) => {
  const bad = (path: string[], message: string) =>
    ctx.addIssue({ code: "custom", path, message });
  const priced = o.state !== "inquiry";
  if (priced && !o.estimate) bad(["estimate"], "an estimate is held");
  if (!priced && o.estimate) bad(["state"], "an estimate moves the state");
  const paid = !["inquiry", "estimated"].includes(o.state);
  const zero = !!o.estimate && Number(o.estimate.price) === 0;
  if (zero && !o.practice) {
    bad(["estimate", "price"], "only a practice order is at 0");
  }
  // a practice order at 0 is paid with no charge: none was made
  if (paid && ((!o.charge && !zero) || !o.paidAt)) {
    bad(["charge"], "a paid order holds its charge and date");
  }
  if (!paid && o.paidAt) bad(["paidAt"], "an unpaid order has no paid date");
  if ((paid || o.charge) && !o.terms) {
    bad(["terms"], "terms are accepted before any charge");
  }
  if (o.state === "inquiry" && o.charge) {
    bad(["charge"], "an inquiry holds no charge");
  }
  if (o.estimate?.roundsPrice !== undefined
    && Number(o.estimate.roundsPrice) >= Number(o.estimate.price)) {
    bad(["estimate", "roundsPrice"], "the rounds line is part of the price");
  }
});
export type MarketingServiceOrder = z.infer<typeof MarketingServiceOrder>;

/** What the client chose and asked for, sealed the moment the order is
 * paid (LEDGER 4no, 4ea). The order chat is the proof: the route, the
 * inquiry it names, the estimate's lines and the price, as they stood
 * when the card was charged, with the hash of them. Key: the order.
 * Never changed and never removed (the store keeps it create-only);
 * delivery is checked against this record. */
export const MarketingPaidRequest = z.strictObject({
  order: MarketingId,
  client: MarketingClientId,
  route: MarketingServiceRoute,
  inquiry: text(1, 200),
  lines: z.array(Line).min(1).max(MARKETING_RUNAWAY_ITEMS),
  price: MarketingPositiveMoney,
  charge: MarketingId,
  termsHash: MarketingHash,
  paidAt: Timestamp,
  sha256: MarketingHash,
});
export type MarketingPaidRequest = z.infer<typeof MarketingPaidRequest>;
