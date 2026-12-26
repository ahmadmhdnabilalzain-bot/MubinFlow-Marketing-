import { z } from "zod";
import { IsoDate, Lang, text } from "./primitives";
import {
  MarketingMeasure,
  marketingOrNotApplicable,
  marketingProse,
  marketingSection,
  marketingTable,
} from "./marketing-fields";
import { marketingArtifact } from "./marketing-envelope";
import {
  marketingCheckWebsiteGrade, marketingWebsiteGradeShape,
} from "./marketing-art-website-grade";
import { MarketingAgentId } from "./marketing-org";
import { MarketingPointId, MarketingPointKind } from "./marketing-points";
import {
  MARKETING_PATH_CHARS, MARKETING_URL_CHARS, boundedText,
} from "./marketing-bounds";

const Round = marketingSection({
  round: z.number().int().min(1),
  stagingUrl: boundedText(1, MARKETING_URL_CHARS, "url"),
  buildReference: z.strictObject({ ref: boundedText(1, 120, "id"),
    date: IsoDate }),
  pages: marketingTable(z.strictObject({
    path: boundedText(1, MARKETING_PATH_CHARS, "path"),
    lang: Lang,
    dir: z.enum(["ltr", "rtl"]),
    state: z.enum(["new", "changed", "unchanged"]),
  }), { min: 1 }),
  changedSinceLastRound: marketingOrNotApplicable(marketingProse(800)),
});

const Check = z.strictObject({
  check: text(1, 120),
  result: z.enum(["pass", "fail"]),
  evidence: text(1, 200),
});

const BuildAndTests = marketingSection({
  checks: marketingTable(Check, { min: 1 }),
  lab: z.strictObject({
    lcp: MarketingMeasure,
    cls: z.number().min(0),
    weight: MarketingMeasure,
    method: text(1, 200),
    date: IsoDate,
  }),
});

const EventRow = z.strictObject({
  event: text(1, 60),
  trigger: text(1, 200),
  system: text(1, 200),
  testMethod: text(1, 200),
  result: text(1, 200),
});

const Tracking = marketingSection({
  events: marketingTable(EventRow, { min: 1 }),
  publishedVersionName: text(1, 120),
});

const Finding = z.strictObject({
  point: MarketingPointId,
  by: MarketingAgentId,
  kind: MarketingPointKind,
  words: text(1, 300),
  answer: text(1, 300),
  closedBy: z.union([MarketingAgentId, z.literal("open")]),
});

const Findings = marketingOrNotApplicable(marketingSection({
  points: marketingTable(Finding, { min: 1 }),
}));

const Left = marketingOrNotApplicable(z.array(text(1, 300)).min(1));

type Issue = (path: (string | number)[], message: string) => void;

function checkFindings(b: z.infer<typeof Body>, add: Issue) {
  const first = b.round.round === 1;
  const none = "notApplicable" in b.findingsOfTheLastRound;
  if (first && !none) {
    add(["findingsOfTheLastRound"], "round 1 has no earlier round");
  }
  if (!first && none) {
    add(["findingsOfTheLastRound"],
      "a later round answers the findings of the one before");
  }
  if ("points" in b.findingsOfTheLastRound) {
    b.findingsOfTheLastRound.points.forEach((p, i) => {
      const shut = p.closedBy !== "open" && p.closedBy !== p.by;
      if (p.kind === "blocking" && shut) {
        add(["findingsOfTheLastRound", "points", i, "closedBy"],
          "only the reviewer who raised a blocking point closes it");
      }
    });
  }
}

/** The body of a built website round, one key per template section. */
const Body = z.strictObject({
  round: Round,
  buildAndTests: BuildAndTests,
  tracking: Tracking,
  findingsOfTheLastRound: Findings,
  whatIsLeft: Left,
  /** SHA-256 of the built site's files. Written only by the runner that
   * files a build, from the built folder; never by an agent. */
  contentHash: z.string().regex(/^[0-9a-f]{64}$/).optional(),
  ...marketingWebsiteGradeShape,
});

/** The body, with round 1 and the later rounds held to their rules. */
export const MarketingWebsiteBuildBody = Body.superRefine((b, ctx) => {
  const add: Issue = (path, message) =>
    ctx.addIssue({ code: "custom", path, message });
  checkFindings(b, add);
  marketingCheckWebsiteGrade(b, add);
});
export type MarketingWebsiteBuildBody =
  z.infer<typeof MarketingWebsiteBuildBody>;

/** The whole built website round: frame and body. */
export const MarketingWebsiteBuild =
  marketingArtifact("website-build", MarketingWebsiteBuildBody);
export type MarketingWebsiteBuild = z.infer<typeof MarketingWebsiteBuild>;

/** Template heading -> body key (the header block is the frame). */
export const MARKETING_WEBSITE_BUILD_SECTIONS = {
  "Round": "round",
  "Build and tests": "buildAndTests",
  "Tracking": "tracking",
  "Findings of the last round": "findingsOfTheLastRound",
  "What is left": "whatIsLeft",
  "Grade": "grade",
  "Review loop": "reviewLoop",
} as const;

/** Body keys that hold header facts and have no `## ` heading. */
export const MARKETING_WEBSITE_BUILD_HEADER = ["contentHash"] as const;
