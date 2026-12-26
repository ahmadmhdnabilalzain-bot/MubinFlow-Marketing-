// `media_make`: the tool by which an agent makes the media a signed
// generation plan names. The caller, the client's files and the model
// are the host's; the input names the plan, the asset and the act.
import { z } from "zod";
import { text } from "./primitives";
import { MarketingRef } from "./marketing-fields";
import { MarketingStepId, marketingData } from "./marketing-product-ids";
import { MarketingPieceKey } from "./marketing-tools-media";

/** The documents of a task in which `web-developer` may make: the
 * pictures of its own website build. */
export const MARKETING_MAKE_WEB_ARTIFACTS = ["website-build"] as const;

/** A website build is made once and its task carries no key: the site is
 * one piece, so its plan and its limits are held under this name. */
export const MARKETING_SITE_PIECE = "website";

/** The piece a task works on: its key, or the site of a website build. */
export const marketingTaskPiece = (t: { artifact: string;
  key?: string | undefined }): string | undefined => t.key
  ?? (t.artifact === "website-build" ? MARKETING_SITE_PIECE : undefined);

/** The roles that may call each act. The one who makes is not the one
 * who accepts what was made. */
export const MARKETING_MAKE_CALLERS = {
  make: ["generation-specialist", "web-developer"],
  film: ["generation-specialist"],
  judge: ["quality-reviewer"],
} as const;

/** What the tool may carry. */
export const MARKETING_MAKE_LIMITS = {
  keyMin: 8, keyMax: 80, promptMax: 4000, referencesMax: 14,
  /** The attempts of one asset the plan may allow. */
  attemptsMax: 2,
} as const;

const L = MARKETING_MAKE_LIMITS;

/** A key that makes a call act once: a retry with the same key gets
 * the first answer and spends nothing. */
/** Why a paid output was not used, or why a second attempt is made.
 * A cause is named, never "other" alone: see first-shot rules (4eb). */
export const MARKETING_WASTE_CAUSES = ["brief-gap", "prompt-fault",
  "wrong-route", "rules-break", "asset-unlocked", "reference-fault",
  "size-fault", "words-fault", "provider-fault", "output-fault",
  "taste-fault"] as const;
export const MarketingWasteCause = z.enum(MARKETING_WASTE_CAUSES);
export type MarketingWasteCause = z.infer<typeof MarketingWasteCause>;

export const MarketingMakeKey = z.string()
  .regex(/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/);

type Ctx = z.RefinementCtx;
const fail = (ctx: Ctx, path: string, message: string) =>
  ctx.addIssue({ code: "custom", path: [path], message });

type Make = { act: string; key?: string | undefined;
  attempt?: number | undefined;
  verdict?: string | undefined; note?: string | undefined;
  words?: string | undefined;
  cause?: string | undefined;
  promptData?: string | undefined; references?: string[] | undefined;
  redo?: unknown };

function checkMake(v: Make, ctx: Ctx) {
  if (v.key === undefined) fail(ctx, "key", "a making has a key");
  for (const k of ["attempt", "verdict", "note", "cause"] as const) {
    if (v[k] !== undefined) fail(ctx, k, "only a judgement has this");
  }
}

/** Filing a flow's film names only the asset: all else is journalled. */
function checkFilm(v: Make, ctx: Ctx) {
  if (v.key === undefined) fail(ctx, "key", "a filing has a key");
  for (const k of ["attempt", "verdict", "note", "cause", "words", "promptData",
    "references", "redo"] as const) {
    if (v[k] !== undefined) fail(ctx, k, "a filing carries none");
  }
}

function checkJudge(v: Make, ctx: Ctx) {
  if (v.key !== undefined) fail(ctx, "key", "only a making has a key");
  for (const k of ["promptData", "references", "redo"] as const) {
    if (v[k] !== undefined) fail(ctx, k, "only a making has this");
  }
  if (v.attempt === undefined) fail(ctx, "attempt", "name the attempt");
  if (v.verdict === undefined) fail(ctx, "verdict", "accept or refuse");
  if (v.verdict === "refuse" && v.note === undefined) {
    fail(ctx, "note", "a refusal says what failed");
  }
}

/** The host judges the plan, makes the asset, has the viewer look at
 * it and keeps the attempt; or records the reviewer's verdict on one. */
export const MarketingMediaMakeInput = z.strictObject({
  client: text(1, 120),
  act: z.enum(["make", "film", "judge"]),
  piece: MarketingPieceKey,
  plan: MarketingRef,
  asset: MarketingStepId,
  key: MarketingMakeKey.optional(),
  promptData: marketingData(L.promptMax).optional(),
  // bound: platform: the image model's reference maximum
  references: z.array(text(1, 160)).max(L.referencesMax).optional(),
  redo: z.strictObject({
    replaces: z.number().int().min(1).max(L.attemptsMax),
    why: text(1, 300),
    /** The cause and the fix of a further paid attempt; the tool
     * refuses a redo without both. The fix is a rule: "Do ...". */
    cause: MarketingWasteCause.optional(),
    fix: text(1, 300).optional(),
  }).optional(),
  attempt: z.number().int().min(1).max(L.attemptsMax).optional(),
  verdict: z.enum(["accept", "refuse"]).optional(),
  note: text(1, 300).optional(),
  /** The caller's own words to the other seat of an open talk on this
   * asset: the maker's on what it changed, the reviewer's on a pass. */
  words: text(1, 300).optional(),
  /** What a refusal of a paid attempt is put down to (waste log). */
  cause: MarketingWasteCause.optional(),
}).superRefine((v, ctx) => {
  if (v.act === "make") checkMake(v, ctx);
  else if (v.act === "film") checkFilm(v, ctx);
  else checkJudge(v, ctx);
});
export type MarketingMediaMakeInput =
  z.infer<typeof MarketingMediaMakeInput>;
