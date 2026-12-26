// A judge's answer that says nothing, says it failed, or has the wrong
// shape is never read as a pass.
import { describe, expect, it } from "vitest";
import { marketingFloorMarks, marketingFloorParse }
  from "../../src/marketing/services/floor-judge";
import { marketingVisualParse }
  from "../../src/marketing/services/floor-all-judge";
import { marketingFloorMatches }
  from "../../src/marketing/services/floor-match";
import { marketingFloorReskins }
  from "../../src/marketing/services/floor-reskin";
import { marketingEffectPairParse }
  from "../../src/marketing/services/floor-pair";
import { readPairs } from "../../src/marketing/services/council-distinct";
import { readVerdict } from "../../src/marketing/services/council-bench";

const JUDGES: [string, (text: string) => unknown][] = [
  ["floor scores", (t) => marketingFloorParse(t)],
  ["floor marks", (t) => marketingFloorMarks(t, [{ id: "g1" }])],
  ["floor match", (t) => marketingFloorMatches(t, true)],
  ["floor re-skin", (t) => marketingFloorReskins(t,
    [{ letter: "A", url: "https://a.example/" }])],
  ["visual scores", (t) => marketingVisualParse(t, ["A"])],
  ["effect pair", (t) => marketingEffectPairParse(t)],
  ["council pairs", (t) => readPairs(t, 5)],
  ["council scope", (t) => readPairs(t, 5, true)],
  ["council bench", (t) => readVerdict(t, false)],
];
const JUNK = ["{}", "{\"error\":\"I cannot judge\"}",
  "{\"guidelines\":[],\"match\":[],\"reskin\":[],\"same\":\"none\"}",
  "{\"guidelines\":{\"g1\":{\"met\":\"false\"}},\"same\":[],\"why\":\"x\","
    + "\"scope\":[{\"n\":1,\"holds\":\"false\",\"why\":\"x\"}],"
    + "\"reskin\":{\"A\":{\"yes\":\"false\"}},\"better\":\"false\"}"];

describe("a junk answer to a judge", () => {
  it.each(JUDGES)("%s: is refused, every time", (_name, judge) => {
    const taken = JUNK.filter((text) => {
      try {
        judge(text);
        return true;
      } catch {
        return false;
      }
    });
    expect(taken).toEqual([]);
  });
});

/** The right shape with no words for why. */
const MUTE = ["", " ", "...", "-", "{}", "null"];
const SCOPE = (why: string) => [1, 2, 3, 4, 5].map((n) =>
  ({ n, holds: true, why }));

describe("a council judge's answer with no words", () => {
  it.each(MUTE)("passes nothing: %j", (why) => {
    expect(() => readPairs(JSON.stringify({ same: [], why }), 5)).toThrow();
    expect(() => readPairs(JSON.stringify({ same: [], why: "All differ.",
      scope: SCOPE(why) }), 5, true)).toThrow();
    expect(() => readVerdict(JSON.stringify({ better: "X", why }), false))
      .toThrow();
  });
});
