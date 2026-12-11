import { describe, expect, it } from "vitest";
import { SIZES, smallSizeCheck } from "../src/small";

const svg = (body: string, vb = "0 0 100 100") =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}">${body}</svg>`;

describe("smallSizeCheck", () => {
  it("uses 16, 24, 32 and 80 px", () => {
    expect([...SIZES]).toEqual([16, 24, 32, 80]);
  });

  it("measures a thin vertical gap that closes at small sizes", async () => {
    // A solid block with a 2-unit slot: 0.32 px at 16, 1.6 px at 80.
    const mark = svg('<path fill-rule="evenodd" d="M10 10H90V90H10Z' +
      'M49 20H51V80H49Z"/>');
    const r = await smallSizeCheck(mark);
    const at = (n: number) => r.find((x) => x.size === n)!;
    expect(at(16).minCounterPx).toBeCloseTo(0.32, 1);
    expect(at(80).minCounterPx).toBeCloseTo(1.6, 1);
    expect(at(16).minGapPx).toBeCloseTo(0.32, 1);
    expect(at(16).flags).toContain("counter-too-small");
    expect(at(16).flags).toContain("gap-too-thin");
    expect(at(80).flags).not.toContain("counter-too-small");
  });

  it("reads the vertical stroke as well as the horizontal", async () => {
    // A 3-unit bar standing upright: only the row runs are thin.
    const tall = await smallSizeCheck(svg('<rect x="48" y="5" width="3" ' +
      'height="90"/>'));
    const flat = await smallSizeCheck(svg('<rect x="5" y="48" width="90" ' +
      'height="3"/>'));
    const s24 = (rs: typeof tall) => rs.find((x) => x.size === 24)!;
    expect(s24(tall).minStrokeHPx).toBeCloseTo(0.72, 1);
    expect(s24(tall).minStrokeVPx).toBeGreaterThan(10);
    expect(s24(flat).minStrokeVPx).toBeCloseTo(0.72, 1);
    expect(s24(flat).minStrokeHPx).toBeGreaterThan(10);
    expect(s24(tall).minStemPx).toBeCloseTo(0.72, 1);
    expect(s24(flat).minStemPx).toBeCloseTo(0.72, 1);
  });

  it("gives null for a counter or gap that is not there", async () => {
    const r = await smallSizeCheck(svg('<rect x="10" y="10" ' +
      'width="80" height="80"/>'));
    expect(r[0]!.minCounterPx).toBeNull();
    expect(r[0]!.minGapPx).toBeNull();
    expect(r[0]!.flags).toEqual([]);
  });

  it("finds the open gap between two bars", async () => {
    const r = await smallSizeCheck(svg('<rect x="10" y="10" width="38" ' +
      'height="80"/><rect x="51" y="10" width="38" height="80"/>'));
    const s16 = r.find((x) => x.size === 16)!;
    expect(s16.minGapPx).toBeCloseTo(0.48, 1);
    expect(s16.minCounterPx).toBeNull();
    expect(s16.flags).toContain("gap-too-thin");
  });
});
