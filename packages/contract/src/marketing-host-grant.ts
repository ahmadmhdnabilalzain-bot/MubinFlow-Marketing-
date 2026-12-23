// The client's grant to connect their domain (LEDGER 4mb). The client
// presses one link and approves; the grant records what they allowed,
// for how long, and by which route. The agent acts only through tools
// that read this record, and every change it makes is logged.
import { z } from "zod";
import { Timestamp, text } from "./primitives";
import { MarketingClientId, MarketingSecretRef } from "./marketing-product-ids";
import { MarketingJobNumber } from "./marketing-product-job";
import { boundedText } from "./marketing-bounds";

/** The route the client used, simplest first. The last but one is the
 * client doing it by guide; `assisted-login` is the backup (LEDGER
 * 4np): the client gave their login in the one-time form and our
 * agent signed in. It always ends within 24 hours. */
export const MARKETING_GRANT_METHODS = ["domain-connect", "oauth",
  "scoped-token", "delegate-invite", "manual-steps", "assisted-login"] as const;
export const MarketingGrantMethod = z.enum(MARKETING_GRANT_METHODS);
export type MarketingGrantMethod = z.infer<typeof MarketingGrantMethod>;

/** What the grant lets the agent touch: nothing else is allowed. */
export const MARKETING_GRANT_SCOPES = ["records", "hosting",
  "certificate"] as const;
export const MarketingGrantScope = z.enum(MARKETING_GRANT_SCOPES);
export type MarketingGrantScope = z.infer<typeof MarketingGrantScope>;

const later = (a: string, b: string) => Date.parse(a) <= Date.parse(b);

/** One grant. Key: the job and the grant's `id`. It is written when
 * the client approves; afterwards only `revokedAt` is added, and
 * `secretRef` is set when the client's token is sealed: a pointer into
 * the Secrets port, never the token itself. */
export const MarketingHostGrant = z.strictObject({
  id: boundedText(1, 80, "id"),
  client: MarketingClientId,
  jobNumber: MarketingJobNumber,
  domain: boundedText(3, 253, "standard"),
  provider: boundedText(1, 120, "id"),
  method: MarketingGrantMethod,
  // bound: security: a grant names only the three scopes
  scope: z.array(MarketingGrantScope).min(1).max(3),
  grantedAt: Timestamp,
  /** When the grant ends; absent only when `openEnded` is true. */
  expiresAt: Timestamp.optional(),
  openEnded: z.boolean(),
  revokedAt: Timestamp.optional(),
  /** Where the client's token is sealed, while the grant is held. */
  secretRef: MarketingSecretRef.optional(),
  by: z.strictObject({ kind: z.literal("client"), id: boundedText(1, 80,
    "id") }),
}).superRefine((g, ctx) => {
  const bad = (path: string, message: string) =>
    ctx.addIssue({ code: "custom", path: [path], message });
  if (new Set(g.scope).size !== g.scope.length) {
    bad("scope", "a scope is listed once");
  }
  if (g.openEnded === (g.expiresAt !== undefined)) {
    bad("expiresAt", "a grant has an end or is open-ended, not both");
  }
  if (g.expiresAt && !later(g.grantedAt, g.expiresAt)) {
    bad("expiresAt", "a grant ends after it starts");
  }
  if (g.revokedAt && !later(g.grantedAt, g.revokedAt)) {
    bad("revokedAt", "a grant is revoked after it starts");
  }
});
export type MarketingHostGrant = z.infer<typeof MarketingHostGrant>;

export const MARKETING_DNS_CHANGE_KINDS = ["record-set",
  "record-remove", "hosting-link", "certificate"] as const;
export const MarketingDnsChangeKind = z.enum(MARKETING_DNS_CHANGE_KINDS);
export type MarketingDnsChangeKind = z.infer<typeof MarketingDnsChangeKind>;

/** One line of the change log: what the agent did under a grant, or
 * was refused. Key: the job, the grant and the line's `seq`. Lines
 * are only ever added. */
export const MarketingDnsChange = z.strictObject({
  grant: boundedText(1, 80, "id"),
  jobNumber: MarketingJobNumber,
  seq: z.number().int().min(1),
  at: Timestamp,
  kind: MarketingDnsChangeKind,
  /** The scope this kind of change needs. */
  scope: MarketingGrantScope,
  recordType: boundedText(1, 16, "id").optional(),
  name: text(1, 253),
  value: text(1, 600).optional(),
  /** What was at the name before the change, to put it back; null
   * when there was no record. */
  before: z.strictObject({ content: text(1, 600),
    ttl: z.number().int().min(1), proxied: z.boolean() })
    .nullable().optional(),
  accepted: z.boolean(),
  /** Why a change was refused; absent when accepted. */
  refusal: text(1, 300).optional(),
}).superRefine((c, ctx) => {
  if (c.accepted === (c.refusal !== undefined)) {
    ctx.addIssue({ code: "custom", path: ["refusal"],
      message: "a refused change says why; an accepted one does not" });
  }
});
export type MarketingDnsChange = z.infer<typeof MarketingDnsChange>;
