// The right size of a job (LEDGER 4i): when a job names where its
// piece will show, the size it carries is the one the engine works out
// from those places' stored ceilings, and what it asks is within it.
import {
  marketingCheckSuppliedRightSize, marketingFitsProfile,
} from "@payroll/engine/marketing";
import type { MarketingCapability, MarketingOutputProfile }
  from "@payroll/contract";
import {
  marketingOk, marketingRefuse, type MarketingStoreOps,
} from "../ports";
import type { MarketingMeterAnswer } from "./meter-types";

type Dest = { platform: string; placement: string };
type Sized = { client: string; destinations?: readonly Dest[] | undefined;
  job: { asked: object; rightSize: object } };

/** Refuses a job whose right size is not the destinations', or whose
 * asked profile is above it. No destinations: nothing to check. */
export async function marketingSizeCheck(ops: MarketingStoreOps,
  i: Sized): Promise<MarketingMeterAnswer<object>> {
  if (i.destinations === undefined) return marketingOk({});
  const caps = await ops.list(i.client, "capability");
  if (!caps.ok) {
    return marketingRefuse("store-failed", "the ceilings cannot be read");
  }
  const got = marketingCheckSuppliedRightSize({
    destinations: i.destinations as never,
    capabilities: caps.records.map((r) => r.record as MarketingCapability),
    supplied: i.job.rightSize as MarketingOutputProfile });
  if (!got.ok) return marketingRefuse("too-large", got.message);
  const fit = marketingFitsProfile(i.job.asked as MarketingOutputProfile,
    got.rightSize);
  return fit.ok ? marketingOk({}) : marketingRefuse("too-large", fit.message);
}
