// What a client's shop and booking page keep (site-shop, site-booking):
// one record for each order and each booking, under the client, so
// neither is lost when the server restarts. Nothing of a card is here.
import { z } from "zod";
import { MarketingClientId } from "./marketing-product-ids";

const Id = z.string().regex(/^[A-Za-z0-9][A-Za-z0-9._-]{0,79}$/);
const Words = z.string().min(1);
const Fils = z.number().int().min(0);
const Ms = z.number().int().min(0);

export const MarketingShopOrder = z.strictObject({
  client: MarketingClientId,
  id: Id,
  lines: z.array(z.strictObject({ productId: Words,
    qty: z.number().int().min(1), unitFils: Fils })).min(1),
  deliveryFils: Fils,
  totalFils: Fils,
  buyer: z.strictObject({ name: Words, phone: Words,
    email: Words.optional(), emirate: Words, address: Words }),
  merchantRef: Words,
  state: z.enum(["awaiting-payment", "paid", "fulfilled",
    "refund-requested", "refunded", "cancelled"]),
  payment: z.literal("on-delivery").optional(),
  /** The buyer's link or the client's word; without it, it lapses. */
  confirmedAt: z.string().optional(),
  confirmKey: Words.optional(),
  from: Words.optional(),
  cancelledBy: z.enum(["shop", "lapsed"]).optional(),
  payRef: Words.optional(),
  payUrl: Words.optional(),
  placedAt: z.string(),
  paidAt: z.string().optional(),
  deliveredAt: z.string().optional(),
  /** The cancelled order's stock has been put back. */
  stockReleased: z.boolean().optional(),
});
export type MarketingShopOrder = z.infer<typeof MarketingShopOrder>;

export const MarketingSiteBooking = z.strictObject({
  client: MarketingClientId,
  id: Id,
  token: Words,
  start: Ms,
  end: Ms,
  name: Words,
  contact: Words,
  lang: z.enum(["en", "ar"]),
  status: z.enum(["confirmed", "held", "cancelled"]),
  calendarId: Words.optional(),
  /** Events of an earlier time still to be taken off the calendar. */
  stale: z.array(Words).optional(),
  confirmedAt: z.string().optional(),
  confirmKey: Words.optional(),
  from: Words.optional(),
  madeAt: Ms.optional(),
  changes: z.number().int().min(0).optional(),
  /** Cancellation asked while a calendar did not answer. */
  cancelAsked: z.boolean().optional(),
  /** Something in the client's calendar lies over this booking, and
   * whether they chose to keep it. */
  overlap: z.boolean().optional(),
  keepAnyway: z.boolean().optional(),
});
export type MarketingSiteBooking = z.infer<typeof MarketingSiteBooking>;

/** The times a client's bookings hold, in one record, so that taking
 * one is a single write over the version read. */
export const MarketingBookingHolds = z.strictObject({
  client: MarketingClientId,
  id: z.literal("holds"),
  holds: z.array(z.strictObject({ id: Id, start: Ms, end: Ms })),
});
export type MarketingBookingHolds = z.infer<typeof MarketingBookingHolds>;

/** What a client's shop has taken from their stock, in one record. */
export const MarketingStockLedger = z.strictObject({
  client: MarketingClientId,
  id: z.literal("stock"),
  stated: z.record(z.string(), z.number().int().min(0)),
  taken: z.array(z.strictObject({ order: Id, productId: Words,
    qty: z.number().int().min(1), gone: z.boolean().optional(),
    by: Words.optional() })),
});
export type MarketingStockLedger = z.infer<typeof MarketingStockLedger>;
