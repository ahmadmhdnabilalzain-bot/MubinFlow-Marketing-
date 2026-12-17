// The floor the council is given (LEDGER 4mg): the reference sites of the
// client's sector and the study files that say what a page of the sector
// must do to stand next to them. Chosen by code; the files are read by
// the caller (`marketingReadCouncilFloor` in the runner package), which
// passes only their names. A sector with no floor site, or none mapped,
// gets the whole set and every file.
import {
  MarketingCouncilFloor, MARKETING_FLOOR_FILE_DIR, marketingFloorFileOf,
  marketingFloorFor, marketingFloorSectorOf,
} from "@payroll/contract";

/** The council's floor for a business sector, from the names of the files
 * in skills/web-developer/library/floor/ (none yet: criteria pending). */
export function buildCouncilFloor(sector: string, names: string[],
  guidelines: MarketingCouncilFloor["guidelines"]["items"] = []):
  MarketingCouncilFloor {
  const id = marketingFloorSectorOf(sector);
  const files = names.filter((n) => {
    const of = marketingFloorFileOf(n);
    return of !== null && (id === null || of === id);
  }).sort().map((n) => `${MARKETING_FLOOR_FILE_DIR}/${n}`);
  return MarketingCouncilFloor.parse({ sector: id ?? "all",
    sites: marketingFloorFor(sector).map((s) => ({ name: s.name,
      url: s.url })),
    criteria: { status: files.length > 0 ? "written" : "pending",
      files },
    guidelines: { status: guidelines.length > 0 ? "written" : "pending",
      items: guidelines } });
}
