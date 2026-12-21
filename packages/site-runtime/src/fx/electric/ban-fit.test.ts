// Design bans 4sd s2: no glow, no neon. These fail on the old painter
// (three passes, a 18 px shadow, cyan #6fc8ff, widths to 7 px).
import { describe, expect, it } from "vitest";
import { makeBolt } from "./bolt";
import { drawLoop, drawSegs, HAIRLINE, PEAK_ALPHA, type Ctx2 }
  from "./draw";
import { neutralColour, PAPER } from "./index";

function spy() {
  const seen = { blur: [] as number[], width: [] as number[],
    alpha: [] as number[], colour: new Set<string>() };
  const s = { shadowBlur: 0, lineWidth: 1, globalAlpha: 1, strokeStyle: "",
    lineCap: "", lineJoin: "" };
  const ctx = { ...s, clearRect() {}, beginPath() {}, moveTo() {},
    lineTo() {}, closePath() {}, save() {}, restore() {},
    stroke() {
      seen.blur.push(this.shadowBlur); seen.width.push(this.lineWidth);
      seen.alpha.push(this.globalAlpha); seen.colour.add(this.strokeStyle);
    } };
  return { ctx: ctx as unknown as Ctx2, seen };
}
const look = { colour: PAPER, width: 9, alpha: 1 };

describe("electric obeys the bans", () => {
  it("never casts a shadow and never exceeds a hairline", () => {
    const { ctx, seen } = spy();
    drawSegs(ctx, makeBolt(3, { x: 100, y: 0 }, { x: 120, y: 400 }), look);
    drawLoop(ctx, [{ x: 0, y: 0 }, { x: 9, y: 0 }, { x: 9, y: 9 }], look);
    expect(seen.width.length).toBeGreaterThan(10);
    expect(Math.max(...seen.blur)).toBe(0);
    expect(Math.max(...seen.width)).toBeLessThanOrEqual(HAIRLINE);
    expect(Math.max(...seen.alpha)).toBeLessThanOrEqual(PEAK_ALPHA);
    expect([...seen.colour]).toEqual([PAPER]);
  });
  it("turns a neon or pure colour into paper, keeps a grey", () => {
    for (const c of ["#6fc8ff", "#ff2a55", "#ffb347", "#ffffff", "#000000",
      "nope", undefined]) expect(neutralColour(c)).toBe(PAPER);
    expect(neutralColour("#8A8F98")).toBe("#8A8F98");
  });
});
