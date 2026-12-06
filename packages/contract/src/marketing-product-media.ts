// A paid media call, and the customer material the module is given.
import { z } from "zod";
import { Id, IsoDate, Timestamp, text } from "./primitives";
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
import {
  MarketingOutputProfile,
  marketingFormatAllowed,
  marketingProfileExcess,
  marketingProfileMissing,
} from "./marketing-product-media-profile";

/** Where a media job stands. */
export const MarketingMediaJobState = z.enum([
  "queued", "running", "succeeded", "accepted", "rejected", "failed",
  "cancelled",
]);

type Job = {
  attempt: number; piece: string; stepId: string; state: string;
  operatorRelease?: { piece: string; step: string } | undefined;
  asked: MarketingOutputProfile; rightSize: MarketingOutputProfile;
  result?: string | undefined; asset?: string | undefined;
  actualCost?: number | undefined;
};
type Ctx = z.RefinementCtx;
const fail = (ctx: Ctx, path: (string | number)[], message: string) =>
  ctx.addIssue({ code: "custom", path, message });

function checkAttempt(j: Job, ctx: Ctx) {
  if (j.attempt >= 3 && !j.operatorRelease) {
    fail(ctx, ["attempt"], "a third attempt needs the operator's release");
  }
  const r = j.operatorRelease;
  if (r && r.piece !== j.piece) {
    fail(ctx, ["operatorRelease", "piece"], "the release names this piece");
  }
  if (r && r.step !== j.stepId) {
    fail(ctx, ["operatorRelease", "step"], "the release names this step");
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
  const charged = j.state === "succeeded" || j.state === "accepted";
  if (charged && !j.result) {
    fail(ctx, ["result"], "a job that succeeded names its result");
  }
  if (charged && j.actualCost === undefined) {
    fail(ctx, ["actualCost"], "a job that succeeded states its cost");
  }
  if ((j.state === "accepted") !== (j.asset !== undefined)) {
    fail(ctx, ["asset"],
      "an accepted job names its asset; no other job has one");
  }
}

/** One paid call that produces or changes media, with its cost. */
export const MarketingMediaJob = z.strictObject({
  id: Id,
  client: MarketingClientId,
  piece: Id,
  step: MarketingMediaStep,
  stepId: MarketingStepId,
  component: text(1, 80),
  kind: MarketingMediaKind,
  provider: text(1, 60),
  model: text(1, 80),
  requestSheet: MarketingFileRef,
  asked: MarketingOutputProfile,
  rightSize: MarketingOutputProfile,
  attempt: z.number().int().min(1),
  operatorRelease: MarketingOperatorRelease.optional(),
  estimate: MarketingUsdMicros,
  actualCost: MarketingUsdMicros.optional(),
  state: MarketingMediaJobState,
  result: MarketingFileRef.optional(),
  asset: Id.optional(),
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

/** A customer's own material, and whether it may be used. */
export const MarketingCustomerMaterial = z.strictObject({
  id: Id,
  client: MarketingClientId,
  kind: z.enum(["testimonial", "customer-content"]),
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
});
export type MarketingCustomerMaterial =
  z.infer<typeof MarketingCustomerMaterial>;
