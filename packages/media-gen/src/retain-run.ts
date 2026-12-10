// Asks a provider to delete its copy of a delivered file, only after
// our copy is verified; records what was kept where. Written from the
// pages named in `retain-offers.ts`. Deleting is repeatable (the page
// says a repeat gives the same answer) but is tried once here: a
// "try later" is recorded, not looped on. A throw is turned into data.
import { createHash } from "node:crypto";
import { scrub } from "./answer";
import { offerFor } from "./retain-offers";
import { retentionRecord } from "./retain-record";
import type {
  Copy, Deleter, Delivered, Outcome, RetentionRecord,
} from "./retain-types";

/** The SHA-256 hex digest of bytes, for the caller's checks. */
export const hashBytes = (b: Uint8Array): string =>
  createHash("sha256").update(b).digest("hex");

const HEX = /^[0-9a-f]{64}$/;

/** Why a copy is not verified, or null when it is. */
export function copyProblem(c: Copy): string | null {
  if (!HEX.test(c.providerHash) || !HEX.test(c.storedHash)) {
    return `the copy at ${c.ref} has no valid hash`;
  }
  return c.providerHash === c.storedHash ? null
    : `the copy at ${c.ref} does not match what the provider made`;
}

function verified(d: Delivered): string | null {
  if (d.copies.length === 0) return "no copy of the file is stored";
  for (const c of d.copies) {
    const p = copyProblem(c);
    if (p) return p;
  }
  return null;
}

const FROM_STATUS: Record<number, [Outcome, string]> = {
  200: ["deleted", "the provider deleted its copy"],
  404: ["already-gone", "the provider has no such request (gone, "
    + "or not ours); nothing is held there for us to delete"],
  409: ["still-running", "the request is not finished; delete after "
    + "it finishes"],
  503: ["try-later", "the provider says deletion is unavailable now"],
};

/** Deletes the provider's copy after delivery is verified. Never
 * throws; never deletes before the copies match. `key` is only used to
 * scrub a message. */
export async function retainAfterDelivery(d: Delivered,
  del: Deleter | undefined, now: () => string, key = ""):
  Promise<RetentionRecord> {
  const at = now();
  const bad = verified(d);
  if (bad) return retentionRecord(d, "not-verified", at,
    `${bad}; nothing was deleted`);
  const offer = offerFor(d.provider);
  if (!offer.deletes || !del) return retentionRecord(d, "not-offered",
    at, `no deletion call is used for ${d.provider} (${offer.source})`);
  try {
    const r = await del(d.requestId);
    const hit = FROM_STATUS[r.status];
    if (hit) return retentionRecord(d, hit[0], at, hit[1]);
    return retentionRecord(d, "failed", at, scrub(
      `the provider answered HTTP ${r.status}${r.detail
        ? `: ${r.detail.slice(0, 200)}` : ""}`, key));
  } catch (e) {
    return retentionRecord(d, "failed", at, scrub(
      `the deletion call did not complete: ${(e as Error).message}`
        .slice(0, 300), key));
  }
}
