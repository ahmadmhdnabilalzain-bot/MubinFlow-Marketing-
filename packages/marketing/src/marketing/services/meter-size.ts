// The right size of a job (LEDGER 4i): when a job names where its
// piece will show, the size it carries is the one the engine works out
// from those places' stored ceilings, and what it asks is within it.
import {
  marketingCheckSuppliedRightSize, marketingFitsProfile,
  marketingSizeForDestinations,
} from "@payroll/engine/marketing";
import type {
  MarketingCapability, MarketingJobSizing, MarketingOutputProfile,
} from "@payroll/contract";
import {
  marketingOk, marketingRefuse, type MarketingStoreOps,
} from "../ports";
import type { MarketingMeterAnswer } from "./meter-types";

type Dest = { platform: string; placement: string };
type Sized = { client: string; destinations?: readonly Dest[] | undefined;
  job: { asked: object; rightSize: object; sizing?: Sizing | undefined } };
type Sizing = MarketingJobSizing;

/** Refuses a job whose right size is not the destinations', or whose
 * asked profile is above it. No destinations: nothing to check. */
export async function marketingSizeCheck(ops: MarketingStoreOps,
  i: Sized): Promise<MarketingMeterAnswer<object>> {
  const kinds = marketingKindCheck(i.job);
  if (!kinds.ok) return kinds;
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

/** The size a job's destinations (by kind of output) work out from the
 * size asked: what the job says it made must be that, and no more. */
function marketingSizing(s: MarketingJobSizing) {
  const r = marketingSizeForDestinations({ destinations: s.destinations,
    asked: { ...(s.requested.width ? { width: s.requested.width } : {}),
      ...(s.requested.height ? { height: s.requested.height } : {}),
      ...(s.requested.frameRate ? { fps: s.requested.frameRate } : {}),
      ...(s.requested.bitRateKbps ? { bitrate: s.requested.bitRateKbps }
        : {}) } });
  return r.size;
}

const NAMES = [["width", "width"], ["height", "height"],
  ["frameRate", "fps"], ["bitRateKbps", "bitrate"]] as const;

/** Refuses a job whose right size is not the one its destinations'
 * stated ceilings work out, or whose size made is above it. A job with
 * no sizing is not checked here. */
export function marketingKindCheck(job: { asked: object;
  rightSize: object; sizing?: Sizing | undefined }):
  MarketingMeterAnswer<object> {
  if (job.sizing === undefined) return marketingOk({});
  const worked = marketingSizing(job.sizing) as Record<string, number>;
  const said = job.rightSize as Record<string, number | undefined>;
  const made = job.asked as Record<string, number | undefined>;
  for (const [key, name] of NAMES) {
    const want = worked[name];
    if (said[key] !== want) {
      return marketingRefuse("too-large", `the ${key} of the right size `
        + "is not the one the destinations work out");
    }
    if (made[key] !== undefined && want !== undefined
      && made[key]! > want) {
      return marketingRefuse("too-large",
        `the ${key} made is above the right size`);
    }
  }
  return marketingOk({});
}
