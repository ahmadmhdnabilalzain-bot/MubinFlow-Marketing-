// A help ticket (LEDGER 4np): the client says "I'm stuck" or raises a
// complaint from the help widget on any client page. The ticket is
// opened on the job with the page, the step and the client's own
// words. A stuck ticket at the hosting step offers the assisted path.
// A complaint is held for a person: no agent answers it.
import { z } from "zod";
import { Lang, Timestamp, text } from "./primitives";
import { MarketingClientId } from "./marketing-product-ids";
import { MarketingJobNumber } from "./marketing-product-job";

export const MARKETING_TICKET_KINDS = ["stuck", "complaint"] as const;
export const MarketingTicketKind = z.enum(MARKETING_TICKET_KINDS);
export type MarketingTicketKind = z.infer<typeof MarketingTicketKind>;

/** One ticket. Key: its `id`. Written once; `state` is the only part
 * that changes, and only a person changes it. */
export const MarketingHelpTicket = z.strictObject({
  id: z.string().regex(/^tk-[a-z0-9][a-z0-9-]{0,60}$/),
  client: MarketingClientId,
  /** Absent only for a page that belongs to no job. */
  jobNumber: MarketingJobNumber.optional(),
  kind: MarketingTicketKind,
  /** The page the client was on, as a path. */
  page: text(1, 200),
  /** The step the client was at, when the page has one. */
  step: z.string().regex(/^[a-z0-9][a-z0-9-]{0,59}$/).optional(),
  /** The client's own words. */
  words: text(1, 2000),
  lang: Lang,
  at: Timestamp,
  state: z.enum(["open", "closed"]),
  /** A complaint is never answered by an agent (LEDGER 4gj). */
  heldForPerson: z.boolean(),
  /** What the ticket offers the client next, when it offers one. */
  offers: z.literal("assisted-path").optional(),
}).superRefine((t, ctx) => {
  if (t.kind === "complaint" && !t.heldForPerson) {
    ctx.addIssue({ code: "custom", path: ["heldForPerson"],
      message: "a complaint is held for a person" });
  }
  if (t.offers && t.kind !== "stuck") {
    ctx.addIssue({ code: "custom", path: ["offers"],
      message: "only a stuck ticket offers the assisted path" });
  }
});
export type MarketingHelpTicket = z.infer<typeof MarketingHelpTicket>;
