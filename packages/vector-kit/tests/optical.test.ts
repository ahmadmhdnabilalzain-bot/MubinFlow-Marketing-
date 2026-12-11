import { describe, expect, it } from "vitest";
import { P, massOf, pathOf } from "../src/paper";
import { applyOvershoot, centreVisually, compensatedStroke, cornerAngle,
  horizontalStroke, inkTraps, measuredOvershoot, overshoot, polygonArea,
  visualCentre } from "../src/optical";
import { loadFont } from "../src/text";

describe("overshoot", () => {
  it("is nothing for flat forms and more for points than curves", () => {
    expect(overshoot("flat", 100)).toBe(0);
    expect(overshoot("round", 100)).toBeCloseTo(1.5, 9);
    expect(overshoot("pointed", 100)).toBeGreaterThan(overshoot("round", 100));
  });

  it("stretches a circle past its lines on both ends", () => {
    const c = new (P().Path.Circle)(new (P().Point)(50, 50), 50);
    const out = applyOvershoot(c, "round");
    expect(out.bounds.height).toBeCloseTo(103, 3);
    expect(out.bounds.center.y).toBeCloseTo(50, 3);
    expect(out.bounds.width).toBeCloseTo(100, 3);
  });

  it("matches what a real font does: round O over flat H", async () => {
    const f = await loadFont("noto-sans-bold");
    const box = (ch: string) => {
      const b = f.ot.charToGlyph(ch).getBoundingBox();
      return pathOf(`M0 ${b.y1}H1V${b.y2}H0Z`);
    };
    const m = measuredOvershoot(box("O"), box("H"));
    expect(m).toBeGreaterThan(0.005);
    expect(m).toBeLessThan(0.04);
  });
});

describe("stroke compensation", () => {
  it("lifts a stroke that would fall under one pixel", () => {
    const w = compensatedStroke(20, 1000, 16);
    expect((w / 1000) * 16).toBeGreaterThanOrEqual(1);
  });

  it("leaves a sturdy stroke alone", () => {
    expect(compensatedStroke(120, 1000, 64)).toBe(120);
  });

  it("draws horizontals thinner than verticals", () => {
    expect(horizontalStroke(100)).toBeLessThan(100);
  });
});

describe("ink traps", () => {
  const spike = [{ x: 0, y: 0 }, { x: 100, y: 10 }, { x: 0, y: 20 },
    { x: -10, y: 10 }];

  it("measures corner angles", () => {
    expect(cornerAngle({ x: 1, y: 0 }, { x: 0, y: 0 }, { x: 0, y: 1 }))
      .toBeCloseTo(90, 6);
  });

  it("cuts a notch into a sharp corner and only there", () => {
    const out = inkTraps(spike, 60, 3, 8);
    expect(out.length).toBe(spike.length + 2);
    expect(polygonArea(out)).toBeLessThan(polygonArea(spike));
  });

  it("leaves a square untouched", () => {
    const sq = [{ x: 0, y: 0 }, { x: 10, y: 0 }, { x: 10, y: 10 },
      { x: 0, y: 10 }];
    expect(inkTraps(sq)).toEqual(sq);
  });
});

describe("visual centring", () => {
  const tri = pathOf("M0 100L100 100L50 0Z");

  it("puts the centre of a triangle below its box centre", () => {
    expect(massOf(tri).cy).toBeGreaterThan(tri.bounds.center.y);
    const v = visualCentre(tri, 1, 0);
    expect(v.y).toBeCloseTo(66.67, 1);
  });

  it("moves a mark so its visual centre lands on the target", () => {
    const out = centreVisually(tri, { x: 200, y: 200 }, 0.5, 0);
    expect(visualCentre(out, 0.5, 0).x).toBeCloseTo(200, 3);
    expect(visualCentre(out, 0.5, 0).y).toBeCloseTo(200, 3);
  });
});
