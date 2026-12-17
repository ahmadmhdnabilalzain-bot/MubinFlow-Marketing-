// Reads the website guide pack from the repository and builds the
// council's knowledge core from it (LEDGER 4lp). The choosing is the
// marketing package's; this file only reads the files.
import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import {
  marketingFloorSectorOf, type MarketingCouncilCore,
  type MarketingCouncilFloor,
} from "@payroll/contract";
import {
  marketingBuildCouncilCore, marketingBuildCouncilFloor,
  marketingFloorGuidelinesInUse,
  type MarketingCoreJob,
} from "@payroll/marketing/marketing";

/** The core for a job, from `skills/website-guide` under `root`. The
 * paths in it are `website-guide/<file>`, the way a pack file is read. */
export function marketingReadCouncilCore(root: string, job: MarketingCoreJob):
  MarketingCouncilCore {
  const dir = path.join(root, "skills", "website-guide");
  const files = readdirSync(dir).filter((f) => f.endsWith(".md"))
    .map((f) => ({ path: `website-guide/${f}`,
      text: readFileSync(path.join(dir, f), "utf8") }));
  return marketingBuildCouncilCore(files, job);
}

/** The floor of a business sector (LEDGER 4mg): its reference sites and
 * the study files found in `skills/web-developer/library/floor`. Where
 * no file is written yet the criteria are pending. */
export function marketingReadCouncilFloor(root: string, sector: string):
  MarketingCouncilFloor {
  const dir = path.join(root, "skills", "web-developer", "library",
    "floor");
  const names = existsSync(dir) ? readdirSync(dir) : [];
  return marketingBuildCouncilFloor(sector, names,
    marketingFloorGuidelinesInUse(marketingFloorSectorOf(sector) ?? "all",
      "any", root));
}
