// Two exports of one effect on one page stay two: each has its own id
// and draws into its own box.
import { describe, expect, it } from "vitest";
import { marketingExportEffect } from "../src/export";

const idOf = (colours: string[]) => /<div id="([^"]+)"/.exec(
  marketingExportEffect("orb", colours).html)![1]!;

describe("the ids of exported effects", () => {
  it("differ between colour sets, and repeat", () => {
    const a = idOf(["#101820", "#ff2d2d"]);
    expect(idOf(["#101820", "#2dff2d"])).not.toBe(a);
    expect(idOf(["#101820", "#ff2d2d"])).toBe(a);
  });
  it("looks first at the box just before its own script", () => {
    const out = marketingExportEffect("orb", ["#101820", "#ff2d2d"]);
    expect(out.html).toContain("previousElementSibling");
    expect(out.file).toBe("mf-fx-orb.html");
  });
});

describe("the id of one snippet", () => {
  it("does not depend on how the options were written", () => {
    const hexes = ["#101820", "#ff2d2d"];
    const a = marketingExportEffect("orb", hexes,
      { maxDpr: 1, budget: false }).html;
    const b = marketingExportEffect("orb", hexes,
      { budget: false, scrollRate: 0.6, maxDpr: 1, force: false }).html;
    expect(b).toBe(a);
  });
});
