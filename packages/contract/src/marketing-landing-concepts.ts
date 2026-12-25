// The concepts of a landing page (LEDGER 4ku, 4lj, 4ll). A concept is a
// whole page design: its idea, message and headline, look and feel,
// layout and section order, type, palette, hero, how the suite and our
// work are shown, what moves, and one full-page picture prompt. The
// maker writes several; the creative director reviews each one; five are
// approved before any picture. At the idea stage only fixed facts, the
// suite and distinctness are checked; build rules (a real screen, the
// swap test, stock looks) belong to the review of the chosen design.
import { z } from "zod";
import { text } from "./primitives";
import { marketingProse } from "./marketing-fields";
import { MarketingStepId, marketingData } from "./marketing-product-ids";
import { marketingConceptBrandProblems } from "./marketing-brand-source";
import type { MarketingBrandKept } from "./marketing-brand-source";
import { boundedText } from "./marketing-bounds";
import { marketingConceptScenes } from "./marketing-concept-scenes";

/** Five approved concepts for the landing page (LEDGER 4ku). */
export const MARKETING_CONCEPT_COUNT = 5;
/** At least this many are written once the set is complete. */
export const MARKETING_CONCEPTS_WRITTEN_MIN = 8;
/** No product screen in more than this many of the five, and the five
 * carry at least this many of the strategy's statements. */
export const MARKETING_SCREEN_MAX = 2;
export const MARKETING_STATEMENTS_MIN = 3;
/** What the concept's page picture is: the whole landing page. */
export const MARKETING_PAGE_PICTURE_TARGET = "full landing page";

export const MARKETING_PRODUCT_SHOWS = ["product", "output", "none"] as const;

const Hex = z.string().regex(/^[0-9A-F]{6}$/);

/** The design of one concept as the pictures step sees it. */
export const MarketingLandingConcept = z.strictObject({
  id: MarketingStepId,
  centralIdea: text(1, 300),
  headline: text(1, 200),
  layout: z.array(text(1, 80)).min(1),
  palette: z.array(Hex).min(2),
  /** The recorded logo the concept keeps (LEDGER 4lu). */
  logo: text(1, 200).optional(),
});
export type MarketingLandingConcept = z.infer<typeof MarketingLandingConcept>;

/** How the suite is shown (LEDGER 4lk): the live products and the coming
 * ones, by name. A concept that covers one product is refused. */
const Suite = z.strictObject({
  live: z.array(text(1, 60)).min(1),
  next: z.array(text(1, 60)).default([]),
  coming: z.array(text(1, 60)),
  comingCount: z.number().int().min(1).optional(),
  how: text(1, 400),
}).refine((s) => s.live.length + s.next.length >= 2, {
  path: ["live"], message: "a concept that covers one product is "
    + "refused: the suite is shown, live or next" });

/** A correction the maker made to what the council wrote, for a rule or
 * a signed fact: the field, what it was, what it is now, and the rule. */
export const MarketingConceptCorrection = z.strictObject({
  field: text(1, 80),
  was: text(1, 900),
  now: text(1, 900),
  rule: text(1, 400),
});

/** What makes a concept totally different from the other four (LEDGER
 * 4rf): its idea, story, structure, visual world, hero device and
 * palette family. The values are checked by the flow's distinctness gate
 * (tools/lib/concept-distinct.mjs). */
export const MarketingConceptDistinct = z.strictObject({
  name: text(1, 80),
  idea: text(1, 300),
  story: text(1, 400),
  structure: text(1, 40),
  visualWorld: text(1, 40),
  heroDevice: text(1, 40),
  paletteFamily: text(1, 40),
  differsFrom: text(1, 300),
});

/** A concept of a set the client turned down, kept to compare the next
 * set with it (LEDGER 4rf: one more set of five). */
export const MarketingEarlierConcept = z.strictObject({
  id: MarketingStepId,
  headline: text(1, 200),
  centralIdea: text(1, 300),
  distinct: MarketingConceptDistinct,
});

/** A concept as written, reviewed and judged for fit. On our own site a
 * concept the owner drops after seeing the five is `dropped` and is
 * replaced through the loop; it stays in the record like a rejected one
 * (LEDGER 4ld). */
export const MarketingWrittenConcept = MarketingLandingConcept.extend({
  message: text(1, 200),
  leadBelief: text(1, 200),
  statement: z.string().regex(/^S\d{1,2}$/),
  lookAndFeel: text(1, 400),
  type: z.strictObject({ families: text(1, 200), scale: text(1, 200) }),
  heroTreatment: text(1, 1200),
  /** The library family and mood the makers draw elements from
   * (LIB-11); checked against the catalogues by the concept gates. */
  elementFamily: text(1, 40).regex(/^[a-z][a-z-]*$/).optional(),
  elementMood: text(1, 40).regex(/^[a-z][a-z-]*$/).optional(),
  /** Named where the order places a style system or a shader. */
  styleFamily: text(1, 40).regex(/^[a-z][a-z-]*$/).optional(),
  lookFamily: text(1, 40).regex(/^[a-z][a-z-]*$/).optional(),
  suite: Suite,
  productAndWork: text(1, 400),
  screenIds: z.array(boundedText(1, 80, "id")),
  /** Recorded only: no floor at the idea stage (LEDGER 4ll, 4lm). */
  shows: z.enum(MARKETING_PRODUCT_SHOWS).optional(),
  motion: text(1, 400),
  pagePicture: z.strictObject({
    target: z.literal(MARKETING_PAGE_PICTURE_TARGET),
    prompt: marketingData(2000),
  }),
  status: z.enum(["approved", "rejected", "dropped"]),
  rejectedWhy: marketingProse(300).optional(),
  fit: z.enum(["fit", "not fit"]),
  fitBy: z.literal("creative-director"),
  /** Listed by the maker for each field it changed (am-14). */
  corrections: z.array(MarketingConceptCorrection).optional(),
  /** The concept's angle, and the sector pattern it builds on (4xt). */
  angle: marketingProse(300).optional(),
  sectorPattern: marketingProse(120).optional(),
  /** How it differs from the other four (LEDGER 4rf). */
  distinct: MarketingConceptDistinct.optional(),
  /** Scene lines and the sector points met (LEDGER 5af). */
  ...marketingConceptScenes,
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
const key = (v: readonly string[]) => v.map(norm).join(">");
const setKey = (v: readonly string[]) => [...v].map(norm).sort().join(",");

/** The five differ as whole designs: no two share an id, a headline or an
 * idea, and none share the same layout order with the same palette. */
export function checkDesignsDistinct(list: MarketingLandingConcept[],
  at: Path, ctx: Ctx) {
  for (const k of ["id", "headline", "centralIdea"] as const) {
    const seen = new Set<string>();
    list.forEach((c, i) => {
      if (seen.has(norm(c[k]))) {
        fail(ctx, [...at, i, k],
          `concepts share the ${k}: they must be distinct`);
      }
      seen.add(norm(c[k]));
    });
  }
  const seen = new Set<string>();
  list.forEach((c, i) => {
    const both = `${key(c.layout)}|${setKey(c.palette)}`;
    if (seen.has(both)) {
      fail(ctx, [...at, i, "layout"], "concepts share the layout and "
        + "section order and the palette: they must be distinct designs");
    }
    seen.add(both);
  });
}

/** Exactly five concepts, all distinct (the set the pictures are made for). */
export function checkFiveDistinct(list: MarketingLandingConcept[],
  at: Path, ctx: Ctx) {
  if (list.length !== MARKETING_CONCEPT_COUNT) {
    fail(ctx, at, `a landing page has exactly ${MARKETING_CONCEPT_COUNT} `
      + `approved concepts, not ${list.length}`);
  }
  checkDesignsDistinct(list, at, ctx);
}

function checkOne(c: MarketingWrittenConcept, i: number, at: Path,
  comments: MarketingConceptComment[], ctx: Ctx) {
  const here = [...at, i];
  if (c.status !== "approved" && c.rejectedWhy === undefined) {
    fail(ctx, [...here, "rejectedWhy"], "a rejected or dropped concept "
      + "keeps its reason");
  }
  if (c.status !== "approved") return;
  if (c.fit !== "fit") {
    fail(ctx, [...here, "status"],
      "a concept that is not fit is not approved");
  }
  if (comments.some((m) => m.concept === c.id && m.status === "open")) {
    fail(ctx, [...here, "status"], "an approved concept has no comment "
      + "unanswered: each is done or refused with a reason");
  }
}

/** The five approved differ in what they say (LEDGER 4ku, 4ll): five
 * messages, headlines and lead beliefs, no screen in more than two, at
 * least three strategy statements between them. */
export function checkConceptBreadth(approved: MarketingWrittenConcept[],
  at: Path, ctx: Ctx, whole = true) {
  for (const k of ["message", "leadBelief", "heroTreatment"] as const) {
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
    for (const id of new Set(c.screenIds.map(norm))) {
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
  if (whole && said.size < MARKETING_STATEMENTS_MIN) {
    fail(ctx, at, `the five carry ${said.size} strategy statements, at `
      + `least ${MARKETING_STATEMENTS_MIN}`);
  }
}

/** The loop (LEDGER 4kz, 4ll). A stored version may hold fewer than five
 * approved concepts while it is in review or changes are asked; `whole`
 * (awaiting the owner's go, or signed off) needs eight written and exactly
 * five approved. The idea stage checks no build rule. */
export function checkConceptLoop(list: MarketingWrittenConcept[],
  comments: MarketingConceptComment[], whole: boolean, at: Path,
  ctx: Ctx, kept?: MarketingBrandKept, picked?: string) {
  // the card path (4yg): the picked card alone, not five of eight
  const five = whole && picked === undefined;
  if (five && list.length < MARKETING_CONCEPTS_WRITTEN_MIN) {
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
  if (five) checkFiveDistinct(approved, at, ctx);
  else checkDesignsDistinct(approved, at, ctx);
  if (picked !== undefined && whole
    && approved.map((c) => c.id).join() !== picked) {
    fail(ctx, at, `exactly the picked concept ${picked} is approved`);
  }
  checkConceptBreadth(approved, at, ctx, five);
  if (kept !== undefined) {
    list.forEach((c, i) => {
      if (c.status !== "approved") return;
      for (const m of marketingConceptBrandProblems(c, kept)) {
        fail(ctx, [...at, i, "palette"], m);
      }
    });
  }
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
}

/** A fingerprint of the approved set: any change of a concept after the
 * client's go changes it (cyrb53, so the tools compute the same). */
export function marketingConceptFingerprint(
  list: readonly MarketingWrittenConcept[]): string {
  const text = list.filter((c) => c.status === "approved")
    .sort((a, b) => a.id.localeCompare(b.id)).map((c) => [c.id,
      c.centralIdea, c.headline, c.message, c.leadBelief, c.statement,
      c.lookAndFeel, c.layout.join(">"), c.palette.join(","),
      c.heroTreatment, c.pagePicture.prompt]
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
  /** The concepts the owner chose from the previews that passed the
   * floor gate (LEDGER 4qe). */
  chosen: z.array(MarketingStepId).optional(),
  /** What the go records of each chosen concept (LEDGER 4qh): the
   * preview image, the concept's own fingerprint and the last image
   * prompt, as the reference of every later step. */
  previews: z.array(z.strictObject({ concept: MarketingStepId,
    image: text(1, 200), fingerprint: boundedText(1, 40, "id"),
    prompt: text(1, 4000) })).optional(),
  fingerprint: boundedText(1, 40, "id"),
  by: z.strictObject({ name: text(1, 80), role: z.literal("owner") }),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
});
export type MarketingOwnerGo = z.infer<typeof MarketingOwnerGo>;

/** Who sees the five concepts (LEDGER 4ld, 4qp). Our own site and a
 * client job alike: no person of ours sees or approves a concept; the
 * creative director's sign-off is final and generation follows it. The
 * client sees the pictures afterwards. `awaitingGo` and `ownerGo` are
 * kept so files written before 4qp still read; nothing requires or
 * reads them. */
export const MarketingConceptReview = z.discriminatedUnion("job", [
  z.strictObject({ job: z.literal("agency-only"),
    awaitingGo: z.boolean().optional(),
    bench: text(1, 200).optional(),
    /** The blind pairwise distinctness judge's file (LEDGER 4rf). */
    distinct: text(1, 200).optional(),
    ownerGo: MarketingOwnerGo.optional() }),
  z.strictObject({ job: z.literal("client"),
    shownToClient: z.literal(false),
    distinct: text(1, 200).optional() }),
]);
export type MarketingConceptReview = z.infer<typeof MarketingConceptReview>;
