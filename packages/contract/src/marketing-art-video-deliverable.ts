import { z } from "zod";
import {
  marketingOrNotApplicable,
  marketingProse,
  marketingSection,
  marketingTable,
} from "./marketing-fields";
import { marketingArtifact } from "./marketing-envelope";
import {
  MarketingCasePointer,
  checkBuiltFrom,
  requireBuiltFrom,
} from "./marketing-attention-case";
import {
  MARKETING_SCORE_LINES,
  MarketingAiUse,
  MarketingCheckItem,
  MarketingDeliveredFile,
  MarketingDisclosure,
  MarketingHeldItem,
  MarketingMakerScore,
  MarketingManifestRow,
  MarketingPieceCost,
  MarketingVideoChange,
} from "./marketing-art-video-deliverable-rows";
import { boundedText } from "./marketing-bounds";

const Summary = marketingSection({
  pieceId: boundedText(1, 60, "id"),
  job: marketingProse(300),
  leadingPiece: z.boolean(),
});

const Scores = marketingSection({
  lines: marketingTable(MarketingMakerScore),
  total: z.number().int().min(0).max(110),
});

const Rights = marketingSection({
  manifest: marketingTable(MarketingManifestRow, { min: 1 }),
  aiUse: marketingOrNotApplicable(marketingTable(MarketingAiUse, { min: 1 })),
  disclosure: marketingTable(MarketingDisclosure, { min: 1 }),
});

/** The body of a video deliverable, one key per template section. */
export const MarketingVideoDeliverableBody = z.strictObject({
  summary: Summary,
  attentionCase: MarketingCasePointer,
  files: marketingTable(MarketingDeliveredFile, { min: 1 }),
  checkReport: marketingTable(MarketingCheckItem, { min: 1 }),
  makersScores: Scores,
  rightsAndAssets: Rights,
  cost: MarketingPieceCost,
  stillToConfirm: marketingOrNotApplicable(
    marketingTable(MarketingHeldItem, { min: 1 })),
  changelog: marketingTable(MarketingVideoChange, { min: 1 }),
});
export type MarketingVideoDeliverableBody =
  z.infer<typeof MarketingVideoDeliverableBody>;

type Body = MarketingVideoDeliverableBody;
type Ctx = z.RefinementCtx;
const fail = (ctx: Ctx, path: (string | number)[], message: string) =>
  ctx.addIssue({ code: "custom", path: ["body", ...path], message });

function checkReport(b: Body, ctx: Ctx) {
  const seen = new Set<number>();
  b.checkReport.forEach((r, i) => {
    if (seen.has(r.item)) fail(ctx, ["checkReport", i, "item"], "one row each");
    seen.add(r.item);
    if (r.result === "fail" && !r.action) {
      fail(ctx, ["checkReport", i, "action"], "each fail has its action");
    }
  });
  const held = b.checkReport.some((r) =>
    r.result === "held-for-a-person" || r.result === "person-to-confirm");
  if (held && "notApplicable" in b.stillToConfirm) {
    fail(ctx, ["stillToConfirm"], "an item held for a person is listed");
  }
}

function checkScores(b: Body, ctx: Ctx) {
  const names = b.makersScores.lines.map((l) => l.line);
  for (const n of MARKETING_SCORE_LINES) {
    if (names.filter((x) => x === n).length !== 1) {
      fail(ctx, ["makersScores", "lines"], `the sheet scores ${n} once`);
    }
  }
  const sum = b.makersScores.lines.reduce((n, l) =>
    n + (typeof l.score === "number" ? l.score : 0), 0);
  if (sum !== b.makersScores.total) {
    fail(ctx, ["makersScores", "total"], "the total is the sum of the lines");
  }
}

function checkFilesAndCost(b: Body, ctx: Ctx) {
  const ids = b.files.map((f) => f.destinationId);
  b.rightsAndAssets.disclosure.forEach((d, i) => {
    if (!ids.includes(d.destinationId)) {
      fail(ctx, ["rightsAndAssets", "disclosure", i, "destinationId"],
        "a disclosure names a destination of the files");
    }
  });
  const c = b.cost;
  if (typeof c.actual === "number" && c.actual > 2 * c.estimate
    && c.operatorRelease === null) {
    fail(ctx, ["cost", "operatorRelease"],
      "a cost past twice the estimate needs the operator's release");
  }
}

const REQUIRED_REFS = ["production-plan", "rough-cut", "grade-pass",
  "sound-pass"];
const IDENTITY = ["brand-guidelines", "creative-brief"];

/** The whole video deliverable: frame and body. */
export const MarketingVideoDeliverable = marketingArtifact(
  "video-deliverable", MarketingVideoDeliverableBody,
).superRefine((doc, ctx) => {
  checkReport(doc.body, ctx);
  checkScores(doc.body, ctx);
  checkFilesAndCost(doc.body, ctx);
  requireBuiltFrom(doc, ctx, IDENTITY, "a video deliverable");
  checkBuiltFrom(doc, doc.body.attentionCase.caseOf, ctx,
    ["body", "attentionCase", "caseOf"]);
  const have = doc.envelope.builtFrom.map((r) => r.artifact);
  for (const need of REQUIRED_REFS) {
    if (!have.includes(need as never)) {
      ctx.addIssue({ code: "custom", path: ["envelope", "builtFrom"],
        message: `a video deliverable is built from a ${need}` });
    }
  }
});
export type MarketingVideoDeliverable =
  z.infer<typeof MarketingVideoDeliverable>;

/** Template heading -> body key. */
export const MARKETING_VIDEO_DELIVERABLE_SECTIONS = {
  "Summary": "summary",
  "Attention case": "attentionCase",
  "Files": "files",
  "Check report": "checkReport",
  "Maker's scores": "makersScores",
  "Rights and assets": "rightsAndAssets",
  "Cost": "cost",
  "Still to confirm": "stillToConfirm",
  "Changelog": "changelog",
} as const;

/** Body keys that hold header facts and have no `## ` heading. */
export const MARKETING_VIDEO_DELIVERABLE_HEADER = [] as const;
