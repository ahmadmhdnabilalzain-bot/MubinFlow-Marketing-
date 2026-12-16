// Reads the website guide pack from the repository and builds the
// council's knowledge core from it (LEDGER 4lp). The choosing is the
// marketing package's; this file only reads the files.
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import type { MarketingCouncilCore } from "@payroll/contract";
import {
  marketingBuildCouncilCore, type MarketingCoreJob,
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
