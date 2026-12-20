// A support entry (LEDGER 4rm): a complaint or a related matter sent
// from the support page or the mobile app, by a signed-in client or by
// a visitor with an e-mail address. It is filed once, with the seat the
// matter is routed to (LEDGER 4rd); no person sits in the loop.
import { z } from "zod";
import { Lang, Timestamp, text } from "./primitives";
import { MarketingClientId } from "./marketing-product-ids";

const Seat = z.string().regex(/^[a-z][a-z0-9-]{1,40}$/);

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
  /** The matter of org/approvals.json, the senior agent that holds it,
   * and the next seat up when that one cannot settle it (none for the
   * final seat). */
  matter: z.string().regex(/^[a-z][a-z0-9-]{1,40}$/),
  seat: Seat,
  escalatesTo: Seat.nullable(),
  /** The copy for the owner's management address (LEDGER 4rt): queued
   * in the outbox, or "no-address" when none is configured. */
  forward: z.enum(["queued", "no-address"]),
  state: z.enum(["open", "closed"]),
});
export type MarketingSupportEntry = z.infer<typeof MarketingSupportEntry>;

/** One round of a seat on an entry (LEDGER 4rm, 4qp). Key: entry and
 * round. Written once. `answered`: the reply is queued for the client.
 * `escalated`: the seat could not settle it and the next one has it.
 * `held`: the last seat could not settle it; a holding line is queued.
 * `deferred`: the reply was refused over its spend cap (try later). */
export const MarketingSupportReply = z.strictObject({
  id: z.string().regex(/^sp-[a-z0-9][a-z0-9-]{0,60}\/[rc][1-9]$/),
  entry: z.string().regex(/^sp-[a-z0-9][a-z0-9-]{0,60}$/),
  client: MarketingClientId,
  round: z.number().int().min(1).max(9),
  seat: Seat,
  outcome: z.enum(["answered", "escalated", "held", "deferred"]),
  /** `deferred`: the reply was refused over its spend cap; not tried
   * again before this instant. Its id ends in `/c<n>`, not `/r<n>`. */
  until: Timestamp.optional(),
  /** The queued message, when one was queued. */
  message: text(1, 120).optional(),
  at: Timestamp,
}).superRefine((r, ctx) => {
  if ((r.outcome === "deferred") !== (r.until !== undefined)) {
    ctx.addIssue({ code: "custom", path: ["until"],
      message: "a deferred reply, and only that, names when it is retried" });
  }
});
export type MarketingSupportReply = z.infer<typeof MarketingSupportReply>;
