// A patch that would push a part over its limit gets a plain message
// naming the part and its ids, so the repair turn can act on it.
import { describe, expect, it } from "vitest";
import {
  readFloorPatch,
} from "../../src/marketing/services/floor-guide-prompts";
import { floorRoot, goodDraft, studyOf } from "./floor-guide-kit";

const study = studyOf(floorRoot());
const first = goodDraft(study.sites);
const sector = first.sectors[0]!.sector;
const gl = (id: string) => ({ ...first.sectors[0]!.guidelines[0]!, id });
const ids = (from: number, n: number) =>
  Array.from({ length: n }, (_, i) => `${sector}-g${from + i}`);
const full = { ...first, sectors: [{ sector,
  guidelines: ids(0, 10).map(gl) }] };
const patch = (add: string[], drop: string[] = []) => JSON.stringify({
  sectors: [{ sector, guidelines: add.map(gl) }], drop });

describe("a patch against the limit of a sector", () => {
  it("names the sector, the count and the ids it would have", () => {
    let msg = "";
    try { readFloorPatch(patch(ids(10, 2)), full); } catch (e) {
      msg = (e as Error).message;
    }
    expect(msg).toContain(`sector ${sector} would have 12 guidelines`);
    expect(msg).toContain("at most 10: drop 2 of its ids");
    expect(msg).toContain(`${sector}-g0,`);
    expect(msg).toContain(`${sector}-g11)`);
    expect(msg.length).toBeLessThan(1500);
  });
  it("accepts adding two and dropping two in a full sector", () => {
    const d = readFloorPatch(patch(ids(10, 2), ids(0, 2)), full);
    expect(d.sectors[0]!.guidelines).toHaveLength(10);
  });
});
