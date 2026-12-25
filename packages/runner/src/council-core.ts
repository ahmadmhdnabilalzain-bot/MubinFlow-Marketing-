// The council's standard and floor, read from the repository. The
// standard is the owner's rules for website work (LEDGER 4lp, 4vn,
// 5dt), built from the ledger; no page of the old pool is read. The
// choosing is the marketing package's.
import {
  type MarketingCouncilCore, type MarketingCouncilFloor,
} from "@payroll/contract";
import {
  marketingBuildCouncilCore, marketingBuildCouncilFloor,
} from "@payroll/marketing/marketing";
import { cardsFor } from "../../../tools/lib/ledger-scope.mjs";

/** The owner's rules for the website service, under `root`. */
export function marketingReadCouncilCore(root: string):
  MarketingCouncilCore {
  return marketingBuildCouncilCore(cardsFor(root, "website") ?? []);
}

/** The floor of a business sector (LEDGER 4mg): its reference sites. */
export function marketingReadCouncilFloor(sector: string):
  MarketingCouncilFloor {
  return marketingBuildCouncilFloor(sector);
}
