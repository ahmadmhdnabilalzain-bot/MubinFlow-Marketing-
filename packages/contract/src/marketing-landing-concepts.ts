// The concepts of a landing page (LEDGER 4ku, 4kz). The maker writes at
// least eight; the creative director reviews each one; each is fixed
// (every comment answered, done or refused with a reason) or replaced and
// reviewed again, until five are approved. A rejected concept stays in the
// record with its reason. Only then may a picture be made.
import { z } from "zod";
import { text } from "./primitives";
import { marketingProse } from "./marketing-fields";
import { MarketingStepId } from "./marketing-product-ids";

/** Five approved concepts for the landing page (LEDGER 4ku). */
export const MARKETING_CONCEPT_COUNT = 5;
/** At least this many are written, so there is something to choose from. */
export const MARKETING_CONCEPTS_WRITTEN_MIN = 8;
/** For a software business, at least this many of the five show the
 * real product. */
export const MARKETING_PRODUCT_LED_MIN = 3;

/** One concept: a different idea, device and composition. A medium or a
 * world may repeat. */
export const MarketingLandingConcept = z.strictObject({
  id: MarketingStepId,
  centralIdea: text(1, 200),
  device: text(1, 200),
  composition: text(1, 200),
  world: text(1, 200),
});
export type MarketingLandingConcept = z.infer<typeof MarketingLandingConcept>;

/** Whether a concept shows the real product, and how the screen gets in:
 * placed by an edit or in code, never invented by the picture model. */
const Product = z.strictObject({
  led: z.boolean(),
  screens: z.enum(["placed-by-edit", "placed-in-code", "none"]),
  sampleDataLabelled: z.boolean(),
});

/** A concept as written, reviewed and judged for fit. */
export const MarketingWrittenConcept = MarketingLandingConcept.extend({
  status: z.enum(["approved", "rejected"]),
  rejectedWhy: marketingProse(300).optional(),
  sectorFile: text(1, 200),
  sectorCheck: z.strictObject({ passed: z.boolean(),
    note: marketingProse(300) }),
  fit: z.enum(["fit", "not fit"]),
  fitBy: z.literal("creative-director"),
  product: Product,
});
export type MarketingWrittenConcept = z.infer<typeof MarketingWrittenConcept>;

/** A point of the creative director on one concept, and the answer. */
export const MarketingConceptComment = z.strictObject({
  concept: MarketingStepId,
  by: z.literal("creative-director"),
  point: marketingProse(300),
  status: z.enum(["open", "done", "refused"]),
  answer: marketingProse(300).optional(),
});
export type MarketingConceptComment = z.infer<typeof MarketingConceptComment>;

type Ctx = z.RefinementCtx;
type Path = (string | number)[];
const fail = (ctx: Ctx, path: Path, message: string) =>
  ctx.addIssue({ code: "custom", path: ["body", ...path], message });
const norm = (v: string) => v.toLowerCase().replace(/\s+/g, " ").trim();

/** No two share an id, an idea, a device or a composition. */
export function checkConceptsDistinct(list: MarketingLandingConcept[], at: Path,
  ctx: Ctx) {
  for (const k of ["id", "centralIdea", "device", "composition"] as const) {
    const seen = new Set<string>();
    list.forEach((c, i) => {
      if (seen.has(norm(c[k]))) {
        fail(ctx, [...at, i, k],
          `concepts share the ${k}: they must be distinct`);
      }
      seen.add(norm(c[k]));
    });
  }
}

/** Exactly five concepts, all distinct (the set the pictures are made for). */
export function checkFiveDistinct(list: MarketingLandingConcept[],
  at: Path, ctx: Ctx) {
  if (list.length !== MARKETING_CONCEPT_COUNT) {
    fail(ctx, at, `a landing page has exactly ${MARKETING_CONCEPT_COUNT} `
      + `approved concepts, not ${list.length}`);
  }
  checkConceptsDistinct(list, at, ctx);
}

function checkOne(c: MarketingWrittenConcept, i: number, at: Path,
  comments: MarketingConceptComment[], ctx: Ctx) {
  const here = [...at, i];
  if (c.status === "rejected" && c.rejectedWhy === undefined) {
    fail(ctx, [...here, "rejectedWhy"], "a rejected concept keeps its reason");
  }
  if (c.status !== "approved") return;
  if (c.fit !== "fit" || !c.sectorCheck.passed) {
    fail(ctx, [...here, "status"],
      "a concept that fails the sector check or is not fit is not approved");
  }
  if (comments.some((m) => m.concept === c.id && m.status === "open")) {
    fail(ctx, [...here, "status"], "an approved concept has no comment "
      + "unanswered: each is done or refused with a reason");
  }
  if (c.product.led && c.product.screens === "none") {
    fail(ctx, [...here, "product"], "a product-led concept says how the "
      + "screen is placed, by an edit or in code");
  }
  if (c.product.led && !c.product.sampleDataLabelled) {
    fail(ctx, [...here, "product"], "sample data on a screen is labelled "
      + "as an example");
  }
}

/** The whole loop: eight written, five approved, each reviewed, fit and
 * checked for its sector; the product-led floor for a software business. */
export function checkConceptLoop(list: MarketingWrittenConcept[],
  comments: MarketingConceptComment[], software: boolean, at: Path,
  ctx: Ctx) {
  if (list.length < MARKETING_CONCEPTS_WRITTEN_MIN) {
    fail(ctx, at, `at least ${MARKETING_CONCEPTS_WRITTEN_MIN} concepts are `
      + `written, not ${list.length}`);
  }
  const ids = new Set<string>();
  list.forEach((c, i) => {
    if (ids.has(c.id)) fail(ctx, [...at, i, "id"], "a concept id is used once");
    ids.add(c.id);
    checkOne(c, i, at, comments, ctx);
  });
  const approved = list.filter((c) => c.status === "approved");
  checkFiveDistinct(approved, at, ctx);
  comments.forEach((m, i) => {
    if (!list.some((c) => c.id === m.concept)) {
      fail(ctx, ["conceptComments", i, "concept"],
        `${m.concept} is not a concept`);
    }
    if (m.status !== "open" && m.answer === undefined) {
      fail(ctx, ["conceptComments", i, "answer"],
        "a comment answered as done or refused gives its answer or reason");
    }
  });
  const led = approved.filter((c) => c.product.led).length;
  if (software && led < MARKETING_PRODUCT_LED_MIN) {
    fail(ctx, at, `a software business shows the real product in at least `
      + `${MARKETING_PRODUCT_LED_MIN} of the five, not ${led}`);
  }
}
