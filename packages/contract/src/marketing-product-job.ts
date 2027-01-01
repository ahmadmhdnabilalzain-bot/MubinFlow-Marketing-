// A folder for each client and a job for each request (LEDGER 4ki).
// A client has a number given at sign-up (`C-0042`); each request under
// it is a job (`C-0042-J007`). Numbers are never reused. Everything a
// job produces carries its `jobNumber`; the history of a job is
// written once, one event at a time, and never changed.
import { z } from "zod";
import { Timestamp, text } from "./primitives";
import { MarketingId } from "./marketing-id";
import { MarketingAgentId } from "./marketing-org";
import { MarketingOrderId } from "./marketing-order-id";
import { MarketingClientId } from "./marketing-product-ids";
import { marketingClientBoth, marketingClientLine }
  from "./marketing-client-arabic";
import { MARKETING_RUNAWAY_ITEMS, MARKETING_PATH_CHARS, boundedText }
  from "./marketing-bounds";

/** The rounds of change every order includes, and no more (LEDGER
 * 4qr). A number, never free text; the flow writes it on the job and
 * on each round. */
export const MARKETING_REVISION_ROUNDS = 2 as const;

/** What the client is told about the rounds, in both languages: up
 * front, on each round and when the rounds are used. The Arabic comes
 * from the gated store (LEDGER 4me). */
export const MARKETING_ROUNDS_TEXT = {
  included: marketingClientLine("rounds.included"),
  used: marketingClientLine("rounds.used"),
} as const;

/** The refusal of a third round: the plain line in both languages. */
export const MARKETING_ROUNDS_USED_MESSAGE =
  marketingClientBoth(MARKETING_ROUNDS_TEXT.used);

/** The line that names a round: `Round 1 of 2`. */
export const marketingRoundLine = (n: number): { en: string; ar: string } =>
  marketingClientLine("rounds.round",
    { n, total: MARKETING_REVISION_ROUNDS });

/** The one pattern of a client's and of a job's number: both grow past
 * their padding. */
export const MARKETING_CLIENT_PATTERN = "C-\\d{4,}";
export const MARKETING_JOB_PATTERN =
  `${MARKETING_CLIENT_PATTERN}-J\\d{3,}`;
/** A client's number, as people read it: `C-0042`. */
export const MarketingClientNumber = z.string()
  .regex(new RegExp(`^${MARKETING_CLIENT_PATTERN}$`));
/** A job's number: the client's number and the job's: `C-0042-J007`. */
export const MarketingJobNumber = z.string()
  .regex(new RegExp(`^${MARKETING_JOB_PATTERN}$`));

const pad = (n: number, w: number) => String(n).padStart(w, "0");

/** The number shown for the n-th client (n from 1). */
export function marketingClientNumberShown(n: number): string {
  return `C-${pad(n, 4)}`;
}

/** The number shown for the n-th job of a client. */
export function marketingJobNumberShown(client: string, n: number): string {
  return `${client}-J${pad(n, 3)}`;
}

/** Reads a job number back into its client number and running number,
 * or null when the text is not one. */
export function marketingJobNumberParse(shown: string):
{ client: string; n: number } | null {
  const m = /^(C-\d{4,})-J(\d{3,})$/.exec(shown);
  return m ? { client: m[1] as string, n: Number(m[2]) } : null;
}

/** Who did something: an agent, the system (code with no seat), or the
 * client. `person` is kept only so old records still read: nothing of
 * ours files one for an order step (LEDGER 4qp). */
export const MarketingJobBy = z.strictObject({
  kind: z.enum(["agent", "system", "person", "client"]),
  id: boundedText(1, 80, "id"),
});
export type MarketingJobBy = z.infer<typeof MarketingJobBy>;

/** The registry of client numbers, held once under the operator's own
 * client. Key: the running number, zero-padded to five digits. Written
 * once and never removed, so a number is never given twice. */
export const MarketingClientNumberRow = z.strictObject({
  client: MarketingClientId,
  n: z.number().int().min(1),
  owner: MarketingClientId,
  at: Timestamp,
});
export type MarketingClientNumberRow =
  z.infer<typeof MarketingClientNumberRow>;

/** The folder of a client, made at sign-up. With `strict`, every new
 * write of a job record names a job that exists. Key: the client. */
export const MarketingClientFile = z.strictObject({
  client: MarketingClientId,
  number: MarketingClientNumber,
  strict: z.boolean(),
  createdAt: Timestamp,
});
export type MarketingClientFile = z.infer<typeof MarketingClientFile>;

/** One request of a client, opened as a job. Key: its number. */
export const MarketingJob = z.strictObject({
  client: MarketingClientId,
  number: MarketingJobNumber,
  n: z.number().int().min(1),
  /** The kind of work, as the folder is named: `website`. */
  kind: z.string().regex(/^[a-z0-9][a-z0-9-]{0,39}$/),
  title: text(1, 80),
  /** The order this job is, when it is one: a sign-up order or a
   * service order (LEDGER 4lt); payment is by this id. */
  order: MarketingOrderId.optional(),
  /** The rounds of change the order includes (LEDGER 4qr): written by
   * the flow when the job opens; absent on jobs opened before it. */
  revisionRounds: z.literal(MARKETING_REVISION_ROUNDS).optional(),
  openedBy: MarketingJobBy,
  openedAt: Timestamp,
});
export type MarketingJob = z.infer<typeof MarketingJob>;

/** What can happen in a job. */
export const MarketingJobEventKind = z.enum([
  "opened", "step-started", "point-raised", "point-answered",
  "point-closed", "step-closed", "version-saved", "order-file", "review-filed",
  "test-run", "cost", "sign-off", "client-approval", "delivered",
  "hosting-recorded", "adjustment", "live-check", "follow-up", "closed",
]);
export type MarketingJobEventKind = z.infer<typeof MarketingJobEventKind>;

/** One thing that happened in a job. Key: the job number and the
 * running number of the event, zero-padded. Never changed. */
export const MarketingJobEvent = z.strictObject({
  client: MarketingClientId,
  jobNumber: MarketingJobNumber,
  seq: z.number().int().min(1),
  at: Timestamp,
  by: MarketingJobBy,
  kind: MarketingJobEventKind,
  step: z.string().regex(/^[a-z0-9][a-z0-9-]{0,59}$/).optional(),
  /** What it is about: a point, a version, a record. */
  ref: boundedText(1, 120, "id").optional(),
  what: text(1, 300),
});
export type MarketingJobEvent = z.infer<typeof MarketingJobEvent>;

/** The key of a job's event. */
export const marketingJobEventKey = (e:
{ jobNumber: string; seq: number }) => `${e.jobNumber}/${pad(e.seq, 6)}`;

const Step = z.string().regex(/^[a-z0-9][a-z0-9-]{0,59}$/);

/** One point a reviewer raised, its answer and who closed it. */
export const MarketingStepPoint = z.strictObject({
  id: z.string().regex(/^P[0-9]{1,3}$/),
  text: text(1, 400),
  rule: text(1, 200),
  kind: z.enum(["blocking", "note"]),
  section: text(1, 80),
  raisedBy: text(1, 80),
  round: z.number().int().min(1),
  status: z.enum(["open", "closed", "held"]),
  answer: text(1, 400).optional(),
  closedBy: text(1, 80).optional(),
  closedHow: z.enum(["fixed", "answered", "withdrawn"]).optional(),
});
export type MarketingStepPoint = z.infer<typeof MarketingStepPoint>;

/** One record of a step, by the agent that did the work, as
 * `org/step-record.json` lays it out. Key: job, step, kind, role and
 * round. */
export const MarketingStepRecord = z.strictObject({
  client: MarketingClientId,
  jobNumber: MarketingJobNumber,
  artifact: Step,
  role: text(1, 80),
  kind: z.enum(["make", "review", "sign-off"]),
  model: boundedText(1, 80, "id"),
  /** The version of the order file the agent read (LEDGER 4kh). */
  orderFileVersion: z.number().int().min(1),
  round: z.number().int().min(1),
  started: Timestamp,
  finished: Timestamp.optional(),
  files: z.array(boundedText(1, MARKETING_PATH_CHARS, "path"))
    .max(MARKETING_RUNAWAY_ITEMS),
  verdict: z.enum(["approved", "changes-asked", "rejected"]).optional(),
  costUsd: z.number().min(0),
  findings: z.number().int().min(0),
  points: z.array(MarketingStepPoint).max(MARKETING_RUNAWAY_ITEMS),
  returns: z.number().int().min(0),
  /** The agent seat that decided (LEDGER 4rd): never a person. */
  decidedBy: MarketingAgentId.nullable(),
  done: z.boolean(),
  /** The business read the agent worked from (LEDGER 4jz). */
  businessRead: z.strictObject({
    file: boundedText(1, MARKETING_PATH_CHARS, "path"),
    version: z.number().int().min(1),
    writtenBy: text(1, 80),
    signedBy: text(1, 80),
  }).optional(),
  /** A recommendation and the agent that gave it, never the lead
   * (LEDGER 4ka). */
  recommendation: text(1, 400).optional(),
  recommendedBy: text(1, 80).optional(),
  /** The media-review file behind a creative judgement (LEDGER 4kc). */
  judgement: z.enum(["route", "picture", "render", "film", "sound",
    "web"]).optional(),
  reviewFile: boundedText(1, MARKETING_PATH_CHARS, "path").optional(),
  /** Every review file of a step in order, the last is `reviewFile`
   * (am-17). */
  reviewFiles: z.array(boundedText(1, MARKETING_PATH_CHARS, "path"))
    .max(MARKETING_RUNAWAY_ITEMS).optional(),
  /** Patch rounds, and the flag once there are more than two (4it). */
  patches: z.array(z.strictObject({ round: z.number().int().min(1),
    what: text(1, 300) })).max(MARKETING_RUNAWAY_ITEMS).optional(),
  patchFlagged: z.boolean().optional(),
  /** Questions sent to the owner, and those refused as a copy or
   * design choice (LEDGER 4ik). */
  ownerQuestions: z.array(z.strictObject({ text: text(1, 300),
    kind: boundedText(1, 40, "id") })).max(MARKETING_RUNAWAY_ITEMS).optional(),
  flaggedQuestions: z.array(z.strictObject({ text: text(1, 300),
    kind: boundedText(1, 40, "id") })).max(MARKETING_RUNAWAY_ITEMS).optional(),
}).superRefine((r, ctx) => {
  const blocking = r.points.some((p) => p.kind === "blocking"
    && p.status !== "closed");
  if (r.done && blocking) {
    ctx.addIssue({ code: "custom", path: ["done"],
      message: "a step with a blocking point open is not done" });
  }
});
export type MarketingStepRecord = z.infer<typeof MarketingStepRecord>;

/** The key of a step record. */
export const marketingStepRecordKey = (r: { jobNumber: string;
  artifact: string; kind: string; role: string; round: number }) =>
  `${r.jobNumber}/${r.artifact}/${r.kind}-${r.role}-r${r.round}`;

/** The shared order file of a job (LEDGER 4kh), one record for each
 * version: what each section holds, by link to the stored document or
 * capture. Key: job and version. Never changed; a new version is a
 * new record. */
export const MarketingOrderFile = z.strictObject({
  client: MarketingClientId,
  jobNumber: MarketingJobNumber,
  version: z.number().int().min(1),
  sections: z.record(z.string().regex(/^[a-z0-9][a-z0-9-]{0,59}$/),
    z.array(text(1, 200)).max(MARKETING_RUNAWAY_ITEMS)),
  at: Timestamp,
  by: MarketingJobBy,
});
export type MarketingOrderFile = z.infer<typeof MarketingOrderFile>;

/** A review filed against a version of a step's work. Key: job, step
 * and its id. Never changed. */
export const MarketingJobReview = z.strictObject({
  id: MarketingId,
  client: MarketingClientId,
  jobNumber: MarketingJobNumber,
  artifact: Step,
  version: z.number().int().min(1),
  reviewer: text(1, 80),
  verdict: z.enum(["approved", "changes-asked", "rejected"]),
  summary: text(1, 600),
  at: Timestamp,
});
export type MarketingJobReview = z.infer<typeof MarketingJobReview>;

/** A live test run of a job's work: what was expected, what happened.
 * Key: job and its id. Never changed. */
export const MarketingJobTest = z.strictObject({
  id: MarketingId,
  client: MarketingClientId,
  jobNumber: MarketingJobNumber,
  scenario: text(1, 200),
  expected: text(1, 400),
  actual: text(1, 400),
  passed: z.boolean(),
  costUsd: z.number().min(0),
  by: MarketingJobBy,
  at: Timestamp,
});
export type MarketingJobTest = z.infer<typeof MarketingJobTest>;

/** The collections whose new records name a job when the client's
 * folder is strict. */
export const MARKETING_JOB_COLLECTIONS = [
  "order-file", "service-order", "task", "agent-run", "document", "media-asset",
  "cost-entry", "step-record", "job-review", "job-test",
  "job-hosting", "job-adjustment", "job-approval", "job-live-check",
  "job-site-bar", "job-floor",
  "job-host-access", "job-launch-domain",
  "adjust-chat", "scene-chat", "guide-task", "job-request-routing",
  "concept-chat",
  "concept-adjustment",
] as const;
