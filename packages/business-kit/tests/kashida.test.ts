import { describe, expect, it } from "vitest";
import { justify, justifyParagraph, spots, TATWEEL } from "../src/kashida";

const m = (s: string): number => [...s].reduce(
  (a, c) => a + (c === TATWEEL ? 4 : c === " " ? 3 : 10), 0);

describe("kashida spots", () => {
  it("ranks seen-family letters first", () => {
    const s = spots("مسجد");
    expect(s[0]!.at).toBe(1);
    expect(s[0]!.rank).toBe(1);
  });
  it("never cuts lam-alef or a letter that does not join forward", () => {
    expect(spots("لا")).toEqual([]);
    expect(spots("دار")).toEqual([]);
    expect(spots("وب").length).toBe(0);
  });
});

describe("justify", () => {
  it("leaves a line already at the target alone", () => {
    const f = justify("بيت كبير", 10, m);
    expect(f.text).toBe("بيت كبير");
    expect(f.bars).toBe(0);
  });
  it("adds bars to reach the target within one bar", () => {
    const target = m("سمسم سمسم") + 20;
    const f = justify("سمسم سمسم", target, m);
    expect(f.bars).toBe(5);
    expect(target - m(f.text)).toBeLessThan(4);
    expect(f.text.replaceAll(TATWEEL, "")).toBe("سمسم سمسم");
  });
  it("spreads one bar per word before a second", () => {
    const f = justify("سمسم سمسم", m("سمسم سمسم") + 8, m);
    const per = f.text.split(" ").map((w) => w.split(TATWEEL).length - 1);
    expect(per).toEqual([1, 1]);
  });
  it("reports short when no place is left", () => {
    expect(justify("دار", 500, m).short).toBe(true);
  });
  it("does not justify the last line of a paragraph", () => {
    const fits = justifyParagraph("سمسم ".repeat(12).trim(), 100, m);
    expect(fits.length).toBeGreaterThan(1);
    expect(fits[fits.length - 1]!.bars).toBe(0);
  });
});
