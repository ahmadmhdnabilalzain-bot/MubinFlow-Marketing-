import { z } from "zod";
import { text } from "./primitives";
import {
  MarketingOwner,
  marketingOrNotApplicable,
  marketingProse,
  marketingSection,
  marketingTable,
} from "./marketing-fields";
import { marketingArtifact } from "./marketing-envelope";
import { requireBuiltFrom } from "./marketing-attention-case";
import { boundedText } from "./marketing-bounds";

const Shot = z.strictObject({
  id: boundedText(1, 40, "id"),
  asset: text(1, 120),
  in: z.number().min(0),
  out: z.number().positive(),
  why: marketingProse(300),
});

const Structure = marketingSection({
  firstTwoSeconds: marketingProse(400),
  beats: z.array(marketingProse(300)).min(1),
  end: marketingProse(400),
});

const Issue = z.strictObject({
  issue: marketingProse(300),
  owner: MarketingOwner,
});

/** The body of a rough cut, one key per template section or header. */
export const MarketingRoughCutBody = z.strictObject({
  shots: marketingTable(Shot, { min: 1 }),
  structure: Structure,
  lengthSeconds: z.number().positive(),
  rhythm: marketingProse(500),
  timelineRef: boundedText(1, 160, "id"),
  draftRef: boundedText(1, 160, "id"),
  openIssues: marketingOrNotApplicable(marketingTable(Issue, { min: 1 })),
});
export type MarketingRoughCutBody = z.infer<typeof MarketingRoughCutBody>;

type Ctx = z.RefinementCtx;
const fail = (ctx: Ctx, path: (string | number)[], message: string) =>
  ctx.addIssue({ code: "custom", path: ["body", ...path], message });

/** The length of a cut: the sum of the shots as taken. */
export const marketingCutLength = (shots: readonly
{ in: number; out: number }[]): number =>
  shots.reduce((n, s) => n + (s.out - s.in), 0);

function checkShots(b: MarketingRoughCutBody, ctx: Ctx) {
  const ids = b.shots.map((s) => s.id);
  b.shots.forEach((s, i) => {
    if (ids.indexOf(s.id) !== i) {
      fail(ctx, ["shots", i, "id"], `shot ${s.id} is cut once`);
    }
    if (s.out <= s.in) {
      fail(ctx, ["shots", i, "out"], "a shot ends after it starts");
    }
  });
  const sum = marketingCutLength(b.shots);
  if (Math.abs(sum - b.lengthSeconds) > 0.1) {
    fail(ctx, ["lengthSeconds"],
      "the length is the sum of the shots, within a tenth of a second");
  }
}

/** The whole rough cut: frame and body. */
export const MarketingRoughCut = marketingArtifact(
  "rough-cut", MarketingRoughCutBody,
).superRefine((doc, ctx) => {
  checkShots(doc.body, ctx);
  requireBuiltFrom(doc, ctx, ["production-plan"], "a rough cut");
});
export type MarketingRoughCut = z.infer<typeof MarketingRoughCut>;

/** Template heading -> body key. */
export const MARKETING_ROUGH_CUT_SECTIONS = {
  "Shots": "shots",
  "Structure": "structure",
  "Length": "lengthSeconds",
  "Rhythm": "rhythm",
  "Timeline": "timelineRef",
  "Draft": "draftRef",
  "Open issues": "openIssues",
} as const;

/** Body keys that hold header facts and have no `## ` heading. */
export const MARKETING_ROUGH_CUT_HEADER = [] as const;
