import { MarketingRubricScores } from "./marketing-rubric";
import { z } from "zod";
import { marketingDraftJudge } from "./marketing-draft-judge";
import { IsoDate, text } from "./primitives";
import { MarketingOwner, MarketingRef } from "./marketing-fields";
import { MARKETING_ARABIC_REVIEWERS } from "./marketing-product-review";
import { marketingSeatsAbove } from "./marketing-seats";
import {
  MarketingLedgerPoint, MarketingPoint, MarketingPointAnswer,
  MarketingPointClose, MarketingPointId, MarketingSection,
} from "./marketing-points";
import {
  MARKETING_ARTIFACTS,
  MarketingAgentId,
  MarketingArtifactId,
} from "./marketing-org";

/** Where a document stands: the status words of the hand-offs standard. */
export const MarketingStatus = z.enum([
  "draft",
  "in-review",
  "changes-requested",
  "signed-off",
  "released",
  "superseded",
]);
export type MarketingStatus = z.infer<typeof MarketingStatus>;

/** An agent's verdict on a document. */
export const MarketingVerdict = z.enum(["agree", "change", "object"]);
export type MarketingVerdict = z.infer<typeof MarketingVerdict>;

const Review = z.strictObject({
  by: MarketingAgentId,
  verdict: MarketingVerdict,
  date: IsoDate,
  note: text(1, 500).optional(),
  /** The rubric scores a pass rests on. */
  scores: MarketingRubricScores.optional(),
  /** The points this review raises; the verdict follows from them. */
  points: z.array(MarketingPoint).optional(),
  /** How it closed its own earlier blocking points. */
  closes: z.array(MarketingPointClose).optional(),
  /** The sections its department rests on: a later version that
   * changes none of them does not ask it again. */
  touches: z.array(MarketingSection).optional(),
  /** The version this review was carried over from, when it was. */
  carried: z.number().int().min(1).optional(),
});

const Decision = z.strictObject({ by: MarketingAgentId, date: IsoDate });

const ClientApproval = z.strictObject({
  name: text(1, 80),
  role: text(1, 120),
  date: IsoDate,
  proof: text(1, 300),
});

const Release = z.strictObject({
  by: text(1, 80),
  date: IsoDate,
  level: z.union([z.literal(0), z.literal(1), z.literal(2)]),
  standingRelease: text(1, 120).optional(),
});

const OpenItem = z.strictObject({
  item: text(1, 300),
  owner: MarketingOwner,
  due: IsoDate.optional(),
  /** The point of the ledger this item records, when it does. */
  point: MarketingPointId.optional(),
});

/** The open item of another document that a fix pass answers. */
const Fix = z.strictObject({
  artifact: MarketingArtifactId,
  point: MarketingPointId,
});

/** The passes of the colourist, the sound designer and the compositor:
 * from its second version, one is a fix and names what it answers. */
export const MARKETING_FIX_PASSES = ["grade-pass", "sound-pass",
  "composite-pass"] as const;

const HandOff = z.strictObject({
  to: z.union([MarketingAgentId, z.literal("all")]),
  next: text(1, 300),
  by: IsoDate.optional(),
});

/** The frame every hand-off document shares (hand-offs standard, 3). */
export const MarketingEnvelope = z.strictObject({
  artifact: MarketingArtifactId,
  client: text(1, 120),
  version: z.number().int().min(1),
  date: IsoDate,
  author: MarketingAgentId,
  status: MarketingStatus,
  builtFrom: z.array(MarketingRef),
  reviews: z.array(Review),
  /** With the scores, where the signer's pass is the only one. */
  signOff: Decision.extend({ scores: MarketingRubricScores.optional() })
    .optional(),
  approval: Decision.optional(),
  clientApproval: ClientApproval.optional(),
  release: Release.optional(),
  openItems: z.array(OpenItem),
  handOff: z.array(HandOff),
  /** The maker's answer to each open blocking point of the version
   * before; the host refuses a version that leaves one unanswered. */
  answers: z.array(MarketingPointAnswer).optional(),
  /** Every point of the document so far; the host keeps it. */
  ledger: z.array(MarketingLedgerPoint).optional(),
  /** How many times the document has been returned; the host counts. */
  returns: z.number().int().min(0).optional(),
  /** The open items (a point of another document) that this fix pass
   * answers; a second or later version of a grade, sound or composite
   * pass names at least one, and no other document has the field. */
  fixes: z.array(Fix).min(1).optional(),
  /** The brief fields that carry an assumed value (not the client's)
   * and that this document rests on. A provisional document is never
   * client-approved or released as final; the host re-opens it when an
   * assumption is confirmed or replaced. */
  provisional: z.array(z.strictObject({
    field: text(1, 120),
    basis: text(1, 300),
  })).min(1).optional(),
  /** The conditions of the route or the brief that the maker found
   * true and acted on, each as a sentence. Not an open item and not a
   * hand-off: it records what the document assumes of the case. */
  conditions: z.array(text(1, 300)).min(1).optional(),
  /** The sections this version changed against the one before. */
  changed: z.array(MarketingSection).optional(),
});
export type MarketingEnvelope = z.infer<typeof MarketingEnvelope>;

type Entry = (typeof MARKETING_ARTIFACTS)[number];
type Ctx = z.RefinementCtx;

function fail(ctx: Ctx, path: (string | number)[], message: string) {
  ctx.addIssue({ code: "custom", path: ["envelope", ...path], message });
}

function entryFor(id: MarketingArtifactId): Entry {
  const e = MARKETING_ARTIFACTS.find((a) => a.id === id);
  if (!e) throw new Error(`marketingArtifact: ${id} is not catalogued`);
  return e;
}

function checkSignOff(env: MarketingEnvelope, e: Entry, ctx: Ctx) {
  const signer = e.signOff;
  if (env.signOff && signer === null) {
    fail(ctx, ["signOff"], `${e.id} has no sign-off in the catalogue`);
  } else if (env.signOff && env.signOff.by !== signer
    && !(marketingSeatsAbove(signer).includes(env.signOff.by)
      && (env.returns ?? 0) >= 2)) {
    fail(ctx, ["signOff", "by"], `${e.id} is signed off by ${signer}, or `
      + "after two returns by the seat above (LEDGER 4rd)");
  }
  const needs = env.status === "signed-off" || env.status === "released";
  if (needs && signer !== null && !env.signOff) {
    fail(ctx, ["signOff"], `status ${env.status} needs the sign-off`);
  }
  if ("settledBy" in e && needs && !env.clientApproval) {
    fail(ctx, ["clientApproval"],
      `${e.id} is closed by the client's pick, with its proof`);
  }
}

function checkRest(env: MarketingEnvelope, e: Entry, ctx: Ctx) {
  if (env.artifact !== e.id) {
    fail(ctx, ["artifact"], `this document is a ${e.id}`);
  }
  if (env.author !== e.producer) {
    fail(ctx, ["author"], `${e.id} is written by ${e.producer}`);
  }
  const reviewers: readonly string[] = e.reviewers;
  env.reviews.forEach((r, i) => {
    if (MARKETING_ARABIC_REVIEWERS.includes(r.by)) {
      // The schema accepts an editor or reader review of any row; the
      // engine asks one only where the row lists it.
      if (env.author === r.by) {
        fail(ctx, ["reviews", i, "by"],
          `${r.by} does not review a document it wrote`);
      }
    } else if (!reviewers.includes(r.by)
      && r.by !== marketingDraftJudge(e.id, env.author)) {
      fail(ctx, ["reviews", i, "by"], `${r.by} is not a reviewer of ${e.id}`);
    }
  });
  const by = e.approval?.by ?? null;
  if (env.approval && env.approval.by !== by) {
    fail(ctx, ["approval"], by === null
      ? `${e.id} needs no approval` : `${e.id} is approved by ${by}`);
  }
  if (env.status === "released" && !env.release) {
    fail(ctx, ["release"], "status released needs the release");
  }
}

const EARLY = ["draft", "in-review", "changes-requested"];
const LATE_BLOCKS = ["signOff", "approval", "clientApproval", "release"];

function checkStatus(env: MarketingEnvelope, e: Entry, ctx: Ctx) {
  const early = EARLY.includes(env.status);
  for (const key of LATE_BLOCKS) {
    if (early && key in env) {
      fail(ctx, [key], `status ${env.status} has no ${key} yet`);
    }
  }
  if (env.provisional !== undefined) {
    for (const key of ["clientApproval", "release"]) {
      if (key in env) {
        fail(ctx, [key], `a provisional document has no ${key}: it rests `
          + "on an assumption the client has not confirmed");
      }
    }
  }
  const later = env.clientApproval ? "clientApproval" : "release";
  if (!early && e.signOff !== null && !env.signOff
    && (env.clientApproval || env.release)) {
    fail(ctx, [later], `${later} needs the sign-off first`);
  }
  if (env.release?.level === 0 && env.release.standingRelease) {
    fail(ctx, ["release", "standingRelease"],
      "a release at level 0 names no standing release");
  }
}

function checkRefs(env: MarketingEnvelope, e: Entry, ctx: Ctx) {
  const seen = new Set<string>();
  env.builtFrom.forEach((r, i) => {
    const key = `${r.artifact}@${r.version}`;
    if (seen.has(key)) fail(ctx, ["builtFrom", i], `${key} is listed twice`);
    seen.add(key);
    if (r.artifact === env.artifact && r.version >= env.version) {
      fail(ctx, ["builtFrom", i, "version"],
        `a ${r.artifact} is built only from an earlier version of itself`);
    }
  });
  const reviewed = new Set<string>();
  env.reviews.forEach((r, i) => {
    if (reviewed.has(r.by)) {
      fail(ctx, ["reviews", i, "by"], `${r.by} reviews once`);
    }
    reviewed.add(r.by);
  });
  env.handOff.forEach((h, i) => {
    if (h.to === env.author) {
      fail(ctx, ["handOff", i, "to"], "a hand-off goes to someone else");
    }
    if (h.to === "all" && e.consumers !== "all") {
      fail(ctx, ["handOff", i, "to"],
        `${e.id} has named consumers, so a hand-off cannot go to all`);
    }
  });
}

function checkFixes(env: MarketingEnvelope, ctx: Ctx) {
  const pass = (MARKETING_FIX_PASSES as readonly string[])
    .includes(env.artifact);
  if (!pass && env.fixes !== undefined) {
    fail(ctx, ["fixes"], "only a grade, sound or composite pass has fixes");
  } else if (pass && env.version > 1 && env.fixes === undefined) {
    fail(ctx, ["fixes"], "a fix names the open item it answers");
  }
}

function checkDates(env: MarketingEnvelope, ctx: Ctx) {
  const early = (d: string, path: (string | number)[], what: string) => {
    if (d < env.date) {
      fail(ctx, path, `${what} is dated before the document (${env.date})`);
    }
  };
  env.reviews.forEach((r, i) => early(r.date, ["reviews", i, "date"],
    "the review"));
  if (env.signOff) early(env.signOff.date, ["signOff", "date"], "the sign-off");
  if (env.approval) early(env.approval.date, ["approval", "date"],
    "the approval");
  if (env.clientApproval) early(env.clientApproval.date,
    ["clientApproval", "date"], "the client approval");
  if (env.release) early(env.release.date, ["release", "date"], "the release");
  if (env.release && env.signOff && env.release.date < env.signOff.date) {
    fail(ctx, ["release", "date"], "the release is before the sign-off");
  }
}

/** A whole document `{ envelope, body }`, checked against the catalogue. */
export function marketingArtifact<
  Id extends MarketingArtifactId,
  B extends z.ZodType,
>(id: Id, body: B) {
  const e = entryFor(id);
  return z.strictObject({ envelope: MarketingEnvelope, body })
    .superRefine((doc, ctx) => {
      checkRest(doc.envelope, e, ctx);
      checkSignOff(doc.envelope, e, ctx);
      checkStatus(doc.envelope, e, ctx);
      checkRefs(doc.envelope, e, ctx);
      checkFixes(doc.envelope, ctx);
      checkDates(doc.envelope, ctx);
    });
}
