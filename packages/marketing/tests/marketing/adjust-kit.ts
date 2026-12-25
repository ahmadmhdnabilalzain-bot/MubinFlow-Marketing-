// A round of change goes the whole road: handed in by the maker, then
// passed by the reviewer's seat. Nothing else marks one done.
import {
  marketingAdjustmentMade, marketingAdjustmentReviewed,
  MARKETING_BUILD_MAKER, MARKETING_BUILD_REVIEWER, type MarketingJobEnv,
} from "../../src/marketing";

export async function passRound(env: MarketingJobEnv,
  k: { client: string; jobNumber: string; round: number }, change: string) {
  const at = { client: k.client, job: k.jobNumber, round: k.round };
  const made = await marketingAdjustmentMade(env, at,
    { kind: "agent", id: MARKETING_BUILD_MAKER }, change);
  if (!made.ok) return made;
  return marketingAdjustmentReviewed(env, at,
    { kind: "agent", id: MARKETING_BUILD_REVIEWER }, "approved", change);
}
