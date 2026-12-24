// A paid media call, and the customer material the module is given.
import { z } from "zod";
import { MARKETING_RUNAWAY_CHARS, IsoDate, Timestamp, text }
  from "./primitives";
import { MarketingId } from "./marketing-id";
import { MarketingOutputKind } from "./marketing-output-ceilings";
import {
  MarketingClientId,
  MarketingFileRef,
  MarketingMediaKind,
  MarketingMediaStep,
  MarketingOperatorRelease,
  MarketingStepId,
  MarketingUsdMicros,
  marketingData,
} from "./marketing-product-ids";
import { MarketingRefusal } from "./marketing-product-piece";

import {
  MarketingOutputProfile,
  marketingFormatAllowed,
  marketingProfileExcess,
  marketingProfileMissing,
} from "./marketing-product-media-profile";
import { boundedText } from "./marketing-bounds";

/** Where a media job stands. */
export const MarketingMediaJobState = z.enum([
  "queued", "running", "succeeded", "accepted", "rejected",
  "failed-charged", "failed", "refused", "cancelled",
]);

/** The states of a job whose provider charged the operator. A job in
 * `failed`, `refused` or `cancelled` was not charged. */
export const MARKETING_CHARGED_JOB_STATES = [
  "succeeded", "accepted", "rejected", "failed-charged",
] as const;

/** Whether a job in this state was charged. */
export function marketingJobCharged(state: string): boolean {
  return (MARKETING_CHARGED_JOB_STATES as readonly string[])
    .includes(state);
}

const UNCHARGED = ["failed", "refused", "cancelled"];

/** What allowed a job beyond the rules: the operator's release, or the
 * operator's attempt decision by id; at most one of each. */
export const MarketingJobVia = z.strictObject({
  release: MarketingOperatorRelease.optional(),
  decision: MarketingId.optional(),
}).refine((v) => v.release !== undefined || v.decision !== undefined,
  { message: "a release or a decision" });

type Job = {
  attempt: number; piece: string; stepId: string; state: string;
  via?: { release?: { piece: string; step: string } | undefined;
    decision?: string | undefined } | undefined;
  beyondRules?: string[] | undefined;
  asked: MarketingOutputProfile; rightSize: MarketingOutputProfile;
  result?: string | undefined; asset?: string | undefined;
  actualCost?: number | undefined;
};
type Ctx = z.RefinementCtx;
const fail = (ctx: Ctx, path: (string | number)[], message: string) =>
  ctx.addIssue({ code: "custom", path, message });

function checkAttempt(j: Job, ctx: Ctx) {
  // a third attempt is a free render under a release, or a job stored
  // before 4k's limit: both must still read
  const needs = j.attempt >= 3 || (j.beyondRules ?? []).length > 0;
  if (needs && !j.via) {
    fail(ctx, ["via"],
      "a job beyond the rules carries the operator's release or decision");
  }
  const r = j.via?.release;
  if (r && r.piece !== j.piece) {
    fail(ctx, ["via", "release", "piece"], "the release names this piece");
  }
  if (r && r.step !== j.stepId) {
    fail(ctx, ["via", "release", "step"], "the release names this step");
  }
}

function checkProfile(j: Job, ctx: Ctx) {
  for (const dim of marketingProfileExcess(j.asked, j.rightSize)) {
    fail(ctx, ["asked", ...dim.split(".")],
      "the profile asked is above the right size");
  }
  for (const dim of marketingProfileMissing(j.asked, j.rightSize)) {
    fail(ctx, ["asked", ...dim.split(".")],
      "the profile asked states every dimension the right size states");
  }
  if (!marketingFormatAllowed(j.asked, j.rightSize)) {
    fail(ctx, ["asked", "format"], "the right size does not allow it");
  }
}

function checkState(j: Job, ctx: Ctx) {
  const charged = marketingJobCharged(j.state);
  const delivered = ["succeeded", "accepted", "rejected"]
    .includes(j.state);
  if (delivered && !j.result) {
    fail(ctx, ["result"], "a job that delivered names its result");
  }
  if (charged && j.actualCost === undefined) {
    fail(ctx, ["actualCost"], "a charged job states its cost");
  }
  if (UNCHARGED.includes(j.state) && (j.actualCost ?? 0) > 0) {
    fail(ctx, ["actualCost"], "a job that was not charged costs nothing");
  }
  if ((j.state === "accepted") !== (j.asset !== undefined)) {
    fail(ctx, ["asset"],
      "an accepted job names its asset; no other job has one");
  }
}

/** How a job's size was worked out (4i): where the piece will show,
 * the ceiling each place stated or did not, and the size asked before
 * it was held to them. The size made is the job's `rightSize`. */
export const MarketingJobSizing = z.strictObject({
  destinations: z.array(z.strictObject({
    // bound: id
    platform: z.string().min(1).max(40), kind: MarketingOutputKind,
  })).min(1),
  uses: z.array(z.strictObject({
    // bound: id: a platform id
    platform: z.string().min(1).max(40), kind: MarketingOutputKind,
    use: z.enum(["stated", "none"]), note: z.string()
      .max(MARKETING_RUNAWAY_CHARS),
    source: z.httpUrl().optional(), read: IsoDate.optional(),
  })),
  requested: z.strictObject({
    width: z.number().int().min(1).optional(),
    height: z.number().int().min(1).optional(),
    frameRate: z.number().positive().optional(),
    bitRateKbps: z.number().int().min(1).optional(),
  }),
});
export type MarketingJobSizing = z.infer<typeof MarketingJobSizing>;

/** One paid call that produces or changes media, with its cost. */
export const MarketingMediaJob = z.strictObject({
  id: MarketingId,
  client: MarketingClientId,
  piece: MarketingId,
  step: MarketingMediaStep,
  stepId: MarketingStepId,
  component: text(1, 80),
  kind: MarketingMediaKind,
  provider: boundedText(1, 60, "id"),
  model: boundedText(1, 80, "id"),
  requestSheet: MarketingFileRef,
  asked: MarketingOutputProfile,
  rightSize: MarketingOutputProfile,
  sizing: MarketingJobSizing.optional(),
  attempt: z.number().int().min(1),
  task: MarketingId.optional(),
  via: MarketingJobVia.optional(),
  beyondRules: z.array(MarketingRefusal).optional(),
  estimate: MarketingUsdMicros,
  actualCost: MarketingUsdMicros.optional(),
  state: MarketingMediaJobState,
  result: MarketingFileRef.optional(),
  asset: MarketingId.optional(),
  createdAt: Timestamp,
}).superRefine((j, ctx) => {
  checkAttempt(j, ctx);
  checkProfile(j, ctx);
  checkState(j, ctx);
});
export type MarketingMediaJob = z.infer<typeof MarketingMediaJob>;

/** The permission a customer gave for their own material. */
export const MarketingMaterialPermission = z.strictObject({
  personData: marketingData(120),
  how: z.enum(["written", "message", "form", "recorded-spoken"]),
  at: IsoDate,
  uses: z.array(z.enum(["organic", "paid", "website", "print"])).min(1),
  evidence: MarketingFileRef,
});

/** What a document the client attached at set-up is. */
export const MarketingDocumentPurpose = z.enum([
  "profile", "price-list", "brand-book", "licence", "catalogue",
]);

/** A customer's own material, and whether it may be used. */
export const MarketingCustomerMaterial = z.strictObject({
  id: MarketingId,
  client: MarketingClientId,
  kind: z.enum(["testimonial", "customer-content", "client-document"]),
  purpose: MarketingDocumentPurpose.optional(),
  file: MarketingFileRef,
  textData: marketingData(2000).optional(),
  givenBy: z.enum(["client", "customer"]),
  receivedOn: IsoDate,
  permission: MarketingMaterialPermission.optional(),
  usable: z.boolean(),
}).superRefine((m, ctx) => {
  if (m.usable && !m.permission) {
    ctx.addIssue({ code: "custom", path: ["usable"],
      message: "material with no permission is not usable" });
  }
  const doc = m.kind === "client-document";
  if (doc !== (m.purpose !== undefined)) {
    ctx.addIssue({ code: "custom", path: ["purpose"],
      message: "a client document has a purpose; nothing else does" });
  }
  if (doc && m.usable) {
    ctx.addIssue({ code: "custom", path: ["usable"],
      message: "a client document is never usable in public" });
  }
  if (doc && m.givenBy !== "client") {
    ctx.addIssue({ code: "custom", path: ["givenBy"],
      message: "the client gives its own documents" });
  }
});
export type MarketingCustomerMaterial =
  z.infer<typeof MarketingCustomerMaterial>;
