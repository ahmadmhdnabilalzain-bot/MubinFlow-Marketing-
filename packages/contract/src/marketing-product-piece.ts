// A piece (one deliverable slot), its reservation and the operator's
// answer when a further attempt is refused.
import { z } from "zod";
import { IsoDate, Money, Timestamp, text } from "./primitives";
import { MarketingId } from "./marketing-id";
import { MarketingPeriod } from "./marketing-fields";
import {
  MarketingClientId,
  MarketingContentKind,
  MarketingMediaStep,
  MarketingOperatorRelease,
  MarketingPositiveMoney,
  MarketingSignedMoney,
  MarketingSigner,
  MarketingStepId,
  MarketingUsdMicros,
} from "./marketing-product-ids";

type Ctx = z.RefinementCtx;
const fail = (ctx: Ctx, path: (string | number)[], message: string) =>
  ctx.addIssue({ code: "custom", path, message });

/** A step declared before the first paid call, with its estimate. */
const Step = z.strictObject({
  id: MarketingStepId,
  kind: MarketingMediaStep,
  provider: text(1, 60),
  estimate: MarketingUsdMicros,
});

/** Where a piece stands. */
export const MarketingPieceState = z.enum([
  "planned", "reserved", "in-production", "ready", "approved",
  "scheduled", "published", "dropped", "settled",
]);

/** One deliverable slot of the plan. Key: its id. A piece with a job
 * or a cost and no declared step is refused. */
export const MarketingPiece = z.strictObject({
  id: MarketingId,
  client: MarketingClientId,
  period: MarketingPeriod,
  kind: MarketingContentKind,
  state: MarketingPieceState,
  steps: z.array(Step),
  jobs: z.array(MarketingId),
  estimate: MarketingUsdMicros,
  price: Money,
  actualCost: MarketingUsdMicros,
  operatorRelease: MarketingOperatorRelease.optional(),
}).superRefine((p, ctx) => {
  if ((p.jobs.length > 0 || p.actualCost > 0) && p.steps.length === 0) {
    fail(ctx, ["steps"], "steps are declared before the first paid call");
  }
  if (new Set(p.steps.map((s) => s.id)).size !== p.steps.length) {
    fail(ctx, ["steps"], "one declaration for each step id");
  }
  if (p.actualCost > 2 * p.estimate && !p.operatorRelease) {
    fail(ctx, ["actualCost"],
      "a piece past twice its estimate needs the operator's release");
  }
  if (p.operatorRelease && p.operatorRelease.piece !== p.id) {
    fail(ctx, ["operatorRelease", "piece"], "the release names this piece");
  }
});
export type MarketingPiece = z.infer<typeof MarketingPiece>;

/** A piece's estimate and its price, reserved at plan approval. The
 * piece is named by id. Key: the piece. */
export const MarketingPieceReservation = z.strictObject({
  piece: MarketingId,
  client: MarketingClientId,
  period: MarketingPeriod,
  planApproval: MarketingId,
  estimate: MarketingUsdMicros,
  reservedPrice: Money,
  actualCost: MarketingUsdMicros,
  operatorRelease: MarketingOperatorRelease.optional(),
  reservedAt: Timestamp,
}).superRefine((p, ctx) => {
  if (p.actualCost > 2 * p.estimate && !p.operatorRelease) {
    fail(ctx, ["actualCost"],
      "a piece past twice its estimate needs the operator's release");
  }
  if (p.operatorRelease && p.operatorRelease.piece !== p.piece) {
    fail(ctx, ["operatorRelease", "piece"], "the release names this piece");
  }
});
export type MarketingPieceReservation =
  z.infer<typeof MarketingPieceReservation>;

/** What was refused. */
export const MarketingRefusal = z.enum([
  "third-attempt", "undeclared-step", "past-ceiling",
]);

/** The operator's answer to a refused attempt. A refused attempt is
 * recorded here, never as a media job. Key: its id. */
export const MarketingAttemptDecision = z.strictObject({
  id: MarketingId,
  client: MarketingClientId,
  piece: MarketingId,
  step: MarketingStepId,
  refused: MarketingRefusal,
  why: text(1, 300),
  choice: z.enum(["allow-one", "make-another-way", "drop"]),
  by: MarketingSigner,
  at: Timestamp,
}).refine((d) => d.by.role === "operator",
  { message: "the operator decides", path: ["by", "role"] });
export type MarketingAttemptDecision =
  z.infer<typeof MarketingAttemptDecision>;


/** What a piece came to when it was settled: the actual cost, the
 * price and the margin, which may be negative. Key: the piece. */
export const MarketingPieceSettlement = z.strictObject({
  piece: MarketingId,
  client: MarketingClientId,
  period: MarketingPeriod,
  actualCost: Money,
  price: Money,
  margin: MarketingSignedMoney,
  settledAt: Timestamp,
}).superRefine((s, ctx) => {
  const want = Math.round((Number(s.price) - Number(s.actualCost)) * 100);
  if (Math.round(Number(s.margin) * 100) !== want) {
    fail(ctx, ["margin"], "the margin is the price less the actual cost");
  }
});
export type MarketingPieceSettlement =
  z.infer<typeof MarketingPieceSettlement>;

const Dropped = {
  piece: MarketingId,
  client: MarketingClientId,
  by: MarketingSigner,
  at: Timestamp,
};

/** What the operator chose for a piece dropped after the client paid,
 * and what it led to: a replacement piece, or a refund. Key: the
 * piece. */
export const MarketingDroppedPieceDecision = z.discriminatedUnion("choice", [
  z.strictObject({
    ...Dropped, choice: z.literal("replace"), replacement: MarketingId,
  }),
  z.strictObject({
    ...Dropped, choice: z.literal("refund"), charge: MarketingId,
    refundAmount: MarketingPositiveMoney,
  }),
]).superRefine((d, ctx) => {
  if (d.by.role !== "operator") {
    fail(ctx, ["by", "role"], "the operator chooses");
  }
});
export type MarketingDroppedPieceDecision =
  z.infer<typeof MarketingDroppedPieceDecision>;
