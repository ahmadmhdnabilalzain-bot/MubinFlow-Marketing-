import { z } from "zod";
import { text } from "./primitives";
import {
  marketingProse,
  marketingSection,
  marketingTable,
} from "./marketing-fields";

/**
 * The case for attention: why anyone would stop, stay, and pass a
 * piece on. A required part of every plan and piece. A field filled
 * with a generality is a failure the reviewer names; no field may
 * promise reach.
 */

/** What the hook opens in the viewer. */
export const MarketingHookOpens = z.enum([
  "tension", "question", "surprise", "stake", "use",
]);

/** A reason to act, or "none" with the reason there is none. */
const Reason = z.union([
  text(1, 300),
  z.strictObject({ none: text(1, 300) }),
]);

const Who = marketingSection({
  who: text(1, 200),
  opens: MarketingHookOpens,
  named: text(1, 300),
});

const Stay = marketingSection({
  staysFor: text(1, 300),
  takeaway: text(1, 300),
});

const Origin = marketingSection({
  finding: text(1, 300),
  findingRef: text(1, 120),
  competitorsPost: text(1, 300),
  thisIsNot: text(1, 300),
});

const Make = marketingSection({
  pattern: text(1, 160),
  patternSource: text(1, 160),
  brandAsset: text(1, 200),
});

/** The fields of the case, in the order a reviewer reads them. */
export const MARKETING_ATTENTION_FIELDS = [
  "hook", "who-stops", "why-stay", "share-save-comment", "origin",
  "pattern-and-asset",
] as const;

/** One case for attention, as the plan or piece states it. */
export const MarketingAttentionCase = marketingSection({
  hook: text(1, 300),
  whoStops: Who,
  whyStay: Stay,
  share: Reason,
  save: Reason,
  comment: Reason,
  origin: Origin,
  make: Make,
}).refine((c) => c.hook.trim().split(/\s+/).length >= 2, {
  message: "the hook is given in full, as the viewer meets it",
  path: ["hook"],
});
export type MarketingAttentionCase =
  z.infer<typeof MarketingAttentionCase>;

/** One case for the post, asset or route it names. */
export const MarketingAttentionRow = z.strictObject({
  id: text(1, 80),
  case: MarketingAttentionCase,
});

/** A creative route: its name, the idea in a line, its case. */
export const MarketingAttentionRoute = z.strictObject({
  route: text(1, 80),
  idea: text(1, 400),
  case: MarketingAttentionCase,
});

/** At least three different ideas, the choice, and why. */
export const MarketingAttentionRoutes = marketingSection({
  routes: marketingTable(MarketingAttentionRoute, { min: 3 }),
  chosen: text(1, 80),
  whyChosen: marketingProse(600),
}).superRefine((s, ctx) => {
  const names = s.routes.map((r) => r.route);
  if (new Set(names).size !== names.length) {
    ctx.addIssue({ code: "custom", path: ["routes"],
      message: "the routes have different names" });
  }
  if (!names.includes(s.chosen)) {
    ctx.addIssue({ code: "custom", path: ["chosen"],
      message: "the chosen route is one of the routes" });
  }
});

/** Adds an issue for each artifact a document is not built from. */
export function requireBuiltFrom(
  doc: { envelope: { builtFrom: { artifact: string }[] } },
  ctx: z.RefinementCtx, need: string[], what: string,
) {
  const have = doc.envelope.builtFrom.map((r) => r.artifact);
  for (const n of need) {
    if (!have.includes(n)) {
      ctx.addIssue({ code: "custom", path: ["envelope", "builtFrom"],
        message: `${what} is built from the ${n}` });
    }
  }
}
