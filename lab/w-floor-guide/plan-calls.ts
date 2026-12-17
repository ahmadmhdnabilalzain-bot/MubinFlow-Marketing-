// The plan of the run's writer calls (LEDGER 4mq): what each is
// expected to answer, its limit, the thinking choice and the worst case.
import {
  marketingFloorPlan, marketingFloorWorstCaseUsd,
  marketingReadFloorStudy, marketingFloorCheckerCeilingUsd,
} from "../../packages/marketing/src/marketing/index.ts";
import { reviewConfig } from "../../packages/media-gen/src/review-config.ts";
import { FLOOR_WRITER_SYSTEM } from "../../packages/marketing/src/marketing/services/floor-guide-prompts.ts";
const P = { inUsdPerToken: 3e-6, outUsdPerToken: 15e-6 };
const plan = marketingFloorPlan(marketingReadFloorStudy(process.cwd()));
const cost = (c: (typeof plan)[number]) => c.inTokens * P.inUsdPerToken
  + c.limit * P.outUsdPerToken;
for (const c of plan) {
  const r = reviewConfig("gemini-4-neon", "floor-guideline",
    FLOOR_WRITER_SYSTEM, [{ text: c.prompt }], [], 0);
  console.log(c.name.padEnd(10), `in ${c.inTokens}`.padEnd(11),
    `expect ${c.expectOut}`.padEnd(14), `limit ${c.limit}`.padEnd(13),
    r.why, `worst USD ${cost(c).toFixed(3)}`);
}
console.log("worst case of the run, USD",
  marketingFloorWorstCaseUsd(plan, P).toFixed(2),
  "; checker ceiling USD", marketingFloorCheckerCeilingUsd());
