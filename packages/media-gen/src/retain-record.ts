// Builds the retention record: what was kept, where, for how long.
import { offerFor } from "./retain-offers";
import type {
  Delivered, Kept, Outcome, RetentionRecord,
} from "./retain-types";

const days = (n: number) => `${n} day${n === 1 ? "" : "s"}`;

/** How long the provider's copy stays when it was not deleted. */
function providerFor(d: Delivered): string {
  if (d.providerExpiresAt) return `until ${d.providerExpiresAt}`;
  const s = offerFor(d.provider).defaultKeepSeconds;
  return s ? `${days(Math.round(s / 86400))} after the request finished`
    : "the provider states no period";
}

/** What is still kept after this outcome. */
export function keptAfter(d: Delivered, outcome: Outcome): Kept[] {
  const kept: Kept[] = d.copies.map((c) => ({ what: "our-copy" as const,
    where: c.ref, for: days(d.storeKeepDays) }));
  const gone = outcome === "deleted" || outcome === "already-gone";
  if (!gone) kept.push({ what: "provider-copy", where: d.provider,
    for: providerFor(d) });
  kept.push({ what: "billing-record", where: d.provider,
    for: offerFor(d.provider).staysAfterDelete });
  return kept;
}

/** The record of one request. */
export function retentionRecord(d: Delivered, outcome: Outcome,
  at: string, note: string): RetentionRecord {
  return { record: "retention", version: 1, provider: d.provider,
    requestId: d.requestId, piece: d.piece, stepId: d.stepId, outcome,
    at, kept: keptAfter(d, outcome), note };
}
