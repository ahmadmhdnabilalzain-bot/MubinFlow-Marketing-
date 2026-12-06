// A post: what is to go public, where, when, and where it stands.
import { z } from "zod";
import { Id, Timestamp } from "./primitives";
import { MarketingRef, marketingProse } from "./marketing-fields";
import {
  MarketingClientId,
  MarketingContentKind,
  MarketingFileRef,
  MarketingPlatformId,
  marketingData,
} from "./marketing-product-ids";

/** Where a post stands. */
export const MarketingPostState = z.enum([
  "draft", "ready", "scheduled", "publishing", "public", "failed",
  "removed",
]);
export type MarketingPostState = z.infer<typeof MarketingPostState>;

const PlatformFields = z.strictObject({
  privacy: z.enum(["public", "followers", "private"]).optional(),
  generatedContentLabel: z.boolean().optional(),
  other: z.record(z.string(), z.json()).optional(),
});

/** One post for one platform. */
export const MarketingPost = z.strictObject({
  id: Id,
  client: MarketingClientId,
  platform: MarketingPlatformId,
  kind: MarketingContentKind,
  builtFrom: z.array(MarketingRef).min(1),
  media: z.array(MarketingFileRef),
  words: marketingProse(5000).optional(),
  dueAt: Timestamp,
  state: MarketingPostState,
  platformPostId: marketingData(200).optional(),
  platformFields: PlatformFields,
}).superRefine((p, ctx) => {
  if (p.state === "public" && !p.platformPostId) {
    ctx.addIssue({ code: "custom", path: ["platformPostId"],
      message: "a public post holds the platform's id for it" });
  }
  if (p.state !== "public" && p.state !== "removed" && p.platformPostId) {
    ctx.addIssue({ code: "custom", path: ["platformPostId"],
      message: "only a public or removed post holds the platform's id" });
  }
  if (p.words === undefined && p.media.length === 0) {
    ctx.addIssue({ code: "custom", path: ["words"],
      message: "a post holds words or media" });
  }
});
export type MarketingPost = z.infer<typeof MarketingPost>;
