import { describe, expect, it } from "vitest";
import { resampleCells } from "../webcam-grid/grid";
import { createCameraGate } from "../webcam-grid/consent";

describe("webcam-grid resampleCells", () => {
  const cells = (cols: number, rows: number) => {
    const a = new Uint8ClampedArray(cols * rows * 3);
    for (let i = 0; i < cols * rows; i++) a.fill(i, i * 3, i * 3 + 3);
    return a;
  };
  it("keeps the picture's shape when the grid grows", () => {
    const out = resampleCells(cells(2, 2), { cols: 2, rows: 2 },
      { cols: 4, rows: 4 });
    expect(out.length).toBe(48);
    expect(out[(0 * 4 + 1) * 3]).toBe(0); // top-left quarter is old cell 0
    expect(out[(0 * 4 + 2) * 3]).toBe(1); // top-right quarter is old cell 1
    expect(out[(3 * 4 + 0) * 3]).toBe(2);
    expect(out[(3 * 4 + 3) * 3]).toBe(3);
  });
  it("never reads past the old cells when it shrinks or is stale", () => {
    const small = resampleCells(cells(8, 6), { cols: 8, rows: 6 },
      { cols: 3, rows: 2 });
    expect(small.length).toBe(18);
    const stale = resampleCells(new Uint8ClampedArray(5),
      { cols: 8, rows: 6 }, { cols: 3, rows: 2 });
    expect(stale.length).toBe(18);
  });
});

describe("camera gate: the device ends on its own", () => {
  it("leaves live and releases the stream", async () => {
    const ended: Array<() => void> = [];
    let stopped = 0;
    const track = { stop: () => { stopped++; },
      addEventListener: (_: string, f: () => void) => { ended.push(f); } };
    const stream = { getTracks: () => [track] } as unknown as MediaStream;
    const media = { getUserMedia: async () => stream };
    const gate = createCameraGate({ media });
    await gate.request({ isTrusted: true, type: "click" });
    expect(gate.state()).toBe("live");
    ended.forEach((f) => f());
    expect(gate.state()).toBe("idle");
    expect(stopped).toBe(1);
  });
});
