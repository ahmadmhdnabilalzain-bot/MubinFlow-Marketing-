// The rule of the paid request: a request to the Media port is allowed
// only for an asset of a signed generation plan, within that asset's
// estimate and attempts, once the assets it follows are accepted. The
// tool host asks this before any call is paid for; nothing here calls.
import type { MarketingGenerationAsset, MarketingStatus }
  from "@payroll/contract";
import { marketingJobCharged } from "@payroll/contract";
import { marketingRefuse } from "./common";
import type { MarketingRefusal } from "./common";
import type { MarketingAttemptMade } from "./attempts";

/** Every reason a paid request is refused by the plan. */
export const MARKETING_GENERATION_CODES = [
  "no-plan", "plan-not-signed", "over-reserve", "not-in-plan",
  "model-differs", "after-not-accepted", "already-accepted",
  "over-estimate", "attempts-used", "over-total",
] as const;
export type MarketingGenerationCode =
  (typeof MARKETING_GENERATION_CODES)[number];

/** What the rule reads of the Media port's request: the same fields
 * (`MarketingMediaRequest`), no more. */
export type MarketingGenerationRequest = {
  piece: string; stepId: string; model: string;
};

/** What the rule reads of a generation plan. */
export type MarketingGenerationPlanView = {
  status: MarketingStatus;
  assets: readonly MarketingGenerationAsset[];
  total: number;
};

/** The view of a whole generation plan document. */
export function marketingGenerationView(doc: {
  envelope: { status: MarketingStatus };
  body: { assets: readonly MarketingGenerationAsset[];
    total: { total: number } };
}): MarketingGenerationPlanView {
  return { status: doc.envelope.status, assets: doc.body.assets,
    total: doc.body.total.total };
}

/** What the rule judges one request against. */
export type MarketingGenerationFacts = {
  request: MarketingGenerationRequest;
  /** The piece's generation plan, or null when it has none. */
  plan: MarketingGenerationPlanView | null;
  /** What the call would cost, from the Media port's estimate. */
  estimate: number;
  /** Every job of the piece so far, charged or not. */
  history: readonly MarketingAttemptMade[];
  /** The money reserved for the piece (the production plan's piece
   * estimate); the plan's total is within it. */
  reserved?: number;
};

/** The asset the request is for, or why it is refused. */
export type MarketingGenerationAnswer =
  | { ok: true; asset: MarketingGenerationAsset }
  | MarketingRefusal<MarketingGenerationCode>;

const SIGNED: readonly MarketingStatus[] = ["signed-off", "released"];
const COUNTED = ["queued", "running", "succeeded", "accepted", "rejected",
  "failed-charged"];

const no = (code: MarketingGenerationCode, message: string) =>
  marketingRefuse(code, message);

function ofPiece(f: MarketingGenerationFacts) {
  return f.history.filter((j) => j.piece === f.request.piece);
}

function followed(a: MarketingGenerationAsset, f: MarketingGenerationFacts) {
  const mine = ofPiece(f);
  return a.after.filter((id) => !mine.some((j) => j.step === id
    && j.state === "accepted"));
}

function spent(f: MarketingGenerationFacts): number {
  return ofPiece(f).reduce((n, j) => n + (marketingJobCharged(j.state)
    ? j.cost ?? 0 : 0), 0);
}

function attemptsOf(a: MarketingGenerationAsset, f: MarketingGenerationFacts) {
  const mine = ofPiece(f).filter((j) => j.step === a.id);
  return { used: mine.filter((j) => COUNTED.includes(j.state)).length,
    accepted: mine.some((j) => j.state === "accepted") };
}

/** Whether a paid request is allowed by the piece's generation plan. */
export function marketingGenerationAllows(f: MarketingGenerationFacts):
  MarketingGenerationAnswer {
  if (f.plan === null) {
    return no("no-plan", "A paid request needs a generation plan.");
  }
  if (!SIGNED.includes(f.plan.status)) {
    return no("plan-not-signed", "The generation plan is not signed off.");
  }
  if (f.reserved !== undefined && f.plan.total > f.reserved) {
    return no("over-reserve", "The plan's total is above the money "
      + "reserved for the piece.");
  }
  const a = f.plan.assets.find((x) => x.id === f.request.stepId);
  if (!a) return no("not-in-plan", "The plan has no such asset.");
  if (a.model !== f.request.model && a.fallbackModel !== f.request.model) {
    return no("model-differs", "The plan names another model.");
  }
  const open = followed(a, f);
  if (open.length > 0) {
    return no("after-not-accepted", `Not accepted yet: ${open.join(", ")}.`);
  }
  const { used, accepted } = attemptsOf(a, f);
  if (accepted) return no("already-accepted", "The asset is accepted.");
  // The asset's estimate is the worst case: one attempt's cost times
  // the attempts allowed, so one attempt may cost its share of it.
  if (f.estimate * a.attempts > a.estimate) {
    return no("over-estimate", "The call costs more than the asset's "
      + "estimate allows for one attempt.");
  }
  if (used >= a.attempts) {
    return no("attempts-used", "The asset's attempts are used.");
  }
  if (spent(f) + f.estimate > f.plan.total) {
    return no("over-total", "The plan's total would be passed.");
  }
  return { ok: true, asset: a };
}
