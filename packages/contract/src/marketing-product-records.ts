// Records of the generated film path: a connector's ledger entry, a
// media attempt, a finishing act and a service price. Attempts and
// acts are operator-only: no client screen or document shows a model,
// an adapter, an engine or a device.
import { z } from "zod";
import { MARKETING_RUNAWAY_CHARS, Money, Timestamp, text }
  from "./primitives";
import { MarketingId } from "./marketing-id";
import { MarketingPeriod } from "./marketing-fields";
import { MarketingWasteCause } from "./marketing-tools-make";
import {
  MarketingClientId, MarketingFileRef, MarketingHash, MarketingHolds,
  MarketingMediaKind, MarketingUsdMicros,
} from "./marketing-product-ids";
import { boundedText } from "./marketing-bounds";

const fail = (ctx: z.RefinementCtx, path: (string | number)[],
  message: string) => ctx.addIssue({ code: "custom", path, message });

/** The first outcome of a connector call: a success, or a refusal no
 * repetition could change. */
export const MarketingConnectorOutcome = z.discriminatedUnion("ok", [
  z.strictObject({ ok: z.literal(true),
    value: z.record(z.string(), z.unknown()) }),
  z.strictObject({ ok: z.literal(false), code: boundedText(1, 60, "id"),
    message: text(1, 500) }),
]);

/** What a connector's idempotency key has done: the shape of the call,
 * the steps taken, the first outcome. Key: `id`, the SHA-256 of the
 * caller's key. A key is claimed by creating this record. */
export const MarketingConnectorLedger = z.strictObject({
  id: MarketingHash,
  client: MarketingClientId,
  key: boundedText(1, 300, "id"),
  // bound: id
  shape: z.string().max(200),
  // bound: id
  op: z.string().max(80),
  // bound: id
  steps: z.record(z.string().max(80),
    z.string().max(MARKETING_RUNAWAY_CHARS)),
  outcome: MarketingConnectorOutcome.optional(),
  /** The holder of the key and when its lease ends (ms since the
   * epoch); another caller may take it over once the lease has passed. */
  owner: text(1, 80).optional(),
  until: z.number().int().min(0).optional(),
  claimedAt: Timestamp,
  updatedAt: Timestamp,
});
export type MarketingConnectorLedger =
  z.infer<typeof MarketingConnectorLedger>;

/** One attempt to make one asset of a signed generation plan. Key:
 * `asset/attempt`. A redo names the attempt it replaces and why; the
 * earlier attempt is then marked `replacedBy`. */
export const MarketingMediaAttempt = z.strictObject({
  client: MarketingClientId,
  piece: MarketingId,
  plan: MarketingId,
  asset: z.string().regex(/^[a-z0-9][a-z0-9-]{0,59}$/),
  attempt: z.number().int().min(1).max(50),
  kind: MarketingMediaKind,
  adapter: boundedText(1, 40, "id"),
  model: boundedText(1, 80, "id"),
  prompt: text(1, 4000),
  seed: z.number().int().min(0).nullable(),
  estimate: MarketingUsdMicros,
  cost: MarketingUsdMicros,
  file: MarketingFileRef.optional(),
  /** `pending` is claimed and not yet answered; the reviewer's
   * `accepted` or `rejected` follows `made`; `failed-charged` is a
   * failure the provider billed. */
  state: z.enum(["pending", "made", "accepted", "rejected", "failed",
    "failed-charged"]),
  /** The key that made the call act once, and the reviewer's note. */
  key: boundedText(8, 80, "id").optional(),
  note: text(1, 300).optional(),
  replaces: z.number().int().min(1).optional(),
  reason: text(1, 300).optional(),
  replacedBy: z.number().int().min(2).optional(),
  looked: z.enum(["usable", "not-usable"]).optional(),
  /** The maker's words to the reviewer, kept while their talk could not
   * be read; filed with it at the next reading. */
  said: z.string().min(1).optional(),
  madeAt: Timestamp,
}).superRefine((a, ctx) => {
  if (["made", "accepted", "rejected"].includes(a.state) && !a.file) {
    fail(ctx, ["file"], "a made attempt has a file");
  }
  if (a.replaces !== undefined && a.replaces >= a.attempt) {
    fail(ctx, ["replaces"], "a redo replaces an earlier attempt");
  }
  if ((a.replaces === undefined) !== (a.reason === undefined)) {
    fail(ctx, ["reason"], "a redo, and only a redo, states its reason");
  }
  if (a.replaces === undefined && a.attempt !== 1) {
    fail(ctx, ["attempt"], "a later attempt names what it replaces");
  }
  if (a.replacedBy !== undefined && a.replacedBy <= a.attempt) {
    fail(ctx, ["replacedBy"], "replaced by a later attempt");
  }
});
export type MarketingMediaAttempt = z.infer<typeof MarketingMediaAttempt>;

/** One paid attempt in the waste log (LEDGER 4eb): what was spent and
 * where it ended. Key: `piece/asset/attempt`. The piece is named by its
 * key as the tool takes it. Operator-only, like an attempt. */
export const MarketingFirstShotRecord = z.strictObject({
  client: MarketingClientId,
  piece: text(1, 120),
  asset: text(1, 60),
  attempt: z.number().int().min(1).max(50),
  agent: boundedText(1, 80, "id"),
  service: text(1, 60),
  kind: boundedText(1, 40, "id"),
  estimate: MarketingUsdMicros,
  cost: MarketingUsdMicros,
  outcome: z.enum(["pending", "used", "waste"]),
  cause: MarketingWasteCause.optional(),
  fix: text(1, 300).optional(),
  at: Timestamp,
});
export type MarketingFirstShotRecord =
  z.infer<typeof MarketingFirstShotRecord>;

/** The passes of a finished film, each a document of the roster. */
export const MarketingFinishPass = z.enum([
  "rough-cut", "grade-pass", "sound-pass", "composite-pass",
  "video-deliverable", "picture-export",
]);
export const MarketingFinishEngine = z.enum(["blender", "resolve", "draft",
  "ffmpeg"]);

/** One act of finishing: engine, device, machine time, file. Key:
 * `piece/pass/n`. A draft is never a deliverable. */
export const MarketingFinishingAct = z.strictObject({
  client: MarketingClientId,
  piece: MarketingId,
  pass: MarketingFinishPass,
  n: z.number().int().min(1).max(99),
  act: z.enum(["conform", "grade", "mix", "composite", "export",
    "export-picture"]),
  engine: MarketingFinishEngine,
  device: text(1, 60),
  machineMs: z.number().int().min(0),
  file: MarketingFileRef.optional(),
  /** The delivery profile an export passed, e.g. `instagram.feed-image`:
   * what tells which platform a file was made for. */
  profile: boundedText(1, 60, "id").optional(),
  /** The version of the slot's design or video an export was made of. */
  docVersion: z.number().int().min(1).optional(),
  /** The frame-rate class an export named (rule 5ai); the post made
   * from the file carries it. */
  rateClass: z.enum(["animation", "cinematic", "film"]).optional(),
  /** The named stills the exported timeline holds. */
  holds: MarketingHolds.optional(),
  outcome: z.enum(["done", "refused", "failed"]),
  reason: text(1, 300).optional(),
  /** The key of the job that made the act: an act that ran again after
   * a crash is recorded once. */
  key: boundedText(1, 120, "id").optional(),
  at: Timestamp,
}).superRefine((a, ctx) => {
  if (a.engine === "draft" && a.pass === "video-deliverable") {
    fail(ctx, ["engine"], "a draft is never a deliverable");
  }
  if (a.outcome === "done" && !a.file) {
    fail(ctx, ["file"], "a done act has a file");
  }
  if (a.outcome !== "done" && !a.reason) {
    fail(ctx, ["reason"], "a refusal says why");
  }
});
export type MarketingFinishingAct = z.infer<typeof MarketingFinishingAct>;

/** The services that are priced as lines of their own (4bh, 4bi). */
export const MarketingServiceName = z.enum([
  "content", "search", "website",
]);

/** What a client pays for one service for its period, and the tier
 * chosen, written beside the two budgets. Key: `period/service`. */
export const MarketingServicePrice = z.strictObject({
  client: MarketingClientId,
  period: MarketingPeriod,
  service: MarketingServiceName,
  priceForPeriod: Money,
  tier: z.string().regex(/^[a-z0-9][a-z0-9-]{0,39}$/),
  writtenAt: Timestamp,
});
export type MarketingServicePrice = z.infer<typeof MarketingServicePrice>;
