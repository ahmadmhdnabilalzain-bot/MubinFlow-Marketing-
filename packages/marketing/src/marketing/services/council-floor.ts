// The floor the council is given (LEDGER 4mg): the owner's reference
// sites of the client's sector, chosen by code. A sector with no floor
// site, or none mapped, gets the whole set.
import {
  MarketingCouncilFloor, marketingFloorFor, marketingFloorSectorOf,
} from "@payroll/contract";

/** The council's floor for a business sector. */
export function buildCouncilFloor(sector: string): MarketingCouncilFloor {
  return MarketingCouncilFloor.parse({
    sector: marketingFloorSectorOf(sector) ?? "all",
    sites: marketingFloorFor(sector).map((s) => ({ name: s.name,
      url: s.url })) });
}
