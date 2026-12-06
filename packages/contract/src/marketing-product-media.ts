// A paid media call, and the customer material the module is given.
import { z } from "zod";
import { Id, IsoDate, Timestamp, text } from "./primitives";
import {
  MarketingClientId,
  MarketingFileRef,
  MarketingMediaKind,
  MarketingUsdMicros,
  marketingData,
} from "./marketing-product-ids";
import {
  MarketingOutputProfile,
  marketingProfileExcess,
} from "./marketing-product-media-profile";

/** One kind of paid call inside a piece. */
export const MarketingMediaStep = z.enum([
  "generate", "edit", "extend", "upscale", "repair", "test-line",
  "train-reference",
]);
export type MarketingMediaStep = z.infer<typeof MarketingMediaStep>;

/** Where a media job stands. */
export const MarketingMediaJobState = z.enum([
  "queued", "running", "succeeded", "accepted", "rejected", "failed",
  "refused", "cancelled",
]);

/** One paid call that produces or changes media, with its cost. */
export const MarketingMediaJob = z.strictObject({
  id: Id,
  client: MarketingClientId,
  piece: Id,
  step: MarketingMediaStep,
  component: text(1, 80),
  kind: MarketingMediaKind,
  provider: text(1, 60),
  model: text(1, 80),
  requestSheet: MarketingFileRef,
  asked: MarketingOutputProfile,
  rightSize: MarketingOutputProfile,
  attempt: z.number().int().min(1),
  operatorRelease: Id.optional(),
  estimate: MarketingUsdMicros,
  actualCost: MarketingUsdMicros.optional(),
  state: MarketingMediaJobState,
  result: MarketingFileRef.optional(),
  asset: Id.optional(),
  createdAt: Timestamp,
}).superRefine((j, ctx) => {
  if (j.attempt >= 3 && !j.operatorRelease) {
    ctx.addIssue({ code: "custom", path: ["attempt"],
      message: "a third attempt needs the operator's release" });
  }
  for (const dim of marketingProfileExcess(j.asked, j.rightSize)) {
    ctx.addIssue({ code: "custom", path: ["asked", ...dim.split(".")],
      message: "the profile asked is above the right size" });
  }
  const kept = j.state === "succeeded" || j.state === "accepted";
  if (kept && !j.result) {
    ctx.addIssue({ code: "custom", path: ["result"],
      message: "a job that succeeded names its result" });
  }
  if ((j.state === "accepted") !== (j.asset !== undefined)) {
    ctx.addIssue({ code: "custom", path: ["asset"],
      message: "an accepted job names its asset; no other job has one" });
  }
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
