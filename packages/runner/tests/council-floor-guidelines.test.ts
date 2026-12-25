// The makers' packet carries the guidelines (LEDGER 4mj): the council's
// packet, which concept, design and build read, lists each one; a
// stale set is refused, and a sector with none written says pending.
import { describe, expect, it } from "vitest";
import { marketingCouncilPacket, marketingFloorGuidelines }
  from "@payroll/marketing/marketing";
import { input } from "../../marketing/tests/marketing/council-kit";
import {
  checkerOn, edit, floorRoot, goodDraft, rulerOn, studyOf, verdicts, writerOn,
} from "../../marketing/tests/marketing/floor-guide-kit";
import { marketingReadCouncilFloor } from "../src";

const kept = { logo: "logo.svg", colours: ["0A0A0A"] };
const packet = (root: string, sector: string) => marketingCouncilPacket(
  { ...input, floor: marketingReadCouncilFloor(root, sector) }, kept);

describe("the packet's guidelines", () => {
  it("says pending while none are written", () => {
    const text = packet(floorRoot(), "software");
    expect(text).toContain("guidelines: pending");
  });
  it("lists every guideline once they are written", async () => {
    const root = floorRoot();
    const sites = studyOf(root).sites;
    const d = goodDraft(sites);
    const out = await marketingFloorGuidelines({ root, ruler: rulerOn(),
      writer: writerOn(() => JSON.stringify(d)),
      checker: checkerOn((_, k) => verdicts(k.prompt)) });
    expect(out.status).toBe("accepted");
    const text = packet(root, "software");
    expect(text).not.toContain("guidelines: pending");
    for (const g of d.general) {
      expect(text).toContain(`- ${g.id}: ${g.sentence} (gate: ${g.check})`);
    }
    edit(root, "type.md", (t) => `${t}\nChanged.\n`);
    expect(() => packet(root, "software")).toThrow(/stale/);
  });
});
