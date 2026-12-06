import { z } from "zod";
import { IsoDate, text } from "./primitives";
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

const Ref = z.strictObject({
  artifact: MarketingArtifactId,
  version: z.number().int().min(1),
});

const Review = z.strictObject({
  by: MarketingAgentId,
  verdict: MarketingVerdict,
  date: IsoDate,
  note: text(1, 500).optional(),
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
  owner: text(1, 120),
  due: IsoDate.optional(),
});

const HandOff = z.strictObject({
  to: MarketingAgentId,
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
  builtFrom: z.array(Ref),
  reviews: z.array(Review),
  signOff: Decision.optional(),
  approval: Decision.optional(),
  clientApproval: ClientApproval.optional(),
  release: Release.optional(),
  openItems: z.array(OpenItem),
  handOff: z.array(HandOff),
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
  } else if (env.signOff && env.signOff.by !== signer) {
    fail(ctx, ["signOff", "by"], `${e.id} is signed off by ${signer}`);
  }
  const needs = env.status === "signed-off" || env.status === "released";
  if (needs && signer !== null && !env.signOff) {
    fail(ctx, ["signOff"], `status ${env.status} needs the sign-off`);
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
    if (!reviewers.includes(r.by)) {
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
    });
}
