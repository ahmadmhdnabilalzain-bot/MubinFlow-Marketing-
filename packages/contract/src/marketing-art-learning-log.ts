import { z } from "zod";
import { IsoDate, text } from "./primitives";
import {
  MarketingCount,
  MarketingEvidence,
  MarketingOwner,
  MarketingCalendarMonth,
  marketingOrNotApplicable,
  marketingProse,
  marketingTable,
} from "./marketing-fields";
import { marketingArtifact } from "./marketing-envelope";
import { boundedText } from "./marketing-bounds";

const Test = z.strictObject({
  testId: boundedText(1, 40, "id"),
  hypothesis: marketingProse(500),
  variable: text(1, 200),
  variants: z.array(text(1, 200)).min(2),
  audience: text(1, 200),
  start: IsoDate,
  end: IsoDate,
  result: z.enum(["winner", "no-difference", "inconclusive"]),
  sample: MarketingCount,
  enough: z.boolean(),
  limits: marketingProse(500),
  decision: z.enum(["adopt", "repeat", "drop", "park"]),
});

const Finding = z.strictObject({
  finding: marketingProse(400),
  outcome: z.enum(["worked", "did-not-work"]),
  evidence: marketingProse(500),
  basis: MarketingEvidence,
  sure: z.enum(["high", "medium", "low"]),
});

const Correction = z.strictObject({
  fault: marketingProse(300),
  times: z.number().int().min(2),
  cameBackFrom: z.array(MarketingOwner).min(1),
  fix: marketingProse(300),
  lineToChange: text(1, 300),
});

const Next = z.strictObject({
  change: marketingProse(300),
  basedOn: text(1, 200),
  owner: MarketingOwner,
});

const Withdrawn = z.strictObject({
  learning: marketingProse(300),
  learnedIn: MarketingCalendarMonth,
  why: marketingProse(400),
});

/** The body of a learning log, one key per template section. */
export const MarketingLearningLogBody = z.strictObject({
  period: MarketingCalendarMonth,
  tests: marketingOrNotApplicable(marketingTable(Test, { min: 1 })),
  findings: marketingTable(Finding, { min: 1 }),
  recurringCorrections: marketingOrNotApplicable(
    marketingTable(Correction, { min: 1 })),
  nextPeriod: marketingTable(Next, { min: 1 }),
  withdrawn: marketingOrNotApplicable(marketingTable(Withdrawn, { min: 1 })),
});
export type MarketingLearningLogBody =
  z.infer<typeof MarketingLearningLogBody>;

type Ctx = z.RefinementCtx;
const fail = (ctx: Ctx, path: (string | number)[], message: string) =>
  ctx.addIssue({ code: "custom", path: ["body", ...path], message });

function checkTests(b: MarketingLearningLogBody, ctx: Ctx) {
  if (!Array.isArray(b.tests)) return;
  b.tests.forEach((t, i) => {
    if (t.end < t.start) {
      fail(ctx, ["tests", i, "end"], "a test ends on or after its start");
    }
    if (t.result === "winner" && !t.enough) {
      fail(ctx, ["tests", i, "result"],
        "no winner is named from a sample that is not enough");
    }
    if (t.decision === "adopt" && t.result !== "winner") {
      fail(ctx, ["tests", i, "decision"], "only a winner is adopted");
    }
  });
  const ids = b.tests.map((t) => t.testId);
  ids.forEach((id, i) => {
    if (ids.indexOf(id) !== i) {
      fail(ctx, ["tests", i, "testId"], "one row for each test id");
    }
  });
}

function checkFindings(b: MarketingLearningLogBody, ctx: Ctx) {
  b.findings.forEach((f, i) => {
    if (f.basis === "assumed" && f.sure === "high") {
      fail(ctx, ["findings", i, "sure"], "an assumption is never high");
    }
  });
}

/** The whole learning log: frame and body. */
export const MarketingLearningLog = marketingArtifact(
  "learning-log", MarketingLearningLogBody,
).superRefine((doc, ctx) => {
  checkTests(doc.body, ctx);
  checkFindings(doc.body, ctx);
  const have = doc.envelope.builtFrom.map((r) => r.artifact);
  if (!have.includes("performance-report")) {
    ctx.addIssue({ code: "custom", path: ["envelope", "builtFrom"],
      message: "a learning log is built from the period's reports" });
  }
});
export type MarketingLearningLog = z.infer<typeof MarketingLearningLog>;

/** Template heading -> body key. */
export const MARKETING_LEARNING_LOG_SECTIONS = {
  "Tests": "tests",
  "Findings": "findings",
  "Recurring corrections": "recurringCorrections",
  "Next period": "nextPeriod",
  "Withdrawn": "withdrawn",
} as const;

/** Body keys that hold header facts and have no `## ` heading. */
export const MARKETING_LEARNING_LOG_HEADER = ["period"] as const;
