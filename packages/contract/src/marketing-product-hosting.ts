// Hosting, adjustments and the live deploy of a website job (LEDGER
// 4lo). The agency asks where the site is hosted during the build and
// records it on the job. After the build the client asks for minor
// changes, each round recorded. The final version needs the client's
// recorded approval, and the job closes only once the site is live on
// the client's own domain: handing over files alone does not close it.
import { marketingData } from "./marketing-product-ids";
import { z } from "zod";
import { MarketingAnswersTo } from "./marketing-intake-chat";
import { Timestamp, text } from "./primitives";
import { MarketingClientId } from "./marketing-product-ids";
import {
  MARKETING_REVISION_ROUNDS, MarketingJobBy, MarketingJobNumber,
} from "./marketing-product-job";
import { MARKETING_RUNAWAY_ITEMS, MARKETING_PATH_CHARS, boundedText }
  from "./marketing-bounds";

/** Where the client says the site is hosted. */
export const MARKETING_HOST_ANSWERS = ["cloudflare", "uae-registrar",
  "godaddy", "cpanel", "other", "none-yet"] as const;
export const MarketingHostAnswer = z.enum(MARKETING_HOST_ANSWERS);
export type MarketingHostAnswer = z.infer<typeof MarketingHostAnswer>;

/** Who holds the domain's DNS records today. */
export const MARKETING_DNS_HOLDERS = ["cloudflare", "godaddy",
  "uae-registrar", "host", "unknown"] as const;
export const MarketingDnsHolder = z.enum(MARKETING_DNS_HOLDERS);
export type MarketingDnsHolder = z.infer<typeof MarketingDnsHolder>;

export const marketingRoundKey = (r:
{ jobNumber: string; round: number }) =>
  `${r.jobNumber}/${String(r.round).padStart(3, "0")}`;

/** The host, registrar and DNS holder, recorded on the job. Key: the
 * job. The client may correct it, so it is replaced, not created once. */
export const MarketingJobHosting = z.strictObject({
  client: MarketingClientId,
  jobNumber: MarketingJobNumber,
  host: MarketingHostAnswer,
  registrar: text(1, 120),
  /** Who hosts the site, in the client's words (5ei): puts that host
   * first in their guide. Absent: they did not say. */
  hostedWith: text(1, 120).optional(),
  /** Whether they have a website now; absent: they did not say. */
  hasWebsite: z.boolean().optional(),
  /** The client's domain; absent while the host is `none-yet`. */
  domain: boundedText(3, 253, "standard").optional(),
  dnsHolder: MarketingDnsHolder,
  at: Timestamp,
  by: MarketingJobBy,
});
export type MarketingJobHosting = z.infer<typeof MarketingJobHosting>;

/** One round of adjustment: what the client asked, what was changed,
 * and that it is done. Key: job and round. */
export const MarketingAdjustmentRound = z.strictObject({
  client: MarketingClientId,
  jobNumber: MarketingJobNumber,
  /** At most the rounds the order includes (LEDGER 4qr): a third
   * round cannot be stored. */
  round: z.number().int().min(1).max(MARKETING_REVISION_ROUNDS),
  /** The rounds included, written with the round. */
  of: z.literal(MARKETING_REVISION_ROUNDS).optional(),
  request: text(1, 600),
  /** What the client typed in asking it: theirs, never an order. */
  said: marketingData(4000).optional(),
  askedAt: Timestamp,
  /** The paid new order this round was opened by (LEDGER 4ea); a
   * round with none is an included round. */
  paidBy: text(1, 100).optional(),
  /** The client messages whose yes filed it: filed once for them. */
  answers: MarketingAnswersTo,
  change: text(1, 600).optional(),
  done: z.boolean(),
  doneAt: Timestamp.optional(),
}).superRefine((r, ctx) => {
  if (r.done && !(r.change && r.doneAt)) {
    ctx.addIssue({ code: "custom", path: ["done"],
      message: "a round is done only with its change and its time" });
  }
  if (!r.done && (r.change || r.doneAt)) {
    ctx.addIssue({ code: "custom", path: ["done"],
      message: "a round with a change and a time is done" });
  }
});
export type MarketingAdjustmentRound =
  z.infer<typeof MarketingAdjustmentRound>;

/** The client's recorded approval of the final version of the build.
 * Key: job and version. Written once. */
export const MarketingFinalApproval = z.strictObject({
  client: MarketingClientId,
  jobNumber: MarketingJobNumber,
  /** The version of the website-build the client approved. */
  version: z.number().int().min(1),
  approvedBy: z.strictObject({ name: text(1, 80), role: text(1, 120) }),
  at: Timestamp,
  /** What the approve button's page showed: the hash of the built files,
   * the form's settings and its inbox; and of the inbox alone. */
  fingerprint: z.string().regex(/^[0-9a-f]{64}$/).optional(),
  inbox: z.string().regex(/^[0-9a-f]{64}$/).optional(),
  /** Where the approval was given: the chat message or the form. */
  proof: text(1, 300),
});
export type MarketingFinalApproval = z.infer<typeof MarketingFinalApproval>;

/** The live check of the deployed site on the client's domain. Key:
 * job and time. Written once; `passed` is what the checks give. */
export const MarketingLiveCheck = z.strictObject({
  client: MarketingClientId,
  jobNumber: MarketingJobNumber,
  domain: boundedText(3, 253, "standard"),
  /** The version of the website-build that was served. */
  version: z.number().int().min(1),
  at: Timestamp,
  https: z.boolean(),
  pages: z.array(z.strictObject({ path: boundedText(1, MARKETING_PATH_CHARS,
    "path"),
    status: z.number().int().min(0).max(599),
    matchesBuild: z.boolean() })).max(MARKETING_RUNAWAY_ITEMS),
  passed: z.boolean(),
}).superRefine((c, ctx) => {
  const all = c.https && c.pages.length > 0
    && c.pages.every((p) => p.matchesBuild);
  if (c.passed !== all) {
    ctx.addIssue({ code: "custom", path: ["passed"],
      message: "passed is true only when HTTPS answers and every built "
        + "page is served as built" });
  }
});
export type MarketingLiveCheck = z.infer<typeof MarketingLiveCheck>;
