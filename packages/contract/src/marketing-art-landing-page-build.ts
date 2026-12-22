import { z } from "zod";
import { IsoDate, Lang, Money, text } from "./primitives";
import {
  MarketingCount,
  MarketingGulfTime,
  MarketingMeasure,
  MarketingOwner,
  marketingKnown,
  marketingOrNotApplicable,
  marketingProse,
  marketingSection,
  marketingTable,
} from "./marketing-fields";
import { marketingArtifact } from "./marketing-envelope";
import { MarketingFileRef } from "./marketing-product-ids";
import {
  MARKETING_PATH_CHARS, MARKETING_URL_CHARS, boundedText,
} from "./marketing-bounds";

const Summary = marketingSection({
  stagingUrl: boundedText(1, MARKETING_URL_CHARS, "url"),
  liveUrl: z.strictObject({ url: boundedText(1, MARKETING_URL_CHARS, "url"),
    isLive: z.boolean() }),
  buildReference: z.strictObject({ ref: boundedText(1, 120, "id"),
    date: IsoDate }),
  pages: marketingTable(z.strictObject({
    path: boundedText(1, MARKETING_PATH_CHARS, "path"),
    lang: Lang,
    dir: z.enum(["ltr", "rtl"]),
  }), { min: 1 }),
});

const Inputs = marketingSection({
  gaps: marketingTable(z.strictObject({
    gap: marketingProse(500),
    answeredBy: MarketingOwner,
    date: IsoDate,
  })),
});

const Stack = marketingSection({
  platform: text(1, 200),
  why: marketingProse(500),
  yearlyUpkeep: marketingKnown(Money),
});

const Kb = MarketingMeasure;

const Budget = z.strictObject({
  html: Kb,
  css: Kb,
  javascript: Kb,
  hero: Kb,
  fonts: Kb,
  total: Kb,
  thirdPartyRequests: MarketingCount,
});

const Performance = marketingSection({
  budget: Budget,
  lab: z.strictObject({
    lcp: MarketingMeasure,
    cls: z.number().min(0),
    weight: MarketingMeasure,
    requests: MarketingCount,
    method: text(1, 200),
    date: IsoDate,
  }),
  interaction: z.strictObject({
    kind: z.enum(["inp", "total-blocking-time"]),
    value: MarketingMeasure,
  }),
  mainAssets: z.strictObject({
    heroFormat: text(1, 120),
    hero: Kb,
    fontFiles: text(1, 200),
    fontsTotal: Kb,
  }),
  fieldData: marketingKnown(marketingProse(500)),
});

const Accessibility = marketingSection({
  checksRun: marketingProse(800),
  defectsOpen: z.union([z.array(text(1, 300)).min(1), z.literal("none")]),
  hreflang: text(1, 300),
  numeralStyle: z.enum(["western", "arabic-indic"]),
});

const Form = marketingSection({
  fields: marketingTable(z.strictObject({
    field: text(1, 80),
    reason: text(1, 200),
  }), { min: 1 }),
  hiddenFields: z.array(text(1, 60)),
  phoneFormat: z.strictObject({
    accepted: text(1, 200),
    stored: text(1, 120),
  }),
  spamControls: marketingProse(500),
  destination: z.strictObject({
    where: marketingProse(300),
    owner: MarketingOwner,
  }),
  failurePath: marketingProse(500),
  thankYouState: marketingProse(500),
  conversionEvent: z.strictObject({
    event: text(1, 60),
    fires: text(1, 200),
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
  consentBehaviour: marketingProse(500),
  events: marketingTable(EventRow, { min: 1 }),
  serverSide: marketingOrNotApplicable(marketingProse(500)),
  containerId: boundedText(1, 80, "id"),
  publishedVersionName: text(1, 120),
});

const Search = marketingSection({
  title: text(1, 200),
  description: text(1, 300),
  canonical: text(1, 200),
  robots: text(1, 200),
  sitemap: z.enum(["in", "out"]),
  schema: marketingOrNotApplicable(marketingProse(300)),
});

const Rollback = marketingSection({
  restorePointLocation: text(1, 200),
  restorePointTime: MarketingGulfTime,
  rollbackSteps: marketingProse(500),
  rollbackTime: MarketingMeasure,
});

const Maintenance = marketingSection({
  owners: z.strictObject({
    domain: marketingKnown(MarketingOwner),
    hosting: marketingKnown(MarketingOwner),
    tagsAndAnalytics: marketingKnown(MarketingOwner),
    crm: marketingKnown(MarketingOwner),
  }),
  renewals: z.strictObject({
    domain: marketingKnown(IsoDate),
    certificate: marketingKnown(IsoDate),
  }),
  handOverNotes: z.strictObject({
    where: text(1, 200),
    languages: z.array(Lang).min(1),
  }),
  standingRelease: text(1, 300),
});

const Grade = marketingSection({
  level: z.enum(["weekend", "agency-scale"]),
  premium: z.boolean(),
  authored3d: marketingTable(z.strictObject({
    ref: MarketingFileRef,
    what: text(1, 200),
  })),
});

const ReviewRound = z.strictObject({
  round: z.number().int().min(1),
  films: z.array(MarketingFileRef).min(2),
  referenceFilms: z.array(MarketingFileRef).min(1),
  critique: marketingProse(800),
  critiqueBy: z.literal("quality-reviewer"),
  verdict: z.enum(["fix", "accept"]),
  fixes: marketingProse(800),
  date: IsoDate,
});

const ReviewLoop = marketingOrNotApplicable(marketingSection({
  rounds: marketingTable(ReviewRound, { min: 1 }),
}));

const MIN_PREMIUM_ROUNDS = 3;
const MODEL_FILE = /\.(glb|gltf)$/i;

type Issue = (path: (string | number)[], message: string) => void;

function checkGrade(g: z.infer<typeof Grade>, add: Issue) {
  if (g.level !== "agency-scale") return;
  if (!g.authored3d.some((a) => MODEL_FILE.test(a.ref))) {
    add(["grade", "authored3d"],
      "agency-scale needs an authored 3D file ending .glb or .gltf");
  }
}

function checkRounds(
  rounds: z.infer<typeof ReviewRound>[], add: Issue,
) {
  if (rounds.length < MIN_PREMIUM_ROUNDS) {
    add(["reviewLoop", "rounds"],
      `premium needs at least ${MIN_PREMIUM_ROUNDS} review rounds`);
  }
  rounds.forEach((r, i) => {
    const last = i === rounds.length - 1;
    if (r.round !== i + 1) {
      add(["reviewLoop", "rounds", i, "round"],
        `rounds are numbered 1 to n in order; this is ${i + 1}`);
    }
    if (last && r.verdict !== "accept") {
      add(["reviewLoop", "rounds", i, "verdict"],
        "the last round must be accept");
    }
    if (!last && r.verdict !== "fix") {
      add(["reviewLoop", "rounds", i, "verdict"],
        "every round but the last must be fix");
    }
  });
}

function checkPremium(b: z.infer<typeof Body>, add: Issue) {
  if (!b.grade.premium) return;
  if (!("rounds" in b.reviewLoop)) {
    add(["reviewLoop"], "premium needs a review loop, not a skip");
    return;
  }
  checkRounds(b.reviewLoop.rounds, add);
}

/** The body of the built landing page, one key per template section. */
const Body = z.strictObject({
  summary: Summary,
  inputsUsed: Inputs,
  stackAndReason: Stack,
  performance: Performance,
  accessibilityAndLanguage: Accessibility,
  formAndLeads: Form,
  tracking: Tracking,
  experimentHooks: marketingOrNotApplicable(marketingProse(500)),
  searchBasics: Search,
  restorePointAndRollback: Rollback,
  maintenance: Maintenance,
  grade: Grade,
  reviewLoop: ReviewLoop,
});

/** The body, with the grade and the review loop held to their rules. */
export const MarketingLandingPageBuildBody = Body.superRefine((b, ctx) => {
  const add: Issue = (path, message) =>
    ctx.addIssue({ code: "custom", path, message });
  checkGrade(b.grade, add);
  checkPremium(b, add);
});
export type MarketingLandingPageBuildBody =
  z.infer<typeof MarketingLandingPageBuildBody>;

/** The whole built landing page: frame and body. */
export const MarketingLandingPageBuild =
  marketingArtifact("landing-page-build", MarketingLandingPageBuildBody);
export type MarketingLandingPageBuild =
  z.infer<typeof MarketingLandingPageBuild>;

/** Template heading -> body key (the header block is the frame). */
export const MARKETING_LANDING_PAGE_BUILD_SECTIONS = {
  "Summary": "summary",
  "Inputs used": "inputsUsed",
  "Stack and reason": "stackAndReason",
  "Performance": "performance",
  "Accessibility and language": "accessibilityAndLanguage",
  "Form and leads": "formAndLeads",
  "Tracking": "tracking",
  "Experiment hooks": "experimentHooks",
  "Search basics": "searchBasics",
  "Restore point and rollback": "restorePointAndRollback",
  "Maintenance": "maintenance",
  "Grade": "grade",
  "Review loop": "reviewLoop",
} as const;

/** Body keys that hold header facts and have no `## ` heading. */
export const MARKETING_LANDING_PAGE_BUILD_HEADER = [] as const;
