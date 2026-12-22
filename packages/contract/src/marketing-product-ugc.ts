// An open UGC request (LEDGER 4nq, 4gb, 4no): the client posts one
// request with its criteria to every matching creator. Its payment is
// held, not taken, while the request is open; a creator's acceptance
// takes it; no acceptance by the deadline lets the hold go. A hold let
// go is not a refund: the money never left the client.
import { z } from "zod";
import { Timestamp, text } from "./primitives";
import { MarketingId } from "./marketing-id";
import {
  MarketingClientId, MarketingPositiveMoney, MarketingSigner,
  marketingData,
} from "./marketing-product-ids";
import { boundedText } from "./marketing-bounds";

/** `open`: held, no creator yet. `accepted`: a creator holds it and
 * the payment is taken. `reopened`: the creator went quiet; open to the
 * others again. `lapsed`: the deadline passed with nobody, hold let go. */
export const MarketingUgcState = z.enum(
  ["open", "accepted", "reopened", "lapsed"]);
export type MarketingUgcState = z.infer<typeof MarketingUgcState>;

const Hold = z.strictObject({
  /** The provider's own reference for the hold. */
  providerRef: boundedText(1, 120, "id"),
  idempotencyKey: boundedText(8, 120, "id"),
  heldAt: Timestamp,
  /** The last day the provider keeps the hold. */
  holdEnds: Timestamp,
  state: z.enum(["held", "captured", "released"]),
});

/** One UGC request. Key: its id. */
export const MarketingUgcRequest = z.strictObject({
  id: MarketingId,
  client: MarketingClientId,
  by: MarketingSigner,
  criteria: marketingData(2000),
  amount: MarketingPositiveMoney,
  state: MarketingUgcState,
  postedAt: Timestamp,
  /** Whole days from a posting to its deadline; kept for a reopening. */
  deadlineDays: z.number().int().min(1).max(30),
  deadline: Timestamp,
  hold: Hold,
  creator: text(1, 80).optional(),
  acceptedAt: Timestamp.optional(),
  /** The creators who went quiet on this request. */
  silent: z.array(text(1, 80)).max(50).default([]),
  /** Set when the deadline passed with the payment taken: the operator
   * finds a creator; the job stays open until delivered (LEDGER 4ea). */
  escalated: z.boolean().default(false),
}).superRefine((r, ctx) => {
  const bad = (path: string[], message: string) =>
    ctx.addIssue({ code: "custom", path, message });
  if (r.by.role !== "client-owner") {
    bad(["by", "role"], "the client owner posts the request");
  }
  if ((r.state === "accepted") !== (r.creator !== undefined
    && r.acceptedAt !== undefined)) {
    bad(["creator"], "an accepted request holds its creator and time");
  }
  if (r.state === "lapsed" && r.hold.state !== "released") {
    bad(["hold", "state"], "a lapsed request has let its hold go");
  }
  if ((r.state === "accepted" || r.state === "reopened")
    && r.hold.state !== "captured") {
    bad(["hold", "state"], "a creator's acceptance has taken the payment");
  }
  if (r.state === "open" && r.hold.state !== "held") {
    bad(["hold", "state"], "an open request holds the payment, untaken");
  }
});
export type MarketingUgcRequest = z.infer<typeof MarketingUgcRequest>;

/** A creator's warning or ban for going quiet after accepting (4gb).
 * Key: the creator and the request. Never changed. */
export const MarketingUgcStrike = z.strictObject({
  creator: text(1, 80),
  request: MarketingId,
  client: MarketingClientId,
  kind: z.enum(["warning", "ban"]),
  at: Timestamp,
});
export type MarketingUgcStrike = z.infer<typeof MarketingUgcStrike>;
