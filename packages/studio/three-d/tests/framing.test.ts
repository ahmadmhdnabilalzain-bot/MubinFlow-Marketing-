import { describe, expect, it } from "vitest";
import { boundPoints, compileShot, ease, packShot, project, validateShot,
  ShotRefused } from "../src";

const size = { width: 270, height: 480, seconds: 4 };

function compiled(mod?: (s: any) => void) {
  const s = packShot(size) as any;
  mod?.(s);
  return compileShot(validateShot(s));
}

describe("camera.frame", () => {
  it("holds the subject inside the safe zone in every frame", () => {
    const c = compiled();
    const fr = c.shot.camera.frame!, z = fr.safe;
    const pts = boundPoints(c.shot, "pack");
    const aspect = size.width / size.height;
    let worst = 0;
    for (let k = 0; k < c.cameraPosition.length; k++) {
      let x0 = 9, x1 = -9, y0 = 9, y1 = -9;
      for (const p of pts) {
        const [x, y] = project(p, c.cameraPosition[k]!, c.cameraLookAt[k]!,
          c.shot.camera.fov, aspect);
        x0 = Math.min(x0, x); x1 = Math.max(x1, x);
        y0 = Math.min(y0, y); y1 = Math.max(y1, y);
      }
      expect(x0).toBeGreaterThanOrEqual(-1 + 2 * z.left - 1e-6);
      expect(x1).toBeLessThanOrEqual(1 - 2 * z.right + 1e-6);
      expect(y0).toBeGreaterThanOrEqual(-1 + 2 * z.bottom - 1e-6);
      expect(y1).toBeLessThanOrEqual(1 - 2 * z.top + 1e-6);
      const share = Math.max((x1 - x0) / 2 / (1 - z.left - z.right),
        (y1 - y0) / 2 / (1 - z.top - z.bottom));
      const t = Math.min(1, Math.max(0, (k - 1) / c.frames));
      const want = fr.fill + (fr.fillTo! - fr.fill) * ease("ease", t);
      worst = Math.max(worst, Math.abs(share - want));
    }
    expect(worst).toBeLessThan(0.01);
  });

  it("follows an orbit and keeps the subject framed", () => {
    const c = compiled((s) => { s.camera.orbit = { degrees: 60 }; });
    const pts = boundPoints(c.shot, "pack");
    for (const k of [1, 30, 60, 90, 121]) {
      for (const p of pts) {
        const [x, y] = project(p, c.cameraPosition[k]!, c.cameraLookAt[k]!,
          c.shot.camera.fov, size.width / size.height);
        expect(Math.abs(x)).toBeLessThan(0.92);
        expect(Math.abs(y)).toBeLessThan(0.9);
      }
    }
  });

  it("refuses a subject that is not in the shot", () => {
    expect(() => compiled((s) => { s.camera.frame.subjects = ["nope"]; }))
      .toThrow(ShotRefused);
  });
});

describe("easing", () => {
  it("takes a cubic bezier as the studio does", () => {
    expect(ease([0.25, 0.1, 0.25, 1], 0)).toBe(0);
    expect(ease([0.25, 0.1, 0.25, 1], 1)).toBe(1);
    // CSS "ease": at x = 0.5 the value is about 0.8.
    expect(ease([0.25, 0.1, 0.25, 1], 0.5)).toBeCloseTo(0.8024, 2);
    expect(ease([0, 0, 1, 1], 0.37)).toBeCloseTo(0.37, 4);
  });

  it("moves the camera by the given curve", () => {
    const a = compiled((s) => { s.camera.push.easing = [0.9, 0, 1, 0.4];
      delete s.camera.frame; });
    const b = compiled((s) => { s.camera.push.easing = "linear";
      delete s.camera.frame; });
    const mid = 61;
    expect(a.cameraPosition[mid]![2]).not.toBeCloseTo(
      b.cameraPosition[mid]![2], 1);
    expect(a.cameraPosition[1]).toEqual(b.cameraPosition[1]);
    expect(a.cameraPosition[a.frames + 1]![2]).toBeCloseTo(28, 6);
  });

  it("refuses a bezier with x outside 0..1", () => {
    expect(() => compiled((s) => { s.camera.push.easing = [2, 0, 1, 1]; }))
      .toThrow(ShotRefused);
  });
});
