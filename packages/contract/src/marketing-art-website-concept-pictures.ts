import { z } from "zod";
import { IsoDate, text } from "./primitives";
import {
  marketingOrNotApplicable,
  marketingProse,
  marketingSection,
  marketingTable,
} from "./marketing-fields";
import { marketingArtifact } from "./marketing-envelope";
import { requireBuiltFrom } from "./marketing-attention-case";
import { MarketingStepId, marketingData } from "./marketing-product-ids";
import { checkPictureWords, marketingPictureWords }
  from "./marketing-picture-words";

/** Five distinct concepts for the landing page (LEDGER 4ku). */
export const MARKETING_CONCEPT_COUNT = 5;

/** The bar of the creative director's check (LEDGER 4km). */
export const MARKETING_PREMIUM_BAR = ["premium", "not premium"] as const;

/** One concept: a different central idea, device and world. */
const Concept = z.strictObject({
  id: MarketingStepId,
  centralIdea: text(1, 200),
  device: text(1, 200),
  world: text(1, 200),
});

/** One picture per concept, made directly by the picture model. */
const Picture = z.strictObject({
  concept: MarketingStepId,
  route: z.enum(["picture-model", "blender-exact-shape"]),
  exactShapeOf: text(1, 200).optional(),
  promptData: marketingData(2000),
  model: text(1, 120),
  file: text(1, 200),
  size: text(1, 80),
  ...marketingPictureWords,
});

const PromptReview = z.strictObject({
  concept: MarketingStepId,
  by: z.literal("generation-specialist"),
  verdict: z.enum(["agree", "change", "object"]),
  note: marketingProse(300),
  date: IsoDate,
});

const Reference = z.strictObject({
  file: text(1, 200),
  from: z.enum(["owner", "client", "outside"]),
});

/** The creative director's rank of one concept against the references. */
const Rank = z.strictObject({
  concept: MarketingStepId,
  by: z.literal("creative-director"),
  rank: z.number().int().min(1).max(MARKETING_CONCEPT_COUNT),
  bar: z.enum(MARKETING_PREMIUM_BAR),
  note: marketingProse(300),
});

const Choice = marketingSection({
  winner: MarketingStepId,
  why: marketingProse(600),
  approvedBy: z.literal("creative-director"),
  date: IsoDate,
});

const Retired = z.strictObject({
  look: text(1, 200),
  why: marketingProse(300),
  carriedOver: marketingProse(300),
});

/** The body of the concept pictures, one key per template section. */
export const MarketingWebsiteConceptPicturesBody = z.strictObject({
  concepts: marketingTable(Concept, { min: 1 }),
  pictures: marketingTable(Picture, { min: 1 }),
  promptReview: marketingTable(PromptReview, { min: 1 }),
  references: marketingTable(Reference, { min: 1 }),
  ranking: marketingTable(Rank, { min: 1 }),
  choice: Choice,
  retired: marketingOrNotApplicable(marketingTable(Retired, { min: 1 })),
});
export type MarketingWebsiteConceptPicturesBody =
  z.infer<typeof MarketingWebsiteConceptPicturesBody>;

type Body = MarketingWebsiteConceptPicturesBody;
type Ctx = z.RefinementCtx;
const fail = (ctx: Ctx, path: (string | number)[], message: string) =>
  ctx.addIssue({ code: "custom", path: ["body", ...path], message });
const norm = (v: string) => v.toLowerCase().replace(/\s+/g, " ").trim();

function checkConcepts(b: Body, ctx: Ctx) {
  if (b.concepts.length !== MARKETING_CONCEPT_COUNT) {
    fail(ctx, ["concepts"], `a landing page has exactly `
      + `${MARKETING_CONCEPT_COUNT} concepts, not ${b.concepts.length}`);
  }
  for (const k of ["id", "centralIdea", "device", "world"] as const) {
    const seen = new Set<string>();
    b.concepts.forEach((c, i) => {
      if (seen.has(norm(c[k]))) {
        fail(ctx, ["concepts", i, k],
          `concepts share the ${k}: they must be distinct`);
      }
      seen.add(norm(c[k]));
    });
  }
}

/** Each concept has exactly one row in the table. */
function oneEach(
  rows: { concept: string }[], b: Body, name: string, ctx: Ctx,
) {
  const ids = b.concepts.map((c) => c.id);
  rows.forEach((r, i) => {
    if (!ids.includes(r.concept)) {
      fail(ctx, [name, i, "concept"], `${r.concept} is not a concept`);
    }
  });
  ids.forEach((id) => {
    if (rows.filter((r) => r.concept === id).length !== 1) {
      fail(ctx, [name], `one ${name} row for concept ${id}`);
    }
  });
}

function checkPictures(b: Body, ctx: Ctx) {
  oneEach(b.pictures, b, "pictures", ctx);
  b.pictures.forEach((p, i) => {
    checkPictureWords(p, ["pictures", i], ctx);
    const blender = p.route === "blender-exact-shape";
    if (blender !== (p.exactShapeOf !== undefined)) {
      fail(ctx, ["pictures", i, "exactShapeOf"], "Blender only where a "
        + "real object must keep its exact shape, and then it is named");
    }
  });
  b.concepts.forEach((c) => {
    const rows = b.promptReview.filter((r) => r.concept === c.id);
    if (rows.length === 0 || rows[rows.length - 1]!.verdict !== "agree") {
      fail(ctx, ["promptReview"],
        `the last review of ${c.id} is agree, before any paid call`);
    }
  });
}

function checkRanking(b: Body, ctx: Ctx) {
  oneEach(b.ranking, b, "ranking", ctx);
  const ranks = b.ranking.map((r) => r.rank).sort();
  if (ranks.join() !== "1,2,3,4,5") {
    fail(ctx, ["ranking"], "the ranks are 1 to 5, each used once");
  }
  const win = b.ranking.find((r) => r.concept === b.choice.winner);
  if (!win) {
    fail(ctx, ["choice", "winner"], "the winner is a ranked concept");
  } else if (win.rank !== 1 || win.bar !== "premium") {
    fail(ctx, ["choice", "winner"],
      "the winner is rank 1 and premium; not premium returns");
  }
}

/** The whole concept pictures: frame and body. */
export const MarketingWebsiteConceptPictures = marketingArtifact(
  "website-concept-pictures", MarketingWebsiteConceptPicturesBody,
).superRefine((doc, ctx) => {
  checkConcepts(doc.body, ctx);
  checkPictures(doc.body, ctx);
  checkRanking(doc.body, ctx);
  requireBuiltFrom(doc, ctx, ["website-concept", "brand-guidelines"],
    "the concept pictures");
  for (const k of ["clientApproval", "release"] as const) {
    if (doc.envelope[k] !== undefined) {
      ctx.addIssue({ code: "custom", path: ["envelope", k],
        message: "the creative director approves these; the owner or "
          + "the client is not an approver here" });
    }
  }
});
export type MarketingWebsiteConceptPictures =
  z.infer<typeof MarketingWebsiteConceptPictures>;

/** Template heading -> body key. */
export const MARKETING_WEBSITE_CONCEPT_PICTURES_SECTIONS = {
  "Concepts": "concepts",
  "Pictures": "pictures",
  "Prompt review": "promptReview",
  "References": "references",
  "Ranking": "ranking",
  "Choice": "choice",
  "Retired looks": "retired",
} as const;

/** Body keys that hold header facts and have no `## ` heading. */
export const MARKETING_WEBSITE_CONCEPT_PICTURES_HEADER = [] as const;
