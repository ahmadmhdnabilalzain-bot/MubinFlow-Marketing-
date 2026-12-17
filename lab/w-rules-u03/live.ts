// Live run for unit U03: the real engine and contract on real connector
// records. No network, no paid call. Run: node --import tsx live.ts
import {
  marketingCheckSuppliedRightSize, marketingRightSize,
} from "../../packages/engine/src/marketing";
import {
  MARKETING_KIND_NEEDS, marketingKindsWithoutCatalogue,
  marketingWayInCarries,
} from "../../packages/contract/src";
import { capabilityRecords as ig } from "../../packages/connect-meta/src";
import { capabilityRecords as li } from "../../packages/connect-linkedin/src";
import { capabilityRecords as tt } from "../../packages/connect-tiktok/src";

const caps = [...(ig as any)("instagram"), ...li(), ...tt()];
const real = caps.filter((c: any) => c.outputCeiling && c.offered);
console.log("connector records with an output ceiling:", real.length,
  "(none yet: the ceilings are not in the connector data)");
// So the run uses two records written by hand from the figures of
// skills/platform-specs, in the contract's own shape.
const ceil = (platform: string, placement: string, w: number, h: number,
  fps: number, secs: number) => ({ platform, placement,
  contentKind: "short-video", offered: true, limits: [],
  source: { page: "https://example.com/specs", date: "2026-12-17" },
  holderConfirmsEachPost: false, consentsToAsk: [],
  outputCeiling: { width: w, height: h, frameRate: fps, lengthSeconds: secs,
    format: "mp4" } });
caps.push(ceil("instagram", "reel", 1080, 1920, 30, 90),
  ceil("tiktok", "feed", 1080, 1920, 30, 60));
const dests = [{ platform: "instagram", placement: "reel" },
  { platform: "tiktok", placement: "feed" }];
console.log("destinations:", JSON.stringify(dests));
if (dests.length) {
  const r = marketingRightSize({ destinations: dests, capabilities: caps });
  console.log("right size:", JSON.stringify(r));
  if (r.ok) {
    console.log("agent supplies the same:", JSON.stringify(
      marketingCheckSuppliedRightSize({ destinations: dests,
        capabilities: caps, supplied: r.rightSize })));
    console.log("agent inflates the width:", JSON.stringify(
      marketingCheckSuppliedRightSize({ destinations: dests,
        capabilities: caps,
        supplied: { ...r.rightSize, width: (r.rightSize.width ?? 1) * 4 } })));
  }
}
console.log("4c needs:", JSON.stringify(MARKETING_KIND_NEEDS),
  "shoppable without catalogue:",
  JSON.stringify(marketingKindsWithoutCatalogue(["shoppable", "image"],
    false)));
for (const op of ["publish", "boost", "createCampaign"] as const) {
  console.log("4l scheduling platform carries", op, "=",
    marketingWayInCarries("scheduling-platform", op));
}
