import { z } from "zod";
import { IsoDate, text } from "./primitives";
import {
  marketingProse,
  marketingSection,
  marketingTable,
} from "./marketing-fields";
import { marketingArtifact } from "./marketing-envelope";
import { requireBuiltFrom } from "./marketing-attention-case";
import { MarketingStepId } from "./marketing-product-ids";
import { MARKETING_PATH_CHARS, boundedText } from "./marketing-bounds";

/** Who checks a motion concept before the creative director picks. */
export const MARKETING_MOTION_REVIEWERS = ["quality-reviewer",
  "cro-specialist"] as const;

/** One animation concept: how the layers move, scroll and enter. */
const MotionConcept = z.strictObject({
  id: MarketingStepId,
  layers: z.array(MarketingStepId).min(1),
  move: text(1, 300),
  scroll: text(1, 300),
  enter: text(1, 300),
  reducedMotion: text(1, 300),
});

/** Each concept is shown as a short preview, not described only. */
const Preview = z.strictObject({
  concept: MarketingStepId,
  file: boundedText(1, MARKETING_PATH_CHARS, "path"),
  seconds: z.number().min(1).max(20),
});

const Check = z.strictObject({
  concept: MarketingStepId,
  by: z.enum(MARKETING_MOTION_REVIEWERS),
  verdict: z.enum(["agree", "change", "object"]),
  note: marketingProse(300),
  date: IsoDate,
});

const Choice = marketingSection({
  winner: MarketingStepId,
  why: marketingProse(600),
  approvedBy: z.literal("creative-director"),
  date: IsoDate,
});

const Apply = marketingSection({
  buildRound: z.number().int().min(1),
  note: marketingProse(300),
});

/** The body of the website motion, one key per template section. */
export const MarketingWebsiteMotionBody = z.strictObject({
  concepts: marketingTable(MotionConcept, { min: 2 }),
  previews: marketingTable(Preview, { min: 2 }),
  checks: marketingTable(Check, { min: 2 }),
  choice: Choice,
  apply: Apply,
});
export type MarketingWebsiteMotionBody =
  z.infer<typeof MarketingWebsiteMotionBody>;

type Body = MarketingWebsiteMotionBody;
type Ctx = z.RefinementCtx;
const fail = (ctx: Ctx, path: (string | number)[], message: string) =>
  ctx.addIssue({ code: "custom", path: ["body", ...path], message });

function checkConcepts(b: Body, ctx: Ctx) {
  const ids = b.concepts.map((c) => c.id);
  b.concepts.forEach((c, i) => {
    if (ids.indexOf(c.id) !== i) {
      fail(ctx, ["concepts", i, "id"], `concept ${c.id} is declared once`);
    }
    if (b.previews.filter((p) => p.concept === c.id).length !== 1) {
      fail(ctx, ["previews"], `concept ${c.id} has one short preview`);
    }
  });
  for (const [name, rows] of [["previews", b.previews],
    ["checks", b.checks]] as const) {
    rows.forEach((r, i) => {
      if (!ids.includes(r.concept)) {
        fail(ctx, [name, i, "concept"], `${r.concept} is not a concept`);
      }
    });
  }
}

function checkChoice(b: Body, ctx: Ctx) {
  const w = b.choice.winner;
  if (!b.concepts.some((c) => c.id === w)) {
    fail(ctx, ["choice", "winner"], `${w} is not a concept of this one`);
  }
  for (const by of MARKETING_MOTION_REVIEWERS) {
    const rows = b.checks.filter((c) => c.concept === w && c.by === by);
    if (rows.length === 0 || rows[rows.length - 1]!.verdict !== "agree") {
      fail(ctx, ["checks"],
        `${by} checks the chosen concept ${w}, and the last is agree`);
    }
  }
}

/** The whole website motion: frame and body. */
export const MarketingWebsiteMotion = marketingArtifact(
  "website-motion", MarketingWebsiteMotionBody,
).superRefine((doc, ctx) => {
  checkConcepts(doc.body, ctx);
  checkChoice(doc.body, ctx);
  requireBuiltFrom(doc, ctx, ["website-visuals"], "the website motion");
  for (const k of ["clientApproval", "release"] as const) {
    if (doc.envelope[k] !== undefined) {
      ctx.addIssue({ code: "custom", path: ["envelope", k],
        message: "the creative director approves the motion; the owner "
          + "or the client is not an approver here" });
    }
  }
});
export type MarketingWebsiteMotion = z.infer<typeof MarketingWebsiteMotion>;

/** Template heading -> body key. */
export const MARKETING_WEBSITE_MOTION_SECTIONS = {
  "Motion concepts": "concepts",
  "Previews": "previews",
  "Checks": "checks",
  "Choice": "choice",
  "Apply": "apply",
} as const;

/** Body keys that hold header facts and have no `## ` heading. */
export const MARKETING_WEBSITE_MOTION_HEADER = [] as const;
