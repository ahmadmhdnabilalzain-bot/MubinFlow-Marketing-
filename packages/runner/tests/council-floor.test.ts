// The council knows the floor (LEDGER 4mg): the packet names every
// reference site of the client's sector, and no study file (5dt).
import {
  MARKETING_FLOOR_SECTORS, marketingFloorFor,
} from "@payroll/contract";
import { marketingCouncilPacket } from "@payroll/marketing/marketing";
import { describe, expect, it } from "vitest";
import { input } from "../../marketing/tests/marketing/council-kit";
import { marketingReadCouncilFloor } from "../src";

const kept = { logo: "logo.svg", colours: ["0A0A0A"] };
const packetOf = (sector: string) => marketingCouncilPacket({ ...input,
  floor: marketingReadCouncilFloor(sector) }, kept);

describe("the packet of every floor sector", () => {
  for (const sector of MARKETING_FLOOR_SECTORS) {
    it(`${sector}: names every site of the sector and no file`, () => {
      const text = packetOf(sector);
      for (const s of marketingFloorFor(sector)) {
        expect(text).toContain(s.url);
      }
      expect(text).not.toContain("library/floor");
    });
  }
  it("gives an unmapped sector the whole set of sites", () => {
    const text = packetOf("a dromedary racing club");
    expect(text).toContain("sector: all");
    for (const s of marketingFloorFor("a dromedary racing club")) {
      expect(text).toContain(s.url);
    }
  });
});
