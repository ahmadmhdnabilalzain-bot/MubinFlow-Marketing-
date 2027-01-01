import { z } from "zod";
import { IsoDate, Lang, text } from "./primitives";
import {
  MarketingOwner,
  marketingKnown,
  marketingOrNotApplicable,
  marketingProse,
  marketingSection,
  marketingTable,
} from "./marketing-fields";
import { requireBuiltFrom } from "./marketing-attention-case";
import { marketingArtifact } from "./marketing-envelope";
import {
  MarketingMediaStep,
  MarketingStepId,
  MarketingUsdMicros,
} from "./marketing-product-ids";
import { boundedText } from "./marketing-bounds";

const Where = z.strictObject({ where: text(1, 300), rows: text(1, 120) });

/** What a plan may declare of its piece: the conditions that start the
 * generation plan and the composite pass of the piece. */
export const MARKETING_PLAN_DECLARES = ["piece-is-generated",
  "piece-needs-compositing"] as const;

/** A ratio as a plan writes it: `4:5`, `1:1`, `9:16`, `1.91:1`. */
export const MarketingPlanRatio = z.string().regex(
  /^\d+(\.\d+)?:\d+(\.\d+)?$/, "a ratio is written 4:5, 9:16, 1.91:1");

const Piece = marketingSection({
  pieceId: boundedText(1, 60, "id"),
  kind: z.enum(["video", "motion", "picture", "voice", "sound"]),
  briefLine: marketingProse(300),
  leadingPiece: z.boolean(),
  declares: z.array(z.enum(MARKETING_PLAN_DECLARES)),
  /** The ratios a picture is designed for, each with a layout of its
   * own; a picture is never cropped or stretched to another. */
  ratios: z.array(MarketingPlanRatio).optional(),
});

const Destination = z.strictObject({
  destinationId: boundedText(1, 20, "id"),
  placement: text(1, 160),
  language: Lang,
});

const Route = z.strictObject({
  part: text(1, 160),
  route: z.enum(["drawn-in-code", "filmed-by-person", "generated",
    "supplied-by-client"]),
  reason: marketingProse(300),
  /** The client's own file, by the name they send it under. */
  file: text(1, 120).optional(),
  /** What the client has still to send, in words for them. */
  missing: text(3, 300).optional(),
});

const EditAndMotion = marketingOrNotApplicable(marketingTable(
  z.strictObject({
    kind: z.enum(["edit-list", "motion-specification"]),
    where: text(1, 300),
    rows: text(1, 120),
  }), { min: 1 }));

const Title = marketingOrNotApplicable(z.strictObject({
  where: text(1, 300),
  rows: text(1, 120),
  languages: z.array(Lang).min(1),
}));

const Step = z.strictObject({
  stepId: MarketingStepId,
  kind: MarketingMediaStep,
  provider: text(1, 60),
  estimate: MarketingUsdMicros,
  requestSheet: text(1, 120),
});

const Steps = marketingSection({
  pieceEstimate: MarketingUsdMicros,
  steps: marketingTable(Step),
});

const Size = z.strictObject({
  destinationId: boundedText(1, 20, "id"),
  ceiling: text(1, 200),
  sizeAsked: text(1, 200),
});

const Right = z.strictObject({
  right: text(1, 200),
  kind: z.enum(["licence", "consent", "release", "client-supplied",
    "own-work"]),
  howMet: marketingProse(300),
  reference: marketingKnown(text(1, 120)),
});

const Task = z.strictObject({
  task: text(1, 200),
  doneBy: z.enum(["agent", "person"]),
  owner: MarketingOwner,
});

const Permit = marketingOrNotApplicable(z.strictObject({
  authority: text(1, 160),
  reference: text(1, 120).optional(),
  status: z.enum(["needed", "applied", "granted"]),
}));

/** One shoot: who, when, where, what, the price line, the permit. */
const Shoot = z.strictObject({
  shooter: text(1, 120),
  date: IsoDate,
  place: text(1, 200),
  items: text(1, 300),
  priceLine: text(1, 200),
  permit: Permit,
});

const PLAN_LINES = ["hook", "story", "message", "brand", "platform", "cost",
  "risk"] as const;

const PlanLine = z.strictObject({
  line: z.enum(PLAN_LINES),
  score: z.number().int().min(1).max(10),
  evidence: marketingProse(500),
  raise: marketingProse(400),
});

const PlanScore = marketingSection({
  gate0: marketingSection({
    passed: z.boolean(),
    reason: marketingProse(400),
  }),
  lines: marketingTable(PlanLine),
  average: z.number().min(1).max(10),
  verdict: z.enum(["to-sign-off", "returned"]),
});

/** The body of a production plan, one key per template section. */
export const MarketingProductionPlanBody = z.strictObject({
  piece: Piece,
  destinations: marketingTable(Destination, { min: 1 }),
  routes: marketingTable(Route, { min: 1 }),
  editAndMotion: EditAndMotion,
  titleSheet: Title,
  mixSheet: marketingOrNotApplicable(Where),
  steps: Steps,
  rightSize: marketingTable(Size, { min: 1 }),
  rights: marketingTable(Right, { min: 1 }),
  whoDoesWhat: marketingTable(Task, { min: 1 }),
  /** Filled by the project manager; a filming permit is recorded in
   * the shoot's row only. */
  shoots: marketingOrNotApplicable(marketingTable(Shoot, { min: 1 }))
    .optional(),
  planScore: PlanScore,
});
export type MarketingProductionPlanBody =
  z.infer<typeof MarketingProductionPlanBody>;

type Ctx = z.RefinementCtx;
const fail = (ctx: Ctx, path: (string | number)[], message: string) =>
  ctx.addIssue({ code: "custom", path: ["body", ...path], message });

function checkSteps(b: MarketingProductionPlanBody, ctx: Ctx) {
  const ids = b.steps.steps.map((s) => s.stepId);
  ids.forEach((id, i) => {
    if (ids.indexOf(id) !== i) {
      fail(ctx, ["steps", "steps", i, "stepId"], `step ${id} is declared once`);
    }
  });
  const sum = b.steps.steps.reduce((n, s) => n + s.estimate, 0);
  if (sum !== b.steps.pieceEstimate) {
    fail(ctx, ["steps", "pieceEstimate"],
      "the piece estimate is the sum of its steps' estimates");
  }
}

function checkDestinations(b: MarketingProductionPlanBody, ctx: Ctx) {
  const ids = b.destinations.map((d) => d.destinationId);
  b.rightSize.forEach((r, i) => {
    if (!ids.includes(r.destinationId)) {
      fail(ctx, ["rightSize", i, "destinationId"],
        "a right size names a destination of the piece");
    }
  });
  ids.forEach((id, i) => {
    if (!b.rightSize.some((r) => r.destinationId === id)) {
      fail(ctx, ["destinations", i, "destinationId"],
        `destination ${id} has no right size`);
    }
  });
}

function checkScore(b: MarketingProductionPlanBody, ctx: Ctx) {
  const lines = b.planScore.lines.map((l) => l.line);
  PLAN_LINES.forEach((name) => {
    if (lines.filter((l) => l === name).length !== 1) {
      fail(ctx, ["planScore", "lines"], `the plan scores ${name} once`);
    }
  });
  const scores = b.planScore.lines.map((l) => l.score);
  const mean = scores.reduce((n, s) => n + s, 0) / (scores.length || 1);
  if (Math.abs(Math.round(mean * 10) / 10 - b.planScore.average) > 0.001) {
    fail(ctx, ["planScore", "average"],
      "the average is the mean of the seven scores, to one decimal");
  }
  if (!b.planScore.gate0.passed && b.planScore.verdict === "to-sign-off") {
    fail(ctx, ["planScore", "verdict"], "a plan that fails gate 0 is returned");
  }
}

function checkDeclares(b: MarketingProductionPlanBody, ctx: Ctx) {
  const d = b.piece.declares;
  const generated = b.routes.some((r) => r.route === "generated");
  if (d.includes("piece-is-generated") !== generated) {
    fail(ctx, ["piece", "declares"], "a plan declares piece-is-generated "
      + "exactly when a route is generated");
  }
  if (d.includes("piece-needs-compositing") && !generated) {
    fail(ctx, ["piece", "declares"], "compositing is declared of a piece "
      + "that is generated");
  }
  if (new Set(d).size !== d.length) {
    fail(ctx, ["piece", "declares"], "a declaration is made once");
  }
}

function checkRatios(b: MarketingProductionPlanBody, ctx: Ctx) {
  const r = b.piece.ratios;
  if (b.piece.kind === "picture" && (r === undefined || r.length === 0)) {
    fail(ctx, ["piece", "ratios"], "a picture's plan names the ratios "
      + "it is designed for");
  }
  if (r !== undefined && b.piece.kind !== "picture") {
    fail(ctx, ["piece", "ratios"], "only a picture names ratios");
  }
  if (r !== undefined && new Set(r).size !== r.length) {
    fail(ctx, ["piece", "ratios"], "a ratio is named once");
  }
}

const REQUIRED_REFS = ["creative-brief"];

/** The whole production plan: frame and body. */
export const MarketingProductionPlan = marketingArtifact(
  "production-plan", MarketingProductionPlanBody,
).superRefine((doc, ctx) => {
  checkSteps(doc.body, ctx);
  checkDestinations(doc.body, ctx);
  checkScore(doc.body, ctx);
  checkDeclares(doc.body, ctx);
  checkRatios(doc.body, ctx);
  requireBuiltFrom(doc, ctx, ["brand-guidelines"], "a production plan");
  const have = doc.envelope.builtFrom.map((r) => r.artifact);
  for (const need of REQUIRED_REFS) {
    if (!have.includes(need as never)) {
      ctx.addIssue({ code: "custom", path: ["envelope", "builtFrom"],
        message: `a production plan is built from a ${need}` });
    }
  }
  if (doc.body.piece.kind === "video" && !have.includes("video-brief")) {
    ctx.addIssue({ code: "custom", path: ["envelope", "builtFrom"],
      message: "a video is planned from its video-brief" });
  }
});
export type MarketingProductionPlan =
  z.infer<typeof MarketingProductionPlan>;

/** Template heading -> body key. */
export const MARKETING_PRODUCTION_PLAN_SECTIONS = {
  "Piece": "piece",
  "Destinations": "destinations",
  "Routes": "routes",
  "Edit and motion": "editAndMotion",
  "Title sheet": "titleSheet",
  "Mix sheet": "mixSheet",
  "Steps": "steps",
  "Right size": "rightSize",
  "Rights": "rights",
  "Who does what": "whoDoesWhat",
  "Shoots": "shoots",
  "Plan score": "planScore",
} as const;

/** Body keys that hold header facts and have no `## ` heading. */
export const MARKETING_PRODUCTION_PLAN_HEADER = [] as const;
