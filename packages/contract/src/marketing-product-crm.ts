// Our own client record (LEDGER 4qt): we never host a client's site.
// A client with no host gets the finished site as a zip; the order is
// delivered and closed on our side, and a follow-up "no host yet" is
// raised by the flow. Each record here is written by the flow, never
// typed: the delivery, every message to or from the client, and the
// follow-up with its reminders.
import { MarketingHostAnswer } from "./marketing-product-hosting";
import { z } from "zod";
import { Timestamp, text } from "./primitives";
import { MarketingClientId } from "./marketing-product-ids";
import { MarketingJobNumber } from "./marketing-product-job";
import { MARKETING_RUNAWAY_ITEMS, MARKETING_PATH_CHARS, boundedText }
  from "./marketing-bounds";

const Sha = z.string().regex(/^[0-9a-f]{64}$/);

/** The finished site handed over as a zip. Key: job and version. The
 * zip itself is a file named by `stored`; the record holds its hash and
 * its listing so the client's record shows what was handed over. */
export const MarketingJobDelivery = z.strictObject({
  client: MarketingClientId,
  jobNumber: MarketingJobNumber,
  version: z.number().int().min(1),
  kind: z.literal("zip"),
  /** The host the client named, or "none-yet". */
  host: MarketingHostAnswer,
  name: text(1, 120),
  stored: text(1, 300),
  sha256: Sha,
  bytes: z.number().int().min(1),
  files: z.array(z.strictObject({ path: boundedText(1, MARKETING_PATH_CHARS,
    "path"),
    bytes: z.number().int().min(0) })).min(1).max(MARKETING_RUNAWAY_ITEMS),
  at: Timestamp,
});
export type MarketingJobDelivery = z.infer<typeof MarketingJobDelivery>;
export const marketingDeliveryKey = (d:
{ jobNumber: string; version: number }) => `${d.jobNumber}/v${d.version}`;

/** A message between us and a client: queued to go out, sent, or
 * received. Written once. Key: its id. Nothing here is sent by the
 * record itself; a channel sends what is queued. */
export const MarketingClientMessage = z.strictObject({
  id: boundedText(1, 120, "id"),
  client: MarketingClientId,
  jobNumber: MarketingJobNumber.optional(),
  direction: z.enum(["out", "in"]),
  state: z.enum(["queued", "sent", "received"]),
  /** Why it exists: `delivery`, `reminder-30`, `reminder-90`, ... */
  reason: text(1, 60),
  text: z.strictObject({ en: text(1, 1200), ar: text(1, 1200) }),
  /** Where it goes when the client's own sign-up address is not the
   * one (a visitor's e-mail, the owner's management address). */
  // bound: standard: RFC 5321
  to: z.email().max(254).optional(),
  /** The delivery record it carries a download for. */
  delivery: text(1, 120).optional(),
  at: Timestamp,
}).superRefine((m, ctx) => {
  const ok = m.direction === "out" ? m.state !== "received"
    : m.state === "received";
  if (!ok) {
    ctx.addIssue({ code: "custom", path: ["state"],
      message: "an outgoing message is queued or sent; an incoming "
        + "one is received" });
  }
});
export type MarketingClientMessage = z.infer<typeof MarketingClientMessage>;

/** One reminder of a follow-up: days after it was raised, when it is
 * due, and when its message was queued. */
export const MarketingReminder = z.strictObject({
  afterDays: z.number().int().min(1),
  dueAt: Timestamp,
  queuedAt: Timestamp.optional(),
  message: text(1, 120).optional(),
});

/** Something we must still do for a client, raised by the flow. Key:
 * its id. `no-host-yet` is raised when a zip is delivered, reminds the
 * client after 30 and 90 days, and closes when a host is connected. */
export const MarketingFollowUp = z.strictObject({
  id: boundedText(1, 120, "id"),
  client: MarketingClientId,
  jobNumber: MarketingJobNumber,
  kind: z.literal("no-host-yet"),
  state: z.enum(["open", "closed"]),
  raisedAt: Timestamp,
  // bound: security: a client is not sent endless reminders
  reminders: z.array(MarketingReminder).min(1).max(6),
  closedAt: Timestamp.optional(),
  closedBy: text(1, 80).optional(),
}).superRefine((f, ctx) => {
  if ((f.state === "closed") !== (f.closedAt !== undefined)) {
    ctx.addIssue({ code: "custom", path: ["closedAt"],
      message: "a closed follow-up has its time, an open one has none" });
  }
});
export type MarketingFollowUp = z.infer<typeof MarketingFollowUp>;
export const marketingFollowUpId = (job: string, kind: string) =>
  `${job}/${kind}`;

/** The days after delivery when the client is reminded (LEDGER 4qt). */
export const MARKETING_NO_HOST_REMINDER_DAYS = [30, 90] as const;
