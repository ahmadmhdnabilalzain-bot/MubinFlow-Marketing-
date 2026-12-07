import { z } from "zod";
import { text } from "./primitives";
import {
  marketingProse,
  marketingSection,
  marketingTable,
} from "./marketing-fields";
import { marketingArtifact } from "./marketing-envelope";
import { requireBuiltFrom } from "./marketing-attention-case";
import { marketingNoPromise } from "./marketing-assessment";

/** The nine disciplines that each assess a new client. */
export const MARKETING_WIN_DISCIPLINES = ["social", "copy", "design",
  "arabic", "search", "paid", "conversion", "lifecycle", "website"] as const;

const Field = marketingSection({
  speciality: text(1, 120),
  grade: text(1, 40),
  city: text(1, 60),
  leaders: z.number().int().min(1).max(8),
  /** "no", or how the choice widened where fewer than five exist. */
  widened: marketingProse(300),
});

/** A strong point rests on a figure the host computed, with its
 * reading, or on what was observed on the leader's own pages, with
 * where and when: never on a figure that was not read. */
const Strong = z.discriminatedUnion("basis", [
  z.strictObject({
    basis: z.literal("figure"),
    leader: text(1, 120),
    where: text(1, 300),
    figure: text(1, 200),
    reading: text(1, 200),
  }),
  z.strictObject({
    basis: z.literal("observed"),
    leader: text(1, 120),
    where: text(1, 300),
    observed: text(1, 300),
  }),
]);

const Better = z.strictObject({
  discipline: z.enum(MARKETING_WIN_DISCIPLINES),
  what: marketingNoPromise(400),
  restsOn: z.enum(["figure", "finding"]),
  basis: text(1, 300),
});

const NotCopy = z.strictObject({
  what: text(1, 300),
  why: marketingProse(300),
});

/** The body of a win plan, one key per template section. An internal
 * paper: never shown to a client (LEDGER 4ba). */
export const MarketingWinPlanBody = z.strictObject({
  field: Field,
  strengths: marketingTable(Strong, { min: 1, max: 8 }),
  noneDo: marketingTable(z.strictObject({
    what: marketingProse(300),
    basis: text(1, 300),
  }), { min: 1 }),
  better: marketingTable(Better, { min: 1 }),
  notCopying: marketingTable(NotCopy, { min: 1 }),
});
export type MarketingWinPlanBody = z.infer<typeof MarketingWinPlanBody>;

/** The whole win plan: frame and body. */
export const MarketingWinPlan = marketingArtifact(
  "win-plan", MarketingWinPlanBody,
).superRefine((doc, ctx) => {
  requireBuiltFrom(doc, ctx, ["research-dossier"], "a win plan");
  const done = new Set(doc.body.better.map((b) => b.discipline));
  const miss = MARKETING_WIN_DISCIPLINES.filter((d) => !done.has(d));
  if (miss.length > 0) {
    ctx.addIssue({ code: "custom", path: ["body", "better"],
      message: `every discipline says what it will do better: ${
        miss.join(", ")}` });
  }
});
export type MarketingWinPlan = z.infer<typeof MarketingWinPlan>;

/** Template heading -> body key. */
export const MARKETING_WIN_PLAN_SECTIONS = {
  "Field and leaders": "field",
  "Where each leader is strong": "strengths",
  "What none of them does": "noneDo",
  "What we will do better": "better",
  "What we will not copy": "notCopying",
} as const;

/** Body keys that hold header facts and have no `## ` heading. */
export const MARKETING_WIN_PLAN_HEADER = [] as const;
