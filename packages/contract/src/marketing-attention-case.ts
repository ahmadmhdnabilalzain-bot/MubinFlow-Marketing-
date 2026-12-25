import { z } from "zod";
import { text } from "./primitives";
import {
  marketingProse,
  marketingSection,
  marketingTable,
} from "./marketing-fields";
import {
  checkBuiltFrom,
  checkCues,
  checkDistinct,
  checkHookLanguage,
  checkReach,
  checkReasons,
} from "./marketing-attention-rules";
import { boundedText } from "./marketing-bounds";

/**
 * The case for attention: why anyone would stop, stay, and pass a
 * piece on. Written once, in the creative brief; the other documents
 * point to it and add only their own part. A generality fails, and
 * the machine refuses what it can hold: repeated fields, a bare
 * "none", a claim without proof, a promise of reach.
 */

/** What the hook opens in the viewer. */
export const MarketingHookOpens = z.enum([
  "tension", "question", "surprise", "stake", "use",
]);

/** The hook in each language of the piece: at least one. */
export const MarketingHooks = z.object({
  en: text(1, 300).optional()
    .describe("the hook in full, in English"),
  ar: text(1, 300).optional()
    .describe("the hook in full, in Arabic"),
}).catchall(text(1, 300)
  .describe("the hook in full, under its two-letter language code"))
  .refine((h) => Object.keys(h).every((k) => /^[a-z]{2}$/.test(k))
    && Object.values(h).some((v) => v !== undefined), {
    message: "the hook is given in full, under a language code",
  });
export type MarketingHooks = z.infer<typeof MarketingHooks>;

/** A reason to act, or `{none: reason}`. A bare "none" is refused. */
const Reason = z.union([
  text(1, 300),
  z.strictObject({ none: text(1, 300) }),
]).describe("a reason, or {none: why}; not a bare none");

/** Where an idea came from: a finding of the signed research. */
export const MarketingCaseFinding = z.strictObject({
  artifact: z.enum(["research-dossier", "competitor-watch",
    "marketing-strategy", "content-pillars"]),
  version: z.number().int().min(1),
  where: text(1, 160).describe("the place in that document"),
}).describe("artifact and version are in builtFrom");
export type MarketingCaseFinding = z.infer<typeof MarketingCaseFinding>;

/** The fields of the case, in the order a reviewer reads them. */
export const MARKETING_ATTENTION_FIELDS = [
  "hook", "who-stops", "why-stay", "share-save-comment", "origin",
  "pattern-and-asset",
] as const;

const Origin = marketingSection({
  finding: text(1, 300),
  findingRef: MarketingCaseFinding,
  competitorsPost: text(1, 300),
  thisIsNot: text(1, 300),
});

const Claim = z.strictObject({
  claim: text(1, 300),
  proof: text(1, 300),
});

/** The full case of the chosen route, as the brief holds it. */
export const MarketingAttentionCase = marketingSection({
  hook: MarketingHooks,
  whoStops: marketingSection({
    who: text(1, 200),
    opens: MarketingHookOpens,
    named: text(1, 300),
  }),
  whyStay: marketingSection({
    staysFor: text(1, 300),
    takeaway: text(1, 300),
  }),
  share: Reason,
  save: Reason,
  comment: Reason,
  origin: Origin,
  make: marketingSection({
    pattern: text(1, 160),
    patternSource: text(1, 160),
    brandAsset: text(1, 200),
  }),
  claims: marketingTable(Claim)
    .describe("claims in the hook, with their proof"),
}).superRefine((c, ctx) => {
  checkDistinct({ ...c, claims: undefined }, ctx, []);
  checkReach(c, ctx, []);
  checkReasons(c, ctx, []);
  checkCues(c.hook, ctx, ["hook"],
    c.claims.map((x) => `${x.claim} ${x.proof}`));
});
export type MarketingAttentionCase = z.infer<typeof MarketingAttentionCase>;

/** A route in short form. */
export const MarketingAttentionRoute = z.strictObject({
  route: text(1, 80),
  hook: MarketingHooks,
  stopsBecause: text(1, 300),
});

/** The brief's section: three routes, the choice, the full case. */
export const MarketingAttentionRoutes = marketingSection({
  routes: marketingTable(MarketingAttentionRoute, { min: 2 }),
  chosen: text(1, 80),
  whyChosen: marketingProse(600),
  case: MarketingAttentionCase,
}).superRefine((s, ctx) => {
  const names = s.routes.map((r) => r.route);
  if (new Set(names).size !== names.length) {
    ctx.addIssue({ code: "custom", path: ["routes"],
      message: "the routes have different names" });
  }
  const at = s.routes.findIndex((r) => r.route === s.chosen);
  if (at < 0) {
    ctx.addIssue({ code: "custom", path: ["chosen"],
      message: "the chosen route is one of the routes" });
  } else if (JSON.stringify(s.routes[at]?.hook)
    !== JSON.stringify(s.case.hook)) {
    ctx.addIssue({ code: "custom", path: ["case", "hook"],
      message: "the case is that of the chosen route: its hook" });
  }
  checkDistinct(s.routes, ctx, ["routes"]);
  checkReach(s.routes, ctx, ["routes"]);
  s.routes.forEach((r, i) => checkCues(r.hook, ctx,
    ["routes", i, "hook"], s.case.claims.map((x) => `${x.claim} ${x.proof}`)));
});

/** A short case: a calendar slot or a reserve post. */
export const MarketingShortCase = marketingSection({
  hook: MarketingHooks,
  whoStops: text(1, 300),
  origin: marketingSection({
    finding: text(1, 300),
    findingRef: MarketingCaseFinding,
  }),
  proof: text(1, 300).optional(),
}).superRefine((c, ctx) => {
  checkDistinct(c, ctx, []);
  checkReach(c, ctx, []);
  checkCues(c.hook, ctx, ["hook"], c.proof ? [c.proof] : []);
});
export type MarketingShortCase = z.infer<typeof MarketingShortCase>;

/** One short case for the post it names. */
export const MarketingAttentionRow = z.strictObject({
  id: boundedText(1, 80, "id"),
  case: MarketingShortCase,
});

/** The brief a document's case is written in. */
export const MarketingCaseOf = z.strictObject({
  artifact: z.literal("creative-brief"),
  version: z.number().int().min(1),
}).describe("the brief; one of builtFrom");

/** What the design, the video brief and the video deliverable add. */
export const MarketingCasePointer = marketingSection({
  caseOf: MarketingCaseOf,
  copyAsset: text(1, 80).describe("the copy asset whose hook is shown"),
  firstFrame: text(1, 300)
    .describe("seen and read in the first two seconds"),
}).superRefine((p, ctx) => checkReach(p, ctx, []));

/** The copy's row: the hook as written, per asset or pair of assets. */
export const MarketingCopyCaseRow = z.strictObject({
  assets: z.array(text(1, 80)).min(1)
    .describe("one asset id, or an Arabic and English pair"),
  caseOf: MarketingCaseOf,
  hookAsWritten: MarketingHooks,
  changed: text(1, 300).describe("what changed and why, or \"nothing\""),
  claimIds: z.array(boundedText(1, 40, "id")).optional()
    .describe("claims-log rows that prove the claim"),
}).superRefine((r, ctx) => checkReach(r, ctx, []));

export { checkBuiltFrom, checkCues, checkHookLanguage };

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
