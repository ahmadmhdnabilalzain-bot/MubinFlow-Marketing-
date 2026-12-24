import { z } from "zod";
import { Money, text } from "./primitives";
import { MarketingWorkService } from "./marketing-product-money";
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
import {
  MarketingContentKind, MarketingPlatformId,
} from "./marketing-product-ids";
import { MarketingTargetOpen, MarketingTargetRow } from
  "./marketing-targets";
import { boundedText } from "./marketing-bounds";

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
  id: boundedText(1, 40, "id"),
  window: z.enum(["days-1-30", "days-31-60", "days-61-90"]),
  action: marketingNoPromise(400),
  discipline: MarketingDiscipline,
  owner: MarketingOwner,
  needsFromClient: marketingProse(300),
  measuredBy: marketingProse(300),
  productToday: Today,
  connection: text(1, 120).optional(),
});

// One line of a publishing plan: what the tier publishes on a platform
// each week, and what that is for.
/** How a piece is named to a client, and the cost-table kind it is
 * made and priced as. */
export const MARKETING_PIECE_PRESENTS = {
  "picture-post": "image", "carousel": "carousel",
  "reel": "short-video", "short-film": "short-video",
  "story": "story", "creator-film": "short-video",
} as const;
const FILMS = ["reel", "short-film", "creator-film"];

const Piece = z.strictObject({
  platform: MarketingPlatformId,
  kind: MarketingContentKind,
  presents: z.enum(Object.keys(MARKETING_PIECE_PRESENTS) as
    [keyof typeof MARKETING_PIECE_PRESENTS,
      ...(keyof typeof MARKETING_PIECE_PRESENTS)[]]),
  /** Seconds, for a film. */
  lengthSeconds: z.number().int().min(1).optional(),
  perWeek: z.number().int().min(1),
  /** The price of one piece in AED, the owner's (4ml): never its cost
   * times a number. Always stated (4bo): no tier shows "prices to
   * follow". */
  priceEach: Money,
  reason: marketingProse(200),
});

/** A service's price, or the words for a price that is held (4ro). */
export const MarketingServiceLinePrice =
  z.union([Money, z.literal("price not set yet")]);

// A service sold apart from content, with its own price for the period.
const Service = z.strictObject({
  service: MarketingWorkService,
  workId: boundedText(1, 40, "id"),
  name: text(1, 80),
  priceForPeriod: MarketingServiceLinePrice,
});

const Tier = z.strictObject({
  tier: z.enum(["lean", "standard", "ambitious"]),
  contentForPeriod: Money,
  boostingForPeriod: Money,
  // The publishing plan; empty when the tier holds no publishing action.
  plan: marketingTable(Piece),
  // One line: what is left of the client's sums where the tier is under.
  unspent: marketingProse(200).optional(),
  // Each service apart from content, as a line of its own: never
  // folded into the content sum.
  services: marketingTable(Service),
  // Said in one line when the plan is empty: what the sum buys instead.
  sumBuys: marketingNoPromise(300).optional(),
  // How work that makes no piece is priced: by the operator's price
  // screen. The tier's sum is not forced to equal pieces.
  otherWork: marketingProse(300),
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

type Body = z.infer<typeof MarketingAgencyRecommendationBodyShape>;
type Bad = (path: (string | number)[], message: string) => void;

/** A tier holds a publishing action when a social action is held. */
const publishes = (b: Body, t: Body["tiers"][number]) =>
  t.holds.some((id) => b.programme.find((a) => a.id === id)
    ?.discipline === "social");

function checkPlan(b: Body, t: Body["tiers"][number], i: number,
  bad: Bad) {
  const live = publishes(b, t);
  if (live && t.plan.length === 0) {
    bad(["tiers", i, "plan"], "a tier with a publishing action states "
      + "its plan: the pieces a week for each platform");
  }
  if (!live && t.plan.length > 0) {
    bad(["tiers", i, "plan"], "a tier that holds no publishing action "
      + "names no pieces");
  }
  if (!live && !t.sumBuys) {
    bad(["tiers", i, "sumBuys"], "say in one line what the sum buys");
  }
  const seen = new Set<string>();
  t.plan.forEach((p, j) => {
    const key = `${p.platform}/${p.presents}/${p.lengthSeconds ?? 0}`;
    if (seen.has(key)) bad(["tiers", i, "plan", j], `${key} is named once`);
    seen.add(key);
    if (MARKETING_PIECE_PRESENTS[p.presents] !== p.kind) {
      bad(["tiers", i, "plan", j, "kind"],
        `a ${p.presents} is made as ${MARKETING_PIECE_PRESENTS[p.presents]}`);
    }
    if (FILMS.includes(p.presents) !== (p.lengthSeconds !== undefined)) {
      bad(["tiers", i, "plan", j, "lengthSeconds"],
        "a film states its length in seconds; other pieces none");
    }
  });
  const svc = new Set<string>();
  t.services.forEach((x, j) => {
    if (svc.has(x.workId)) {
      bad(["tiers", i, "services", j], `${x.workId} is named once`);
    }
    svc.add(x.workId);
  });
  if (!/price screen/i.test(t.otherWork)) {
    bad(["tiers", i, "otherWork"], "say that work making no piece is "
      + "priced by the operator's price screen");
  }
}

const fils = (m: string) => Number(m.replace(".", ""));

/** The body of the agency's recommendation. */
const MarketingAgencyRecommendationBodyShape = marketingSection({
  summary: marketingNoPromise(1200),
  threeThings: marketingTable(Three, { min: 1 }),
  whatWeSaw: marketingTable(Saw, { min: 1 }),
  diagnosis: marketingTable(Point, { min: 1 }),
  programme: marketingTable(Action, { min: 3 }),
  tiers: marketingTable(Tier, { min: 1 }),
  measures: Measures,
  notDoing: NotDoing,
  assumed: marketingOptionalSection({
    assumptions: marketingTable(Assumed, { min: 1 }) }),
  openQuestions: z.array(text(1, 300)),
  ask: marketingNoPromise(600),
});
export const MarketingAgencyRecommendationBody =
  MarketingAgencyRecommendationBodyShape.superRefine((b, ctx) => {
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
    fils(t.contentForPeriod) + fils(t.boostingForPeriod);
  b.tiers.forEach((t, i) => {
    const prev = b.tiers[i - 1];
    if (prev && sum(t) < sum(prev)) {
      bad(["tiers", i], "no tier costs less than the one before");
    }
    t.holds.forEach((id, j) => {
      if (!b.programme.some((a) => a.id === id)) {
        bad(["tiers", i, "holds", j], `${id} is not an action`);
      }
    });
    checkPlan(b, t, i, bad);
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
