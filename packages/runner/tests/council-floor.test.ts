// The council knows the floor (LEDGER 4mg): the packet names the floor
// sites of the client's sector and every criteria file written for it
// under skills/web-developer/library/floor/. A floor file that exists on
// disk but is not in the packet fails here.
import { existsSync, readdirSync } from "node:fs";
import path from "node:path";
import {
  MARKETING_FLOOR_SECTORS, marketingFloorFileOf, marketingFloorFor,
} from "@payroll/contract";
import { marketingCouncilPacket } from "@payroll/marketing/marketing";
import { describe, expect, it } from "vitest";
import { input } from "../../marketing/tests/marketing/council-kit";
import { marketingReadCouncilFloor } from "../src";

const root = path.resolve(__dirname, "../../..");
const dir = path.join(root, "skills/web-developer/library/floor");
const onDisk = existsSync(dir) ? readdirSync(dir) : [];
const kept = { logo: "logo.svg", colours: ["0A0A0A"] };
const packetOf = (sector: string) => marketingCouncilPacket({ ...input,
  floor: marketingReadCouncilFloor(root, sector) }, kept);

describe("the packet of every floor sector", () => {
  for (const sector of MARKETING_FLOOR_SECTORS) {
    const text = packetOf(sector);
    it(`${sector}: names every site of the sector`, () => {
      for (const s of marketingFloorFor(sector)) {
        expect(text).toContain(s.url);
      }
    });
    it(`${sector}: names every floor file on disk for it, or says the `
      + "criteria are pending", () => {
      const mine = onDisk.filter((n) => marketingFloorFileOf(n) === sector);
      for (const f of mine) {
        expect(text).toContain(`web-developer/library/floor/${f}`);
      }
      if (mine.length === 0) expect(text).toContain("criteria: pending");
      else expect(text).not.toContain("criteria: pending");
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
