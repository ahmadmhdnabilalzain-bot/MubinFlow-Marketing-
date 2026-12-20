// A support entry (LEDGER 4rm): a complaint or a related matter sent
// from the support page or the mobile app, by a signed-in client or by
// a visitor with an e-mail address. It is filed once, with the seat the
// matter is routed to (LEDGER 4rd); no person sits in the loop.
import { z } from "zod";
import { Lang, Timestamp, text } from "./primitives";
import { MarketingClientId } from "./marketing-product-ids";

export const MARKETING_SUPPORT_TOPICS =
  ["complaint", "payment", "delivery", "account", "other"] as const;
export const MarketingSupportTopic = z.enum(MARKETING_SUPPORT_TOPICS);
export type MarketingSupportTopic = z.infer<typeof MarketingSupportTopic>;

/** One entry. Key: its `id`. Written once; `state` is the only part
 * that changes, and only the seat it is routed to changes it. */
export const MarketingSupportEntry = z.strictObject({
  id: z.string().regex(/^sp-[a-z0-9][a-z0-9-]{0,60}$/),
  /** The client it is filed under: the signed-in client, or the
   * operator's own for a visitor with none. */
  client: MarketingClientId,
  signedIn: z.boolean(),
  topic: MarketingSupportTopic,
  email: z.email().max(200),
  /** The order it is about, when the sender named one. */
  order: text(1, 80).optional(),
  message: text(1, 2000),
  lang: Lang,
  at: Timestamp,
  /** The senior agent the matter is routed to, and the next one up
   * when that seat doubts or disagrees. */
  seat: z.string().regex(/^[a-z][a-z0-9-]{1,40}$/),
  escalatesTo: z.string().regex(/^[a-z][a-z0-9-]{1,40}$/),
  state: z.enum(["open", "closed"]),
});
export type MarketingSupportEntry = z.infer<typeof MarketingSupportEntry>;
