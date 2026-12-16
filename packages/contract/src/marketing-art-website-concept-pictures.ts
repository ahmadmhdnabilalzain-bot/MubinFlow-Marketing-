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
import {
  MARKETING_CONCEPT_COUNT,
  MarketingLandingConcept,
  checkFiveDistinct,
} from "./marketing-landing-concepts";
import { checkPictureWords, marketingPictureWords }
  from "./marketing-picture-words";

/** The bar of the creative director's check (LEDGER 4km). */
export const MARKETING_PREMIUM_BAR = ["premium", "not premium"] as const;

/** One picture for each approved concept, made directly by the picture
 * model. */
const Picture = z.strictObject({
  concept: MarketingStepId,
  route: z.enum(["picture-model", "blender-exact-shape"]),
  exactShapeOf: text(1, 200).optional(),
  promptData: marketingData(2000),
  model: text(1, 120),
  file: text(1, 200),
  previewFile: text(1, 200),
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

/** On a client job the client sees the five pictures and selects: the
 * pick, the order, the comments, and each picture turned down with its
 * reason (LEDGER 4ld). A turned-down picture feeds the lessons. */
const ClientPick = z.strictObject({
  pick: MarketingStepId,
  order: z.array(MarketingStepId).length(MARKETING_CONCEPT_COUNT),
  turnedDown: z.array(z.strictObject({ concept: MarketingStepId,
    why: marketingProse(300) })),
  comments: marketingProse(600),
  by: z.strictObject({ name: text(1, 80), role: z.literal("client") }),
  date: IsoDate,
});

/** The body of the concept pictures, one key per template section. */
export const MarketingWebsiteConceptPicturesBody = z.strictObject({
  concepts: marketingTable(MarketingLandingConcept, { min: 1 }),
  pictures: marketingTable(Picture, { min: 1 }),
  promptReview: marketingTable(PromptReview, { min: 1 }),
  references: marketingTable(Reference, { min: 1 }),
  ranking: marketingTable(Rank, { min: 1 }),
  choice: Choice,
  clientPick: ClientPick.optional(),
  retired: marketingOrNotApplicable(marketingTable(Retired, { min: 1 })),
});
export type MarketingWebsiteConceptPicturesBody =
  z.infer<typeof MarketingWebsiteConceptPicturesBody>;

type Body = MarketingWebsiteConceptPicturesBody;
type Ctx = z.RefinementCtx;
const fail = (ctx: Ctx, path: (string | number)[], message: string) =>
  ctx.addIssue({ code: "custom", path: ["body", ...path], message });

const ids = (b: Body) => b.concepts.map((c) => c.id);

/** Each approved concept has exactly one row in the table. */
function oneEach(rows: { concept: string }[], ids: string[], name: string,
  ctx: Ctx) {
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
  oneEach(b.pictures, ids(b), "pictures", ctx);
  b.pictures.forEach((p, i) => {
    checkPictureWords(p, ["pictures", i], ctx);
    if (p.previewFile === p.file) {
      fail(ctx, ["pictures", i, "previewFile"], "a client sees the "
        + "watermarked preview, never the clean original (LEDGER 4kv)");
    }
    const blender = p.route === "blender-exact-shape";
    if (blender !== (p.exactShapeOf !== undefined)) {
      fail(ctx, ["pictures", i, "exactShapeOf"], "Blender only where a "
        + "real object must keep its exact shape, and then it is named");
    }
  });
  ids(b).forEach((id) => {
    const rows = b.promptReview.filter((r) => r.concept === id);
    if (rows.length === 0 || rows[rows.length - 1]!.verdict !== "agree") {
      fail(ctx, ["promptReview"],
        `the last review of ${id} is agree, before any paid call`);
    }
  });
}

function checkRanking(b: Body, ctx: Ctx) {
  oneEach(b.ranking, ids(b), "ranking", ctx);
  const ranks = b.ranking.map((r) => r.rank).sort();
  if (ranks.join() !== ranks.map((_r, i) => i + 1).join()) {
    fail(ctx, ["ranking"], "the ranks run from 1, each used once");
  }
  const win = b.ranking.find((r) => r.concept === b.choice.winner);
  if (!win) {
    fail(ctx, ["choice", "winner"], "the winner is a ranked concept");
  } else if (win.rank !== 1 || win.bar !== "premium") {
    fail(ctx, ["choice", "winner"],
      "the winner is rank 1 and premium; not premium returns");
  }
}

function checkClientPick(b: Body, ctx: Ctx) {
  const p = b.clientPick;
  if (!p) return;
  const have = b.pictures.map((x) => x.concept);
  if (have.length !== MARKETING_CONCEPT_COUNT
    || [...p.order].sort().join() !== [...have].sort().join()) {
    fail(ctx, ["clientPick", "order"], "the client puts the five pictures "
      + "in order, and only once all five exist");
  }
  if (p.pick !== p.order[0]) {
    fail(ctx, ["clientPick", "pick"], "the pick is first in the order");
  }
  const bar = b.ranking.find((r) => r.concept === p.pick)?.bar;
  if (bar !== "premium") {
    fail(ctx, ["clientPick", "pick"], "the client picks among pictures "
      + "the creative director passed as premium");
  }
  p.turnedDown.forEach((t, i) => {
    if (t.concept === p.pick || !have.includes(t.concept)) {
      fail(ctx, ["clientPick", "turnedDown", i, "concept"],
        "a turned-down picture is one of the five and not the pick");
    }
  });
}

/** The whole concept pictures: frame and body. */
export const MarketingWebsiteConceptPictures = marketingArtifact(
  "website-concept-pictures", MarketingWebsiteConceptPicturesBody,
).superRefine((doc, ctx) => {
  checkFiveDistinct(doc.body.concepts, ["concepts"], ctx);
  checkPictures(doc.body, ctx);
  checkRanking(doc.body, ctx);
  checkClientPick(doc.body, ctx);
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
  "Client pick": "clientPick",
  "Retired looks": "retired",
} as const;

/** Body keys that hold header facts and have no `## ` heading. */
export const MARKETING_WEBSITE_CONCEPT_PICTURES_HEADER = [] as const;
