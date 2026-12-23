// The client's own host access for the launch of their site, and where
// their domain stands. The access record holds a pointer into the
// Secrets port, never the token; the domain record is what the launch
// last read, so the client's page shows facts and no guess.
import { z } from "zod";
import { Timestamp, text } from "./primitives";
import { MarketingClientId, MarketingSecretRef } from
  "./marketing-product-ids";
import { MarketingJobNumber } from "./marketing-product-job";

/** A Cloudflare account ID: 32 hex characters. */
export const MARKETING_ACCOUNT_ID = /^[0-9a-f]{32}$/i;

/** One record for each job, replaced when the client gives new access
 * or removes it. Held: `secretRef` is set. Removed: `removedAt` is. */
export const MarketingHostAccess = z.strictObject({
  client: MarketingClientId,
  jobNumber: MarketingJobNumber,
  /** Absent on a record made before the choice: Cloudflare. */
  hostType: z.enum(["cloudflare", "cpanel", "netlify", "vercel"])
    .optional(),
  /** Cloudflare only. */
  accountId: z.string().regex(MARKETING_ACCOUNT_ID).optional(),
  /** The host's non-secret facts, by field name; never a key. */
  facts: z.record(text(1, 40), text(1, 253)).optional(),
  secretRef: MarketingSecretRef.optional(),
  givenAt: Timestamp,
  removedAt: Timestamp.optional(),
  by: z.strictObject({ kind: z.literal("client"), id: text(1, 80) }),
}).superRefine((a, ctx) => {
  if ((a.hostType ?? "cloudflare") === "cloudflare" && !a.accountId) {
    ctx.addIssue({ code: "custom", path: ["accountId"],
      message: "a Cloudflare record names the account" });
  }
  if ((a.secretRef === undefined) !== (a.removedAt !== undefined)) {
    ctx.addIssue({ code: "custom", path: ["secretRef"],
      message: "access is held with its pointer, or removed" });
  }
});
export type MarketingHostAccess = z.infer<typeof MarketingHostAccess>;

export const MARKETING_DOMAIN_STATES = ["waiting", "seen", "live"] as const;

/** Where the client's domain stands. `target` is the address their DNS
 * record points to. Waiting: the record is not seen yet. Seen: the
 * host sees it and the site is not yet switched on. Live: it is. */
export const MarketingLaunchDomain = z.strictObject({
  client: MarketingClientId,
  jobNumber: MarketingJobNumber,
  state: z.enum(MARKETING_DOMAIN_STATES),
  /** The address the site was built for, such as `www.example.ae`. */
  host: text(3, 253),
  target: text(3, 253),
  /** When the launch last asked the host about the domain. */
  checkedAt: Timestamp,
});
export type MarketingLaunchDomain = z.infer<typeof MarketingLaunchDomain>;

/** A person's word that the host's own backup is made, given before a
 * publish may overwrite files our route cannot copy. Written once. */
export const MarketingHostBackupConfirm = z.strictObject({
  client: MarketingClientId,
  /** The host it was made on: its type and address. */
  host: text(3, 300),
  by: z.strictObject({ kind: z.enum(["person", "client"]),
    id: text(1, 80) }),
  at: Timestamp,
  /** The files it covers, as they are named under the site's root. */
  files: z.array(text(1, 500)).min(1),
  /** The publish it was given for. */
  attempt: text(1, 100).optional(),
  /** Each file's size and date at the host when it was confirmed. */
  stamps: z.record(text(1, 500), z.string().max(100)).optional(),
});
export type MarketingHostBackupConfirm =
  z.infer<typeof MarketingHostBackupConfirm>;
