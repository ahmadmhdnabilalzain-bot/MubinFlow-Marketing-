import { z } from "zod";
import { text } from "./primitives";
import {
  marketingOptionalSection,
  marketingProse,
  marketingTable,
} from "./marketing-fields";

/** The ten areas of the release scorecard and their weights. */
export const MARKETING_SCORECARD_AREAS = {
  "objective-and-audience-fit": 10,
  "concept-and-originality": 10,
  "story-and-script": 10,
  "visual-quality": 10,
  "editing-and-pacing": 15,
  "audio-and-sound": 10,
  "brand-consistency": 10,
  "factual-and-product-accuracy": 10,
  "technical-delivery": 10,
  "rights-and-safety": 5,
} as const;
type Area = keyof typeof MARKETING_SCORECARD_AREAS;
const AREAS = Object.keys(MARKETING_SCORECARD_AREAS) as [Area, ...Area[]];

const AreaScore = z.strictObject({
  area: z.enum(AREAS),
  weight: z.number().int(),
  points: z.union([
    z.number().min(0).max(15),
    z.strictObject({ notScored: text(1, 200) }),
  ]),
});

const Reference = z.strictObject({
  company: text(1, 160),
  comparison: marketingProse(400),
});

/** LEDGER 4ad: the top five of the field a piece is set beside. */
export const MARKETING_REFERENCE_COUNT = 5;

/** The release scorecard: ten areas, the five references (4ad), what
 * was not scored, the total. */
export const MarketingReleaseScorecard = marketingOptionalSection({
  passMark: z.union([z.literal(85), z.literal(90)]),
  areas: marketingTable(AreaScore),
  references: marketingTable(Reference, { min: 5, max: 5 }),
  feedersNotScored: z.array(text(1, 300)),
  total: z.number().min(0).max(100),
});

/** The eight critical failures of the quality bar, in its order. */
export const MARKETING_CRITICAL_FAILURES = ["unsupported-claim",
  "product-wrong", "rights-missing", "private-data", "restriction-broken",
  "file-not-approved", "audio-unintelligible", "text-changes-meaning",
] as const;

const Failure = z.strictObject({
  failure: z.enum(MARKETING_CRITICAL_FAILURES),
  checked: z.boolean(),
  found: z.boolean(),
  evidence: marketingProse(500),
});

/** Each critical failure: checked, found or not, with its evidence. */
export const MarketingCriticalFailures = marketingOptionalSection({
  checks: marketingTable(Failure),
});

const Answer = z.strictObject({
  question: z.number().int().min(1).max(10),
  answer: z.enum(["yes", "no", "unsure"]),
  timecode: text(1, 60),
  answeredBy: z.enum(["viewer-report", "person"]),
});

/** The ten questions of the final watch and who answered each. */
export const MarketingFinalWatch = marketingOptionalSection({
  answers: marketingTable(Answer),
});

type Ctx = z.RefinementCtx;
type Rec = {
  decision: { decision: string };
  releaseScorecard?: z.infer<typeof MarketingReleaseScorecard> | undefined;
  criticalFailuresChecked?:
    z.infer<typeof MarketingCriticalFailures> | undefined;
  finalWatch?: z.infer<typeof MarketingFinalWatch> | undefined;
};
const fail = (ctx: Ctx, path: (string | number)[], message: string) =>
  ctx.addIssue({ code: "custom", path, message });

function checkScorecard(b: Rec, ctx: Ctx, signs: boolean) {
  const s = b.releaseScorecard;
  if (!s || !("areas" in s)) return;
  const names = s.areas.map((a) => a.area);
  for (const n of AREAS) {
    if (names.filter((x) => x === n).length !== 1) {
      fail(ctx, ["releaseScorecard", "areas"], `the scorecard has ${n} once`);
    }
  }
  s.areas.forEach((a, i) => {
    const w = MARKETING_SCORECARD_AREAS[a.area];
    if (a.weight !== w) {
      fail(ctx, ["releaseScorecard", "areas", i, "weight"],
        `the weight of ${a.area} is ${w}`);
    }
    if (typeof a.points === "number" && a.points > w) {
      fail(ctx, ["releaseScorecard", "areas", i, "points"],
        "points do not pass the weight");
    }
  });
  const refs = new Set(s.references.map((r) => r.company.trim()
    .toLowerCase()));
  if (refs.size !== MARKETING_REFERENCE_COUNT) {
    fail(ctx, ["releaseScorecard", "references"],
      "the comparison names five distinct reference companies");
  }
  const sum = s.areas.reduce((n, a) =>
    n + (typeof a.points === "number" ? a.points : 0), 0);
  if (Math.abs(sum - s.total) > 0.05) {
    fail(ctx, ["releaseScorecard", "total"], "the total is the sum of areas");
  }
  const unscored = s.areas.some((a) => typeof a.points !== "number");
  if (signs && (unscored || s.total < s.passMark)) {
    fail(ctx, ["decision", "decision"],
      "a piece signs off only with every area scored and the pass mark met");
  }
}

function checkFailures(b: Rec, ctx: Ctx, signs: boolean) {
  const c = b.criticalFailuresChecked;
  if (!c || !("checks" in c)) return;
  const names = c.checks.map((x) => x.failure);
  for (const n of MARKETING_CRITICAL_FAILURES) {
    if (names.filter((x) => x === n).length !== 1) {
      fail(ctx, ["criticalFailuresChecked", "checks"], `${n} is checked once`);
    }
  }
  c.checks.forEach((x, i) => {
    if (x.found && !x.checked) {
      fail(ctx, ["criticalFailuresChecked", "checks", i, "found"],
        "a failure is found only by a check");
    }
  });
  if (signs && c.checks.some((x) => x.found || !x.checked)) {
    fail(ctx, ["decision", "decision"],
      "a piece with a critical failure, or one not checked, is not signed off");
  }
}

function checkWatch(b: Rec, ctx: Ctx, signs: boolean) {
  const w = b.finalWatch;
  if (!w || !("answers" in w)) return;
  const qs = w.answers.map((a) => a.question);
  for (let q = 1; q <= 10; q++) {
    if (qs.filter((x) => x === q).length !== 1) {
      fail(ctx, ["finalWatch", "answers"], `question ${q} is answered once`);
    }
  }
  if (signs && w.answers.some((a) => a.answer !== "yes")) {
    fail(ctx, ["decision", "decision"],
      "a no returns the piece and an unsure holds it");
  }
}

/** The rules across the decision and its release record. */
export function checkReleaseRecord(b: Rec, ctx: Ctx) {
  const signs = b.decision.decision !== "decline";
  checkScorecard(b, ctx, signs);
  checkFailures(b, ctx, signs);
  checkWatch(b, ctx, signs);
}
