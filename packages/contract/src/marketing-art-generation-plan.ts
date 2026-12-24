import { z } from "zod";
import { text } from "./primitives";
import {
  marketingProse,
  marketingSection,
  marketingTable,
} from "./marketing-fields";
import { marketingArtifact } from "./marketing-envelope";
import { marketingAlternatives } from "./marketing-alternatives";
import { requireBuiltFrom } from "./marketing-attention-case";
import {
  MarketingStepId,
  MarketingUsdMicros,
  marketingData,
} from "./marketing-product-ids";
import { boundedText } from "./marketing-bounds";

/** The kinds of asset a generation plan makes. */
export const MARKETING_ASSET_KINDS = ["picture", "film-from-still",
  "film-from-words", "voice", "effects", "music"] as const;

const FILM = ["film-from-still", "film-from-words"];
const SEEN = ["picture", ...FILM];

// What asks a model for words on screen: quoted text after a word that
// says what is written, the names of lettering, and Arabic script.
const QUOTED = "[\"\u201c\u00ab][^\"\u201d\u00bb]{2,}[\"\u201d\u00bb]";
const SAYS = "(says?|saying|reads?|reading|written|spelled|text|titled|"
  + "caption(ed)?|labell?ed)";
const PLACE = "(screen|frame|image|picture|shot|sign|banner)";
const WORDS_ON_SCREEN = [
  new RegExp(`\\b${SAYS}\\b[^.]{0,30}${QUOTED}`, "i"),
  new RegExp("\\b(text|words?|letters?|lettering|caption|subtitles?|"
    + `slogan|headline) (on|over|across|in) (the )?${PLACE}\\b`, "i"),
  /\b(with|add|including) (the )?(text|words|caption|subtitles|slogan)\b/i,
  /[\u0600-\u06ff]/,
];

/** Whether a prompt for a picture or a film asks for words on screen. */
export const marketingAsksForWords = (prompt: string): boolean =>
  WORDS_ON_SCREEN.some((r) => r.test(prompt));

const Setting = z.strictObject({ key: boundedText(1, 40, "id"), value: text(1,
  80) });

/** One asset of a generation plan: what it is for, the model and the
 * checks the reviewer will make, the most attempts, the estimate. The
 * estimate is the worst case: one attempt's cost times `attempts`. */
export const MarketingGenerationAsset = z.strictObject({
  id: MarketingStepId,
  purpose: text(1, 200),
  kind: z.enum(MARKETING_ASSET_KINDS),
  model: text(1, 120),
  why: marketingProse(400),
  promptData: marketingData(4000),
  references: z.array(text(1, 160)),
  settings: z.array(Setting).min(1),
  after: z.array(MarketingStepId),
  estimate: MarketingUsdMicros,
  accept: z.array(text(1, 200)).min(1),
  attempts: z.union([z.literal(1), z.literal(2)]),
});
export type MarketingGenerationAsset =
  z.infer<typeof MarketingGenerationAsset>;

const Risk = z.strictObject({
  risk: marketingProse(300),
  fallback: marketingProse(300),
});

/** The body of a generation plan, one key per template section. */
export const MarketingGenerationPlanBody = z.strictObject({
  assets: marketingTable(MarketingGenerationAsset, { min: 1 }),
  risks: marketingTable(Risk, { min: 1 }),
  rejected: marketingAlternatives(MarketingStepId),
  total: marketingSection({ total: MarketingUsdMicros }),
});
export type MarketingGenerationPlanBody =
  z.infer<typeof MarketingGenerationPlanBody>;

type Body = MarketingGenerationPlanBody;
type Ctx = z.RefinementCtx;
const fail = (ctx: Ctx, path: (string | number)[], message: string) =>
  ctx.addIssue({ code: "custom", path: ["body", ...path], message });

function checkAssets(b: Body, ctx: Ctx) {
  const ids = b.assets.map((a) => a.id);
  b.assets.forEach((a, i) => {
    if (ids.indexOf(a.id) !== i) {
      fail(ctx, ["assets", i, "id"], `asset ${a.id} is declared once`);
    }
    a.after.forEach((x, j) => {
      const at = ids.indexOf(x);
      if (at < 0 || at >= i) {
        fail(ctx, ["assets", i, "after", j],
          `${x} is made before ${a.id}: an earlier asset of the plan`);
      }
    });
    const keys = a.settings.map((s) => s.key);
    if (new Set(keys).size !== keys.length) {
      fail(ctx, ["assets", i, "settings"], "a setting is given once");
    }
    if (FILM.includes(a.kind) && !keys.includes("seconds")) {
      fail(ctx, ["assets", i, "settings"], "a film says its seconds");
    }
    if (SEEN.includes(a.kind) && marketingAsksForWords(a.promptData)) {
      fail(ctx, ["assets", i, "promptData"],
        "no asset asks a model for words on screen; the studio sets them");
    }
  });
}

function checkStills(b: Body, ctx: Ctx) {
  b.assets.forEach((a, i) => {
    if (a.kind === "film-from-words") {
      fail(ctx, ["assets", i, "kind"], "a film is never made from words "
        + "alone: make it film-from-still and name its still in after");
    }
    if (a.kind !== "film-from-still") return;
    const still = a.after.some((x) =>
      b.assets.find((y) => y.id === x)?.kind === "picture");
    if (!still) {
      fail(ctx, ["assets", i, "after"],
        "a film from a still names its still in after");
    }
  });
}

function checkRejected(b: Body, ctx: Ctx) {
  const ids = b.assets.map((a) => a.id);
  b.rejected.forEach((r, i) => r.covers.forEach((id, j) => {
    if (!ids.includes(id)) {
      fail(ctx, ["rejected", i, "covers", j],
        `${id} is not an asset of this plan`);
    }
  }));
}

function checkTotal(b: Body, ctx: Ctx) {
  const sum = b.assets.reduce((n, a) => n + a.estimate, 0);
  if (sum !== b.total.total) {
    fail(ctx, ["total", "total"], "the total is the sum of the estimates");
  }
}

/** The whole generation plan: frame and body. */
export const MarketingGenerationPlan = marketingArtifact(
  "generation-plan", MarketingGenerationPlanBody,
).superRefine((doc, ctx) => {
  checkAssets(doc.body, ctx);
  checkStills(doc.body, ctx);
  checkRejected(doc.body, ctx);
  checkTotal(doc.body, ctx);
  requireBuiltFrom(doc, ctx, ["production-plan"], "a generation plan");
});
export type MarketingGenerationPlan =
  z.infer<typeof MarketingGenerationPlan>;

/** Template heading -> body key. */
export const MARKETING_GENERATION_PLAN_SECTIONS = {
  "Assets": "assets",
  "Risks": "risks",
  "Alternatives rejected": "rejected",
  "Total": "total",
} as const;

/** Body keys that hold header facts and have no `## ` heading. */
export const MARKETING_GENERATION_PLAN_HEADER = [] as const;
