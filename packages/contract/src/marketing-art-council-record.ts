import { z } from "zod";
import { text } from "./primitives";
import {
  marketingProse,
  marketingSection,
  marketingTable,
} from "./marketing-fields";
import { marketingArtifact } from "./marketing-envelope";
import { requireBuiltFrom } from "./marketing-attention-case";
import { MarketingStepId } from "./marketing-product-ids";
import { MARKETING_CONCEPT_COUNT } from "./marketing-landing-concepts";

/** The council's own clock (LEDGER 4lm step 4): about two minutes, five
 * at most. A council that ran longer is refused as a record. */
export const MARKETING_COUNCIL_TARGET_SECONDS = 120;
export const MARKETING_COUNCIL_LIMIT_SECONDS = 300;
/** At least three members, on at least two models (one vendor may do). */
export const MARKETING_COUNCIL_MIN_MEMBERS = 3;
export const MARKETING_COUNCIL_MIN_MODELS = 2;
export const MARKETING_COUNCIL_VENDORS =
  ["anthropic", "google", "openai", "other"] as const;

const Member = z.strictObject({
  id: MarketingStepId,
  vendor: z.enum(MARKETING_COUNCIL_VENDORS),
  model: text(1, 80),
});

/** Round 1: what each member said of the sector, what makes the site
 * attractive and what extra value the agency can add. */
const Note = z.strictObject({
  member: MarketingStepId,
  sector: marketingProse(400),
  attraction: marketingProse(400),
  extraValue: marketingProse(400),
});

/** Rounds 2 and 3: a drafted concept, who drafted it, who backed it. */
const Draft = z.strictObject({
  concept: MarketingStepId,
  draftedBy: MarketingStepId,
  backedBy: z.array(MarketingStepId).min(1),
  headline: text(1, 200),
});

const Timing = marketingSection({
  // no time limit on a council (5dp): a longer run is recorded as it was
  seconds: z.number().min(1),
  targetSeconds: z.literal(MARKETING_COUNCIL_TARGET_SECONDS),
  limitSeconds: z.literal(MARKETING_COUNCIL_LIMIT_SECONDS),
  thirdVendor: z.enum(["different-vendor", "another-model-same-vendor"]),
});

/** The body of the council record, one key per template section. */
export const MarketingCouncilRecordBody = z.strictObject({
  members: marketingTable(Member, { min: MARKETING_COUNCIL_MIN_MEMBERS }),
  notes: marketingTable(Note, { min: MARKETING_COUNCIL_MIN_MEMBERS }),
  drafts: marketingTable(Draft, { min: MARKETING_CONCEPT_COUNT }),
  // bound: rule: 4ku, the client sees five concepts
  five: z.array(MarketingStepId).length(MARKETING_CONCEPT_COUNT),
  timing: Timing,
});
export type MarketingCouncilRecordBody =
  z.infer<typeof MarketingCouncilRecordBody>;

type Body = MarketingCouncilRecordBody;
type Ctx = z.RefinementCtx;
const fail = (ctx: Ctx, path: (string | number)[], message: string) =>
  ctx.addIssue({ code: "custom", path: ["body", ...path], message });

function checkMembers(b: Body, ctx: Ctx) {
  const ids = b.members.map((m) => m.id);
  if (new Set(ids).size !== ids.length) {
    fail(ctx, ["members"], "each member is listed once");
  }
  // 4nb: every seat is Claude; the second opinion is another model.
  // `thirdVendor` keeps its name in filed records: "different-vendor"
  // now reads as a third model.
  const models = new Set(b.members.map((m) => m.model));
  if (models.size < MARKETING_COUNCIL_MIN_MODELS) {
    fail(ctx, ["members"], "the council sits on at least two models");
  }
  const third = models.size >= 3 ? "different-vendor"
    : "another-model-same-vendor";
  if (b.timing.thirdVendor !== third) {
    fail(ctx, ["timing", "thirdVendor"], `the record says ${third}`);
  }
  b.notes.forEach((n, i) => {
    if (!ids.includes(n.member)) {
      fail(ctx, ["notes", i, "member"], `${n.member} is not a member`);
    }
  });
  ids.forEach((id) => {
    if (!b.notes.some((n) => n.member === id)) {
      fail(ctx, ["notes"], `member ${id} gave round-1 notes`);
    }
  });
}

function checkFive(b: Body, ctx: Ctx) {
  const ids = b.members.map((m) => m.id);
  if (new Set(b.five).size !== b.five.length) {
    fail(ctx, ["five"], "the five concepts are distinct");
  }
  b.five.forEach((c, i) => {
    const d = b.drafts.find((x) => x.concept === c);
    if (!d) return fail(ctx, ["five", i], `${c} has a draft row`);
    if (!ids.includes(d.draftedBy)) {
      fail(ctx, ["drafts", i, "draftedBy"], "a member drafted it");
    }
    const others = d.backedBy.filter((m) => m !== d.draftedBy);
    if (others.length === 0 || !others.every((m) => ids.includes(m))) {
      fail(ctx, ["drafts"], `${c} is backed by a member other than `
        + "the one who drafted it");
    }
  });
}

/** The whole council record: frame and body. */
export const MarketingCouncilRecord = marketingArtifact(
  "council-record", MarketingCouncilRecordBody,
).superRefine((doc, ctx) => {
  checkMembers(doc.body, ctx);
  checkFive(doc.body, ctx);
  requireBuiltFrom(doc, ctx, ["client-brief"], "the council record");
});
export type MarketingCouncilRecord = z.infer<typeof MarketingCouncilRecord>;

/** Template heading -> body key. */
export const MARKETING_COUNCIL_RECORD_SECTIONS = {
  "Members": "members",
  "Round 1 notes": "notes",
  "Drafts": "drafts",
  "The five": "five",
  "Timing": "timing",
} as const;

/** Body keys that hold header facts and have no `## ` heading. */
export const MARKETING_COUNCIL_RECORD_HEADER = [] as const;
