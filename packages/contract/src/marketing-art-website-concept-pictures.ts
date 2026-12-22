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
  MARKETING_PAGE_PICTURE_TARGET,
  MarketingLandingConcept,
} from "./marketing-landing-concepts";
import { checkWantedConcepts, marketingWantedConcepts } from
  "./marketing-concept-set";
import { checkPictureWords, marketingPictureWords }
  from "./marketing-picture-words";
import { MARKETING_PATH_CHARS, boundedText } from "./marketing-bounds";

/** The bar of the creative director's check (LEDGER 4km). */
export const MARKETING_PREMIUM_BAR = ["premium", "not premium"] as const;

/** A page picture is as tall as a long page: height at least this many
 * times its width (a hero-only picture is wider than tall). */
export const MARKETING_PAGE_PICTURE_MIN_TALL = 1.5;

/** One picture for each approved concept, made directly by the picture
 * model: the whole landing page designed that way (LEDGER 4lj). */
const Picture = z.strictObject({
  concept: MarketingStepId,
  target: z.literal(MARKETING_PAGE_PICTURE_TARGET),
  page: z.strictObject({ width: z.number().int().min(320),
    height: z.number().int().min(320) }),
  route: z.enum(["picture-model", "blender-exact-shape"]),
  exactShapeOf: text(1, 200).optional(),
  promptData: marketingData(2000),
  model: text(1, 120),
  file: boundedText(1, MARKETING_PATH_CHARS, "path"),
  previewFile: boundedText(1, MARKETING_PATH_CHARS, "path"),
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
  file: boundedText(1, MARKETING_PATH_CHARS, "path"),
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

/** The build-stage review of the chosen design (LEDGER 4ll): the
 * sector file's hero judgement, which is not run at the idea stage. */
const HeroCheck = z.strictObject({
  file: boundedText(1, MARKETING_PATH_CHARS, "path"),
  passed: z.boolean(),
  note: marketingProse(300),
});

const Choice = marketingSection({
  winner: MarketingStepId,
  heroCheck: HeroCheck,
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
  /** The hero judgement of the picked design, asked when the pick is
   * not the creative director's own winner (the pick is what is built). */
  heroCheck: HeroCheck.optional(),
  /** Every picture the client saw, best first: the shortlist when the
   * creative director held some back (4lo), else all five. */
  // bound: rule: 4ku, five concepts
  order: z.array(MarketingStepId).min(1).max(MARKETING_CONCEPT_COUNT),
  turnedDown: z.array(z.strictObject({ concept: MarketingStepId,
    why: marketingProse(300) })),
  comments: marketingProse(600),
  by: z.strictObject({ name: text(1, 80),
    role: z.enum(["client", "owner"]) }),
  date: IsoDate,
});

/** The creative director's shortlist (LEDGER 4lo): the pictures that
 * reach the client, all passed as premium. It gates what is shown; the
 * pick, not the director's winner, is what every later step builds. */
const Shortlist = z.array(MarketingStepId).min(1)
  // bound: rule: 4ku, five concepts
  .max(MARKETING_CONCEPT_COUNT);

const CardPick = z.strictObject({
  id: MarketingStepId,
  picture: z.strictObject({
    file: boundedText(1, MARKETING_PATH_CHARS, "path"),
    sha256: z.string().regex(/^sha256:[0-9a-f]{64}$/),
    readerOutcome: text(1, 80),
    fixes: z.record(z.string(), z.array(text(1, 300))),
  }),
});

/** The sections a pictures document of five holds, a card's none. */
const REVIEWED = ["pictures", "promptReview", "references", "ranking",
  "choice", "retired"] as const;
const OF_FIVE = [...REVIEWED, "shortlist", "clientPick"] as const;

/** The body of the concept pictures, one key per template section. */
export const MarketingWebsiteConceptPicturesBody = z.strictObject({
  concepts: marketingTable(MarketingLandingConcept, { min: 1 }),
  pictures: marketingTable(Picture, { min: 1 }).optional(),
  promptReview: marketingTable(PromptReview, { min: 1 }).optional(),
  references: marketingTable(Reference, { min: 1 }).optional(),
  ranking: marketingTable(Rank, { min: 1 }).optional(),
  choice: Choice.optional(),
  shortlist: Shortlist.optional(),
  clientPick: ClientPick.optional(),
  retired: marketingOrNotApplicable(marketingTable(Retired, { min: 1 }))
    .optional(),
  /** The concept card the owner picked (LEDGER 4yg): the document then
   * holds that one concept and the picture it was picked from, and none
   * of the reviews of five pictures, because none was held. */
  cardPick: CardPick.optional(),
});
export type MarketingWebsiteConceptPicturesBody =
  z.infer<typeof MarketingWebsiteConceptPicturesBody>;

type Raw = MarketingWebsiteConceptPicturesBody;
/** A document of five: every reviewed section is there. */
type Body = Raw & {
  [K in (typeof REVIEWED)[number]]: NonNullable<Raw[K]>;
};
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
    if (p.page.height < p.page.width * MARKETING_PAGE_PICTURE_MIN_TALL) {
      fail(ctx, ["pictures", i, "page"], "a concept picture is the whole "
        + "landing page, as tall as a long page; a hero-only picture "
        + "is refused");
    }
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
  if (!b.choice.heroCheck.passed) {
    fail(ctx, ["choice", "heroCheck"], "the chosen design passes the "
      + "sector file's hero judgement before it is approved");
  }
  const win = b.ranking.find((r) => r.concept === b.choice.winner);
  if (!win) {
    fail(ctx, ["choice", "winner"], "the winner is a ranked concept");
  } else if (win.rank !== 1 || win.bar !== "premium") {
    fail(ctx, ["choice", "winner"],
      "the winner is rank 1 and premium; not premium returns");
  }
}

function checkShortlist(b: Body, list: string[], pick: string, ctx: Ctx) {
  list.forEach((id, i) => {
    const bar = b.ranking.find((r) => r.concept === id)?.bar;
    if (bar !== "premium") {
      fail(ctx, ["shortlist", i], "only a premium picture is shortlisted");
    }
  });
  if (!list.includes(pick)) {
    fail(ctx, ["clientPick", "pick"], "the pick is on the shortlist the "
      + "creative director let through");
  }
}

function checkClientPick(b: Body, ctx: Ctx) {
  const p = b.clientPick;
  if (!p) return;
  const have = b.pictures.map((x) => x.concept);
  const seen = b.shortlist ?? have;
  if (have.length !== marketingWantedConcepts(b.cardPick)
    || [...p.order].sort().join() !== [...seen].sort().join()) {
    fail(ctx, ["clientPick", "order"], "the client orders every picture "
      + "shown (the shortlist, else all five), once all five exist");
  }
  if (p.pick !== p.order[0]) {
    fail(ctx, ["clientPick", "pick"], "the pick is first in the order");
  }
  const bar = b.ranking.find((r) => r.concept === p.pick)?.bar;
  if (bar !== "premium") {
    fail(ctx, ["clientPick", "pick"], "the client picks among pictures "
      + "the creative director passed as premium");
  }
  if (b.shortlist) {
    checkShortlist(b, b.shortlist, p.pick, ctx);
  }
  if (p.pick !== b.choice.winner && p.heroCheck?.passed !== true) {
    fail(ctx, ["clientPick", "heroCheck"], "a pick other than the "
      + "director's winner passes the sector file's hero judgement too");
  }
  p.turnedDown.forEach((t, i) => {
    if (t.concept === p.pick || !have.includes(t.concept)) {
      fail(ctx, ["clientPick", "turnedDown", i, "concept"],
        "a turned-down picture is one of the five and not the pick");
    }
  });
}

function checkCard(b: Raw, ctx: Ctx) {
  OF_FIVE.filter((k) => b[k] !== undefined).forEach((k) => fail(ctx, [k],
    "a picked card's document holds no review of five pictures"));
}

function checkFive(raw: Raw, ctx: Ctx) {
  const missing = REVIEWED.filter((k) => raw[k] === undefined);
  missing.forEach((k) => fail(ctx, [k], `${k} is required`));
  if (missing.length > 0) return;
  const b = raw as Body;
  checkPictures(b, ctx);
  checkRanking(b, ctx);
  checkClientPick(b, ctx);
}

/** The design every later step builds (LEDGER 4lo): on a client job the
 * client's pick, on our own site the owner's; the creative director's
 * winner is a recommendation, never the build. Null until it is made. */
export function marketingChosenDesign(b: MarketingWebsiteConceptPicturesBody,
  job: "client" | "agency-only"): string | null {
  // the card was picked before the pictures: it is never asked again
  if (b.cardPick) return b.cardPick.id;
  const p = b.clientPick;
  const want = job === "client" ? "client" : "owner";
  return p !== undefined && p.by.role === want ? p.pick : null;
}

/** The whole concept pictures: frame and body. */
export const MarketingWebsiteConceptPictures = marketingArtifact(
  "website-concept-pictures", MarketingWebsiteConceptPicturesBody,
).superRefine((doc, ctx) => {
  checkWantedConcepts(doc.body.concepts, doc.body.cardPick,
    ["concepts"], ctx);
  if (doc.body.cardPick) checkCard(doc.body, ctx);
  else checkFive(doc.body, ctx);
  requireBuiltFrom(doc, ctx, doc.body.cardPick ? ["website-concept"]
    : ["website-concept", "brand-guidelines"], "the concept pictures");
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
  "Shortlist": "shortlist",
  "Client pick": "clientPick",
  "Retired looks": "retired",
} as const;

/** Body keys that hold header facts and have no `## ` heading. */
export const MARKETING_WEBSITE_CONCEPT_PICTURES_HEADER =
  ["cardPick"] as const;
