// The council's run as the `council-record` artifact body of the order
// (LEDGER 4lm step 4): members, round-1 notes, who drafted and who
// backed each of the five, the five, and the clock. The envelope (the
// client, the version, the sign-off) is the lifecycle's to give.
import {
  MarketingCouncilRecordBody, MARKETING_COUNCIL_LIMIT_SECONDS,
  MARKETING_COUNCIL_TARGET_SECONDS, type MarketingCouncilRun,
} from "@payroll/contract";

const VENDORS = ["anthropic", "google", "openai"] as const;
const vendorOf = (v: string) => (VENDORS as readonly string[]).includes(v)
  ? v as typeof VENDORS[number] : "other" as const;

/** The body of the council record for an accepted run. Throws for a
 * refused one: a refused council has no record to sign. The concept
 * ids are those of `marketingCouncilConcepts` (council-1 to council-5). */
export function marketingCouncilRecordBody(run: MarketingCouncilRun):
  MarketingCouncilRecordBody {
  if (run.status !== "accepted") {
    throw new Error(`the council was refused: ${run.refusedWhy ?? "no why"}`);
  }
  const bare = run.picks.find((p) => p.backers.length === 0);
  if (bare !== undefined) {
    throw new Error(`${bare.draft.id} is a refill: no review backed it, and `
      + "the council record needs a backer other than its drafter");
  }
  const vendors = new Set(run.seats.map((s) => vendorOf(s.vendor)));
  const id = (n: number) => `council-${n + 1}`;
  return MarketingCouncilRecordBody.parse({
    members: run.seats.map((s) => ({ id: s.id,
      vendor: vendorOf(s.vendor), model: s.model })),
    notes: run.notes.map((n) => ({ member: n.member, sector: n.sector,
      attraction: n.attractive, extraValue: n.extraValue })),
    drafts: run.picks.map((p, n) => ({ concept: id(n),
      draftedBy: p.draft.drafter, backedBy: p.backers,
      headline: p.draft.headline })),
    five: run.picks.map((_, n) => id(n)),
    timing: { seconds: Math.max(1, run.elapsedMs / 1000),
      targetSeconds: MARKETING_COUNCIL_TARGET_SECONDS,
      limitSeconds: MARKETING_COUNCIL_LIMIT_SECONDS,
      thirdVendor: vendors.size >= 3 ? "different-vendor"
        : "another-model-same-vendor" } });
}
