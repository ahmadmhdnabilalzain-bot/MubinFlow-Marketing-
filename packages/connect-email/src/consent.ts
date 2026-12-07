// Who may be written to. Every send takes each recipient with the
// consent record on file (what, when, how it was given); a recipient
// without one, or who withdrew, is left out and named in the answer.
// A list with no consent source, or a bought one, is refused whole.
import { z } from "zod";
import { MarketingFileRef, Timestamp } from "@payroll/contract";
import type { Withdrawal } from "./suppress";

const ADDR = /^[^\s@<>",;]{1,64}@[^\s@<>",;]+\.[^\s@<>",;]{2,}$/;
export const Consent = z.strictObject({
  consent: z.literal("marketing-email"),
  givenAt: Timestamp,
  how: z.enum(["written", "form", "message", "double-opt-in",
    "recorded-spoken"]),
  withdrawnAt: Timestamp.optional(),
  evidence: MarketingFileRef.optional(),
});
export const Recipient = z.strictObject({
  id: z.string().regex(/^[a-z0-9][a-z0-9-]{1,62}$/),
  address: z.string().max(254).regex(ADDR),
  consent: Consent.optional(),
});
export type Recipient = z.infer<typeof Recipient>;

/** Where a list came from, when it is the client's own. Anything else
 * (bought, rented, scraped, unnamed) is refused. */
export const OWN_SOURCES = ["own-signups", "own-customers",
  "event-registrations"] as const;
export const sourceOk = (s: unknown): boolean =>
  OWN_SOURCES.includes(s as never);

export type Left = { id: string; reason: string };

/** Splits recipients into those who may be sent to and those left out.
 * `cap` counts what each has had this week (by id). */
export function classify(rs: Recipient[], nowIso: string,
  gone: Withdrawal[], week: Map<string, number>, cap: number):
{ send: Recipient[]; left: Left[] } {
  const bar = new Map(gone.map((w) => [w.address, w.cause]));
  const send: Recipient[] = [], left: Left[] = [];
  const now = Date.parse(nowIso);
  for (const r of rs) {
    const c = r.consent;
    const why = !c ? "no-consent-on-record"
      : c.withdrawnAt ? "consent-withdrawn"
        : Date.parse(c.givenAt) > now ? "consent-not-yet-given"
          : bar.has(r.address.toLowerCase())
            ? `suppressed-${bar.get(r.address.toLowerCase())}`
            : (week.get(r.id) ?? 0) >= cap ? "weekly-cap-reached"
              : undefined;
    if (why) left.push({ id: r.id, reason: why }); else send.push(r);
  }
  return { send, left };
}
