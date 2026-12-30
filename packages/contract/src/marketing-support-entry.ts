// A support entry (LEDGER 4rm): a complaint or a related matter sent
// from the support page or the mobile app, by a signed-in client or by
// a visitor with an e-mail address. It is filed once, with the seat the
// matter is routed to (LEDGER 4rd); no person sits in the loop.
import { z } from "zod";
import { Lang, Timestamp, said, text } from "./primitives";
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
  // bound: standard: RFC 5321
  email: z.email().max(254),
  /** The order it is about, when the sender named one. */
  order: text(1, 80).optional(),
  /** The help ticket raised with it, closed with it. */
  ticket: text(1, 80).optional(),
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

/** Words that may go to a client: the very words the passing seat
 * passed, their sha-256, who passed them, and the client's language.
 * What is sent is read from here and checked against the hash. */
export const MarketingPassedWords = z.strictObject({ lang: Lang,
  en: said(1, 1200), ar: said(1, 1200),
  hash: z.string().regex(/^[0-9a-f]{64}$/), by: Seat,
  /** The owner's decision whose draft these words replace. */
  decision: text(1, 80).optional() });

/** One round of a seat on an entry (LEDGER 4rm, 4qp). Key: entry and
 * round. Written once. `answered`: the reply is queued for the client.
 * `escalated`: the seat could not settle it and the next one has it.
 * `held`: the last seat could not settle it; a holding line is queued.
 * `owner`: the last seat could not settle it, so it needs a decision of
 * the owner (money or an exception): the client got the seat's draft and
 * the line about management; the matter is in the owner's queue.
 * `deferred`: the reply was refused over its spend cap (try later). */
export const MarketingSupportReply = z.strictObject({
  id: z.string().regex(
    /^sp-[a-z0-9][a-z0-9-]{0,60}\/([rc][1-9]|s[1-9]-\d{1,4})$/),
  entry: z.string().regex(/^sp-[a-z0-9][a-z0-9-]{0,60}$/),
  client: MarketingClientId,
  round: z.number().int().min(1).max(9),
  seat: Seat,
  outcome: z.enum(["answered", "escalated", "held", "deferred", "owner"]),
  /** `deferred`: not tried again before this instant: refused over its
   * spend cap (id ends in `/c<n>`), or the seat gave nothing usable
   * (`/s<round>-<n>`). */
  until: Timestamp.optional(),
  /** The queued message, when one was queued. */
  message: text(1, 120).optional(),
  /** The draft of a matter passed up, as put to the passing seat. It
   * marks that a reply waits; nothing is ever sent from it. */
  waits: z.strictObject({ en: text(1, 1200), ar: text(1, 1200) })
    .optional(),
  passed: MarketingPassedWords.optional(),
  at: Timestamp,
}).superRefine((r, ctx) => {
  if ((r.outcome === "deferred") !== (r.until !== undefined)) {
    ctx.addIssue({ code: "custom", path: ["until"],
      message: "a deferred reply, and only that, names when it is retried" });
  }
});
export type MarketingSupportReply = z.infer<typeof MarketingSupportReply>;

/** A matter that needs the owner's decision (LEDGER 4td, 4rm): a
 * refund, a change of price or an exception. Filed by the last seat;
 * the client has been told it needs management. Key: its id. */
export const MarketingOwnerDecision = z.strictObject({
  id: z.string().regex(/^od-sp-[a-z0-9][a-z0-9-]{0,60}$/),
  entry: z.string().regex(/^sp-[a-z0-9][a-z0-9-]{0,60}$/),
  client: MarketingClientId,
  topic: MarketingSupportTopic,
  /** What the client wrote, and the seat's draft as the client read it. */
  message: text(1, 2000),
  draft: z.strictObject({ en: text(1, 1200), ar: text(1, 1200) }),
  /** The working days the client was told to wait for an answer. */
  promisedDays: z.number().int().min(1),
  at: Timestamp,
  state: z.enum(["open", "decided"]),
});
export type MarketingOwnerDecision = z.infer<typeof MarketingOwnerDecision>;

/** The owner's typed answer to a decision (LEDGER 4td): approve,
 * decline, or a reply in the owner's own words. It is the log: who
 * decided, when, and the words the client was sent. Written once, so a
 * decision is answered once. Key: its id. */
export const MarketingOwnerAnswer = z.strictObject({
  id: z.string().regex(/^oa-sp-[a-z0-9][a-z0-9-]{0,60}$/),
  decision: z.string().regex(/^od-sp-[a-z0-9][a-z0-9-]{0,60}$/),
  entry: z.string().regex(/^sp-[a-z0-9][a-z0-9-]{0,60}$/),
  client: MarketingClientId,
  kind: z.enum(["approve", "decline", "reply"]),
  /** What the client was sent, in both languages. */
  text: z.strictObject({ en: text(1, 1200), ar: text(1, 1200) }),
  by: text(1, 80),
  at: Timestamp,
});
export type MarketingOwnerAnswer = z.infer<typeof MarketingOwnerAnswer>;
