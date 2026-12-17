// The guidelines as the flow uses them (LEDGER 4mj): the makers' packet
// carries them and the floor gate marks each met or not met. Not yet
// written: none (the packet says pending). Written but stale, or wrong:
// refused, never used. A picture can be judged only on the guidelines
// the gate checks by picture; a page on all of them.
import { existsSync } from "node:fs";
import path from "node:path";
import { repoRoot } from "../memory/repo-root";
import {
  MARKETING_FLOOR_DIR, MARKETING_FLOOR_GUIDELINES_JSON,
} from "./floor-guide-study";
import { marketingFloorGuidelinesFor } from "./floor-guide-write";

export type MarketingFloorGuidelineItem = {
  id: string; sentence: string; check: string };

/** The guidelines a sector's work must meet, or none while none are
 * written. Throws when the written set is stale. */
export function marketingFloorGuidelinesInUse(sector: string,
  kind: "pictures" | "page" | "any" = "any", root: string = repoRoot(),
  floorDir: string = MARKETING_FLOOR_DIR): MarketingFloorGuidelineItem[] {
  if (!existsSync(path.join(root, floorDir,
    MARKETING_FLOOR_GUIDELINES_JSON))) return [];
  return marketingFloorGuidelinesFor(sector, root, floorDir).guidelines
    .filter((g) => kind !== "pictures" || g.check === "picture")
    .map((g) => ({ id: g.id, sentence: g.sentence, check: g.check }));
}
