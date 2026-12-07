import { z } from "zod";
import { Money, text } from "./primitives";
import {
  marketingOptionalSection,
  marketingProse,
  marketingSection,
  marketingTable,
  MarketingOwner,
} from "./marketing-fields";
import { marketingArtifact } from "./marketing-envelope";
import { MarketingAgentId } from "./marketing-org";
import { marketingNoPromise } from "./marketing-assessment";
import { MarketingContentKind } from "./marketing-product-ids";
import { MarketingTargetOpen, MarketingTargetRow } from
  "./marketing-targets";

/** The nine disciplines and the agent that assesses each. */
export const MARKETING_ASSESSMENT_MAKERS = {
  social: "social-media-manager",
  copy: "copywriter",
  design: "graphic-designer",
  arabic: "arabic-editor",
  search: "seo-specialist",
  paid: "ppc-specialist",
  conversion: "cro-specialist",
  lifecycle: "crm-email-specialist",
  website: "web-developer",
} as const;
export const MarketingDiscipline = z.enum(
  Object.keys(MARKETING_ASSESSMENT_MAKERS) as
    [keyof typeof MARKETING_ASSESSMENT_MAKERS,
      ...(keyof typeof MARKETING_ASSESSMENT_MAKERS)[]]);
export type MarketingDiscipline = z.infer<typeof MarketingDiscipline>;

const Three = z.strictObject({
  thing: marketingNoPromise(300),
  because: z.array(text(1, 40)).min(1),
  discipline: MarketingDiscipline,
});

const Saw = z.strictObject({
  discipline: MarketingDiscipline,
  by: MarketingAgentId,
  digest: marketingNoPromise(500),
  version: z.number().int().min(1),
});

const Point = z.strictObject({
  point: marketingNoPromise(400),
  dossierFindings: z.array(text(1, 40)).min(1),
});

const Today = z.enum(["yes", "after-connection", "not-yet"]);

const Action = z.strictObject({
  id: text(1, 40),
  window: z.enum(["days-1-30", "days-31-60", "days-61-90"]),
  action: marketingNoPromise(400),
  discipline: MarketingDiscipline,
  owner: MarketingOwner,
  needsFromClient: marketingProse(300),
  measuredBy: marketingProse(300),
  productToday: Today,
  connection: text(1, 120).optional(),
});

const Buys = z.strictObject({
  kind: MarketingContentKind,
  perWeek: z.number().int().min(0),
});

const Tier = z.strictObject({
  tier: z.enum(["lean", "standard", "ambitious"]),
  monthlyContent: Money,
  monthlyBoosting: Money,
  buys: marketingTable(Buys),
  holds: z.array(text(1, 40)).min(1),
  leavesOut: z.array(text(1, 300)),
  // What this tier aims at: a larger sum reaches further.
  targets: z.array(MarketingTargetRow),
  noBasisYet: z.array(MarketingTargetOpen),
});

const Wait = z.strictObject({
  measure: text(1, 200),
  access: text(1, 200),
});

const Against = z.strictObject({
  what: text(1, 200),
  why: marketingProse(400),
});

const Measures = marketingSection({
  fromFirstDay: z.array(text(1, 300)).min(1),
  waitsForAccess: marketingTable(Wait),
});

const NotDoing = marketingSection({
  advisedAgainst: marketingTable(Against),
  claimsWeWillNotMake: z.array(text(1, 300)).min(1),
});

// Where the brief says "not known", what the recommendation assumed.
const Assumed = z.strictObject({
  field: text(1, 120),
  assumed: marketingProse(300),
  because: marketingProse(300),
});

const fils = (m: string) => Number(m.replace(".", ""));

/** The body of the agency's recommendation. */
export const MarketingAgencyRecommendationBody = marketingSection({
  summary: marketingNoPromise(1200),
  threeThings: marketingTable(Three, { min: 3, max: 3 }),
  whatWeSaw: marketingTable(Saw, { min: 9, max: 9 }),
  diagnosis: marketingTable(Point, { min: 1 }),
  programme: marketingTable(Action, { min: 3 }),
  tiers: marketingTable(Tier, { min: 3, max: 3 }),
  measures: Measures,
  notDoing: NotDoing,
  assumed: marketingOptionalSection({
    assumptions: marketingTable(Assumed, { min: 1 }) }),
  openQuestions: z.array(text(1, 300)),
  ask: marketingNoPromise(600),
}).superRefine((b, ctx) => {
  const bad = (path: (string | number)[], message: string) =>
    ctx.addIssue({ code: "custom", path, message });
  const seen = new Set<string>();
  b.whatWeSaw.forEach((s, i) => {
    if (seen.has(s.discipline)) {
      bad(["whatWeSaw", i, "discipline"], "a discipline is named once");
    }
    seen.add(s.discipline);
    if (s.by !== MARKETING_ASSESSMENT_MAKERS[s.discipline]) {
      bad(["whatWeSaw", i, "by"],
        `${s.discipline} is assessed by `
        + MARKETING_ASSESSMENT_MAKERS[s.discipline]);
    }
  });
  const windows = new Set(b.programme.map((a) => a.window));
  for (const w of ["days-1-30", "days-31-60", "days-61-90"]) {
    if (!windows.has(w as never)) bad(["programme"], `no action in ${w}`);
  }
  b.programme.forEach((a, i) => {
    const need = a.productToday === "after-connection";
    if (need !== (a.connection !== undefined)) {
      bad(["programme", i, "connection"],
        "name the connection exactly when the product waits for one");
    }
  });
  const order = b.tiers.map((t) => t.tier).join();
  if (order !== "lean,standard,ambitious") {
    bad(["tiers"], "the tiers are lean, standard and ambitious, in order");
  }
  const sum = (t: (typeof b.tiers)[number]) =>
    fils(t.monthlyContent) + fils(t.monthlyBoosting);
  b.tiers.forEach((t, i) => {
    const prev = b.tiers[i - 1];
    if (prev && sum(t) <= sum(prev)) {
      bad(["tiers", i], "each tier costs more than the one before");
    }
    t.holds.forEach((id, j) => {
      if (!b.programme.some((a) => a.id === id)) {
        bad(["tiers", i, "holds", j], `${id} is not an action`);
      }
    });
  });
});
export type MarketingAgencyRecommendationBody =
  z.infer<typeof MarketingAgencyRecommendationBody>;

/** The whole recommendation: the reviewers state their department. */
export const MarketingAgencyRecommendation = marketingArtifact(
  "agency-recommendation", MarketingAgencyRecommendationBody)
  .superRefine((d, ctx) => {
    const chosen = d.envelope.clientApproval;
    if (chosen && !/^Tier chosen: (lean|standard|ambitious|none)\./
      .test(chosen.proof)) {
      ctx.addIssue({ code: "custom",
        path: ["envelope", "clientApproval", "proof"],
        message: "the choice names the tier, or none" });
    }
    d.envelope.reviews.forEach((r, i) => {
      if (!r.note) {
        ctx.addIssue({ code: "custom",
          path: ["envelope", "reviews", i, "note"],
          message: "a review states its department's position" });
      }
    });
  });
export type MarketingAgencyRecommendation =
  z.infer<typeof MarketingAgencyRecommendation>;

/** Template heading -> body key. */
export const MARKETING_AGENCY_RECOMMENDATION_SECTIONS = {
  "Summary": "summary",
  "The three things that matter most": "threeThings",
  "What we saw": "whatWeSaw",
  "Diagnosis": "diagnosis",
  "Programme, first 90 days": "programme",
  "Tiers": "tiers",
  "What is measured": "measures",
  "What we advise against": "notDoing",
  "What we assumed": "assumed",
  "Questions for you": "openQuestions",
  "The choice": "ask",
} as const;

export const MARKETING_AGENCY_RECOMMENDATION_HEADER = [] as const;
