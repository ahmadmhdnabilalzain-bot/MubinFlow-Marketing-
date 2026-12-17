import { z } from "zod";
import { IsoDate, text } from "./primitives";
import {
  marketingProse,
  marketingSection,
  marketingTable,
} from "./marketing-fields";
import { marketingArtifact } from "./marketing-envelope";
import { marketingAlternatives } from "./marketing-alternatives";
import { requireBuiltFrom } from "./marketing-attention-case";
import { MarketingStepId, marketingData } from "./marketing-product-ids";
import { checkPictureWords, marketingPictureWords }
  from "./marketing-picture-words";

/** The kinds of visual a website needs; a layer is one moving element. */
export const MARKETING_VISUAL_KINDS = ["image", "layer", "scene-3d",
  "graphic"] as const;
/** Who makes a visual. */
export const MARKETING_VISUAL_MAKERS = ["generation-specialist",
  "blender", "graphic-designer"] as const;
/** How a visual comes about (LEDGER 4kp): the chosen concept picture is
 * the base, every other picture is an edit of one already made; Blender
 * only where a real object must keep its exact shape. */
export const MARKETING_VISUAL_ROUTES = ["chosen-concept-picture", "edit",
  "blender-exact-shape", "graphic"] as const;

/** One visual of the site: where it sits, who makes it, how, the prompt,
 * the model, the file, the alt text, the checks and the licence line. */
export const MarketingVisualAsset = z.strictObject({
  id: MarketingStepId,
  page: MarketingStepId,
  kind: z.enum(MARKETING_VISUAL_KINDS),
  maker: z.enum(MARKETING_VISUAL_MAKERS),
  route: z.enum(MARKETING_VISUAL_ROUTES),
  editOf: MarketingStepId.optional(),
  exactShapeOf: text(1, 200).optional(),
  promptData: marketingData(2000),
  model: text(1, 120),
  size: text(1, 80),
  format: text(1, 40),
  alt: text(1, 200),
  checks: z.array(text(1, 200)).min(2),
  licence: text(1, 200),
  ...marketingPictureWords,
});
export type MarketingVisualAsset = z.infer<typeof MarketingVisualAsset>;

/** The concept picture the creative director chose: the base. */
const Base = marketingSection({
  concept: MarketingStepId,
  asset: MarketingStepId,
});

/** Where pictures are used and how many elements move there. */
const Placement = z.strictObject({
  page: MarketingStepId,
  slot: text(1, 120),
  assets: z.array(MarketingStepId).min(1),
  movingElements: z.number().int().min(0).max(20),
});

const PromptReview = z.strictObject({
  asset: MarketingStepId,
  verdict: z.enum(["agree", "change", "object"]),
  note: marketingProse(300),
  date: IsoDate,
});

/** The body of the website visuals, one key per template section. */
export const MarketingWebsiteVisualsBody = z.strictObject({
  base: Base,
  plan: marketingTable(Placement, { min: 1 }),
  assets: marketingTable(MarketingVisualAsset, { min: 1 }),
  promptReview: marketingTable(PromptReview, { min: 1 }),
  rejected: marketingAlternatives(MarketingStepId),
});
export type MarketingWebsiteVisualsBody =
  z.infer<typeof MarketingWebsiteVisualsBody>;

type Body = MarketingWebsiteVisualsBody;
type Asset = MarketingVisualAsset;
type Ctx = z.RefinementCtx;
const fail = (ctx: Ctx, path: (string | number)[], message: string) =>
  ctx.addIssue({ code: "custom", path: ["body", ...path], message });

/** The rules of one route, so a picture is never redrawn from zero. */
function checkRoute(a: Asset, i: number, ids: string[], ctx: Ctx) {
  const at = ["assets", i];
  const rules: [boolean, string, string][] = [
    [(a.kind === "graphic") !== (a.maker === "graphic-designer"),
      "maker", "the graphic-designer makes graphics and nothing else"],
    [(a.route === "graphic") !== (a.kind === "graphic"),
      "route", "a graphic has the route graphic and nothing else"],
    [(a.route === "blender-exact-shape")
      !== (a.exactShapeOf !== undefined && a.maker === "blender"),
      "exactShapeOf", "Blender only where a real object must keep its "
      + "exact shape, and then the object is named"],
    [(a.route === "edit") !== (a.editOf !== undefined),
      "editOf", "an edit names the picture it edits, and only an edit does"],
    [(a.kind === "scene-3d") !== (a.route === "blender-exact-shape"),
      "kind", "a 3D scene is the Blender route and nothing else"],
    [a.kind === "layer" && a.route !== "edit",
      "route", "a moving element is a layer made by an edit of the base"],
    [a.editOf !== undefined && !ids.includes(a.editOf),
      "editOf", "a picture is edited from one of this document"],
    [a.editOf === a.id, "editOf", "a picture is not an edit of itself"],
  ];
  for (const [bad, key, msg] of rules) if (bad) fail(ctx, [...at, key], msg);
  checkPictureWords(a, at, ctx);
}

function checkAssets(b: Body, ctx: Ctx) {
  const ids = b.assets.map((a) => a.id);
  b.assets.forEach((a, i) => {
    if (ids.indexOf(a.id) !== i) {
      fail(ctx, ["assets", i, "id"], `asset ${a.id} is declared once`);
    }
    checkRoute(a, i, ids, ctx);
  });
  const bases = b.assets.filter((a) => a.route === "chosen-concept-picture");
  if (bases.length !== 1 || bases[0]!.id !== b.base.asset) {
    fail(ctx, ["base", "asset"], "the set has one base: the chosen "
      + "concept picture, and the base names it");
  }
}

function checkPlan(b: Body, ctx: Ctx) {
  const ids = b.assets.map((a) => a.id);
  const placed = new Set<string>();
  b.plan.forEach((p, i) => {
    p.assets.forEach((id, j) => {
      placed.add(id);
      if (!ids.includes(id)) {
        fail(ctx, ["plan", i, "assets", j], `${id} is not an asset here`);
      }
    });
    const layers = p.assets.filter((id) =>
      b.assets.find((a) => a.id === id)?.kind === "layer").length;
    if (layers !== p.movingElements) {
      fail(ctx, ["plan", i, "movingElements"], "each moving element is "
        + `its own layer: ${p.movingElements} move, ${layers} layers`);
    }
  });
  ids.filter((id) => !placed.has(id)).forEach((id) => {
    fail(ctx, ["plan"], `${id} is used nowhere: the list follows use`);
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
  checkPlan(doc.body, ctx);
  checkReviews(doc.body, ctx);
  checkRejected(doc.body, ctx);
  requireBuiltFrom(doc, ctx, ["website-concept-pictures",
    "brand-guidelines"], "the website visuals");
  for (const k of ["clientApproval", "release"] as const) {
    if (doc.envelope[k] !== undefined) {
      ctx.addIssue({ code: "custom", path: ["envelope", k],
        message: "the creative director approves the set; the owner or "
          + "the client is not an approver here" });
    }
  }
});
export type MarketingWebsiteVisuals =
  z.infer<typeof MarketingWebsiteVisuals>;

/** Template heading -> body key. */
export const MARKETING_WEBSITE_VISUALS_SECTIONS = {
  "Base": "base",
  "Picture plan": "plan",
  "Assets": "assets",
  "Prompt review": "promptReview",
  "Alternatives rejected": "rejected",
} as const;

/** Body keys that hold header facts and have no `## ` heading. */
export const MARKETING_WEBSITE_VISUALS_HEADER = [] as const;
