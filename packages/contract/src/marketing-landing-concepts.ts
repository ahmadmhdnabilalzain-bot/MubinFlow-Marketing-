// The concepts of a landing page (LEDGER 4ku, 4kz). The maker writes at
// least eight; the creative director reviews each one; each is fixed
// (every comment answered, done or refused with a reason) or replaced and
// reviewed again, until five are approved. A rejected concept stays in the
// record with its reason. Only then may a picture be made.
import { z } from "zod";
import { text } from "./primitives";
import { marketingProse } from "./marketing-fields";
import { MarketingStepId, marketingData } from "./marketing-product-ids";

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

/** The floor between five concepts (LEDGER 4ku): no product screen in
 * more than this many, and the five carry at least this many of the
 * strategy's statements. */
export const MARKETING_SCREEN_MAX = 2;
export const MARKETING_STATEMENTS_MIN = 3;

/** What a product-led concept shows: the real product, or real output
 * made with it (a post, ad, site or report). An app screen is not
 * required. `screenIds` names each screen or output it shows. */
export const MARKETING_PRODUCT_SHOWS = ["product", "output", "none"] as const;

/** Whether a concept shows the real product or real output made with it,
 * and how it gets in: placed by an edit or in code, never invented by the
 * picture model. */
const Product = z.strictObject({
  led: z.boolean(),
  shows: z.enum(MARKETING_PRODUCT_SHOWS),
  screenIds: z.array(text(1, 80)).max(6),
  screens: z.enum(["placed-by-edit", "placed-in-code", "none"]),
  sampleDataLabelled: z.boolean(),
});

/** A concept as written, reviewed and judged for fit. On our own site a
 * concept the owner drops after seeing the five is `dropped` and is
 * replaced through the loop; it stays in the record like a rejected one
 * (LEDGER 4ld). */
export const MarketingWrittenConcept = MarketingLandingConcept.extend({
  promptData: marketingData(2000),
  headline: text(1, 200),
  message: text(1, 200),
  statement: z.string().regex(/^S\d{1,2}$/),
  status: z.enum(["approved", "rejected", "dropped"]),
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
  by: z.enum(["creative-director", "owner"]),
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
  if (c.status !== "approved" && c.rejectedWhy === undefined) {
    fail(ctx, [...here, "rejectedWhy"], "a rejected or dropped concept "
      + "keeps its reason");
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
  if (c.product.led !== (c.product.shows !== "none")) {
    fail(ctx, [...here, "product"], "a product-led concept shows the real "
      + "product or real output; one that shows neither is not product-led");
  }
  if (c.product.shows !== "none" && c.product.screenIds.length === 0) {
    fail(ctx, [...here, "product", "screenIds"],
      "a concept that shows the product or its output names what it shows");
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

/** The five approved differ in what they say (LEDGER 4ku): five headlines
 * and five one-line messages, no product screen in more than two, and
 * at least three different strategy statements between them. */
export function checkConceptBreadth(approved: MarketingWrittenConcept[],
  at: Path, ctx: Ctx) {
  for (const k of ["headline", "message"] as const) {
    const seen = new Set<string>();
    approved.forEach((c, i) => {
      if (seen.has(norm(c[k]))) {
        fail(ctx, [...at, i, k], `concepts share the ${k}: five concepts `
          + `say five different things`);
      }
      seen.add(norm(c[k]));
    });
  }
  const uses = new Map<string, number>();
  for (const c of approved) {
    for (const id of new Set(c.product.screenIds.map(norm))) {
      uses.set(id, (uses.get(id) ?? 0) + 1);
    }
  }
  for (const [id, n] of uses) {
    if (n > MARKETING_SCREEN_MAX) {
      fail(ctx, at, `the screen ${id} is in ${n} concepts, at most `
        + `${MARKETING_SCREEN_MAX}`);
    }
  }
  const said = new Set(approved.map((c) => c.statement));
  if (said.size < MARKETING_STATEMENTS_MIN) {
    fail(ctx, at, `the five carry ${said.size} strategy statements, at `
      + `least ${MARKETING_STATEMENTS_MIN}`);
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
  checkConceptBreadth(approved, at, ctx);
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

/** A fingerprint of the approved set: any change of a concept after the
 * client's go changes it (cyrb53, so the tools compute the same). */
export function marketingConceptFingerprint(
  list: readonly MarketingWrittenConcept[]): string {
  const text = list.filter((c) => c.status === "approved")
    .sort((a, b) => a.id.localeCompare(b.id)).map((c) => [c.id,
      c.centralIdea, c.device, c.composition, c.world, c.promptData,
      c.headline, c.message, c.statement]
      .join("|")).join("\n");
  let h1 = 0xdeadbeef;
  let h2 = 0x41c6ce57;
  for (let i = 0; i < text.length; i++) {
    const ch = text.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507)
    ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507)
    ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(16);
}

/** The owner's recorded go on the five approved concepts, for our own
 * site (an agency-only job). The owner reviews everything on our own site
 * and generation needs this go. */
export const MarketingOwnerGo = z.strictObject({
  sheet: text(1, 200),
  set: z.array(MarketingStepId),
  fingerprint: text(1, 40),
  by: z.strictObject({ name: text(1, 80), role: z.literal("owner") }),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
});
export type MarketingOwnerGo = z.infer<typeof MarketingOwnerGo>;

/** Who sees the five concepts (LEDGER 4ld). Our own site: the owner sees
 * them and gives a go. A client job: the client never sees or approves a
 * concept; the creative director's approval is final and generation
 * follows it. The client sees the pictures afterwards. */
export const MarketingConceptReview = z.discriminatedUnion("job", [
  z.strictObject({ job: z.literal("agency-only"),
    ownerGo: MarketingOwnerGo.optional() }),
  z.strictObject({ job: z.literal("client"),
    shownToClient: z.literal(false) }),
]);
export type MarketingConceptReview = z.infer<typeof MarketingConceptReview>;

/** On our own site the go is on the five approved and on no other set,
 * and no concept changed after it; a signed concept has the go before any
 * picture. A client job needs no go and shows no concept to the client. */
export function checkConceptReview(list: MarketingWrittenConcept[],
  review: MarketingConceptReview, signed: boolean, at: Path, ctx: Ctx) {
  if (review.job === "client") return;
  const go = review.ownerGo;
  if (go === undefined) {
    if (signed) {
      fail(ctx, at, "no picture call before the owner's go on the five");
    }
    return;
  }
  const ids = list.filter((c) => c.status === "approved").map((c) => c.id)
    .sort();
  if (ids.join() !== [...go.set].sort().join()) {
    fail(ctx, [...at, "ownerGo", "set"], "the go is on the five approved "
      + "concepts and on no other set");
  }
  if (go.fingerprint !== marketingConceptFingerprint(list)) {
    fail(ctx, [...at, "ownerGo", "fingerprint"], "a concept changed after "
      + "the go: the owner sees the set again and gives a new go");
  }
}
