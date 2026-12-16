import { z } from "zod";
import { IsoDate, text } from "./primitives";
import { marketingProse, marketingTable } from "./marketing-fields";
import { marketingArtifact } from "./marketing-envelope";
import { marketingAlternatives } from "./marketing-alternatives";
import { requireBuiltFrom } from "./marketing-attention-case";
import { MarketingStepId, marketingData } from "./marketing-product-ids";

/** The kinds of visual a website needs. */
export const MARKETING_VISUAL_KINDS = ["image", "scene-3d",
  "graphic"] as const;
/** Who makes a visual. */
export const MARKETING_VISUAL_MAKERS = ["generation-specialist",
  "blender", "graphic-designer"] as const;

/** One visual of the site: where it sits, who makes it, the prompt, the
 * model, the file, the alt text, the checks and the licence line. */
export const MarketingVisualAsset = z.strictObject({
  id: MarketingStepId,
  page: MarketingStepId,
  kind: z.enum(MARKETING_VISUAL_KINDS),
  maker: z.enum(MARKETING_VISUAL_MAKERS),
  promptData: marketingData(2000),
  model: text(1, 120),
  size: text(1, 80),
  format: text(1, 40),
  alt: text(1, 200),
  checks: z.array(text(1, 200)).min(2),
  licence: text(1, 200),
});
export type MarketingVisualAsset = z.infer<typeof MarketingVisualAsset>;

const PromptReview = z.strictObject({
  asset: MarketingStepId,
  verdict: z.enum(["agree", "change", "object"]),
  note: marketingProse(300),
  date: IsoDate,
});

/** The body of the website visuals, one key per template section. */
export const MarketingWebsiteVisualsBody = z.strictObject({
  assets: marketingTable(MarketingVisualAsset, { min: 1 }),
  promptReview: marketingTable(PromptReview, { min: 1 }),
  rejected: marketingAlternatives(MarketingStepId),
});
export type MarketingWebsiteVisualsBody =
  z.infer<typeof MarketingWebsiteVisualsBody>;

type Body = MarketingWebsiteVisualsBody;
type Ctx = z.RefinementCtx;
const fail = (ctx: Ctx, path: (string | number)[], message: string) =>
  ctx.addIssue({ code: "custom", path: ["body", ...path], message });

function checkAssets(b: Body, ctx: Ctx) {
  const ids = b.assets.map((a) => a.id);
  b.assets.forEach((a, i) => {
    if (ids.indexOf(a.id) !== i) {
      fail(ctx, ["assets", i, "id"], `asset ${a.id} is declared once`);
    }
    if ((a.kind === "graphic") !== (a.maker === "graphic-designer")) {
      fail(ctx, ["assets", i, "maker"],
        "the graphic-designer makes graphics and nothing else");
    }
  });
}

function checkReviews(b: Body, ctx: Ctx) {
  const ids = b.assets.map((a) => a.id);
  b.promptReview.forEach((r, i) => {
    if (!ids.includes(r.asset)) {
      fail(ctx, ["promptReview", i, "asset"],
        `${r.asset} is not an asset of this document`);
    }
  });
  ids.forEach((id) => {
    const rows = b.promptReview.filter((r) => r.asset === id);
    if (rows.length === 0 || rows[rows.length - 1]!.verdict !== "agree") {
      fail(ctx, ["promptReview"],
        `the last review of ${id} is agree, before any final`);
    }
  });
}

function checkRejected(b: Body, ctx: Ctx) {
  const ids = b.assets.map((a) => a.id);
  b.rejected.forEach((r, i) => r.covers.forEach((id, j) => {
    if (!ids.includes(id)) {
      fail(ctx, ["rejected", i, "covers", j],
        `${id} is not an asset of this document`);
    }
  }));
}

/** The whole website visuals: frame and body. */
export const MarketingWebsiteVisuals = marketingArtifact(
  "website-visuals", MarketingWebsiteVisualsBody,
).superRefine((doc, ctx) => {
  checkAssets(doc.body, ctx);
  checkReviews(doc.body, ctx);
  checkRejected(doc.body, ctx);
  requireBuiltFrom(doc, ctx, ["website-concept", "brand-guidelines"],
    "the website visuals");
});
export type MarketingWebsiteVisuals =
  z.infer<typeof MarketingWebsiteVisuals>;

/** Template heading -> body key. */
export const MARKETING_WEBSITE_VISUALS_SECTIONS = {
  "Assets": "assets",
  "Prompt review": "promptReview",
  "Alternatives rejected": "rejected",
} as const;

/** Body keys that hold header facts and have no `## ` heading. */
export const MARKETING_WEBSITE_VISUALS_HEADER = [] as const;
