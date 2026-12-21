// A spline camera path: through every key, speed eased, look-at keys
// honoured, refusals in words, same frames each run.
import { describe, expect, it } from "vitest";
import { compileShot, hashPixels, packShot, project, ShotRefused,
  threeRenderer, validateShot, type ShotInput }
  from "../src";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";

const tex = path.join(__dirname, "../assets");
const FPS = 30;
const keys = [
  { at: 0, position: [30, 8, 0], lookAt: [0, 5, 0] },
  { at: 1.5, position: [0, 14, 30], lookAt: [0, 5, 0] },
  { at: 3, position: [-30, 6, 0], lookAt: [0, 9, 0] },
];
const shotWith = (path: object | undefined, o: object = {}): ShotInput => {
  const s = packShot({ width: 270, height: 480, seconds: 3 }) as any;
  s.canvas.fps = FPS;
  s.camera = { position: [0, 9, 34], lookAt: [0, 5, 0], fov: 28,
    ...(path ? { path } : {}), ...o };
  return s;
};
const fly = (p: object = { keys }) =>
  compileShot(validateShot(shotWith(p)));
const at = (c: ReturnType<typeof fly>, sec: number) =>
  c.cameraPosition[Math.round(sec * FPS) + 1]!;
const dist = (a: number[], b: number[]) =>
  Math.hypot(a[0]! - b[0]!, a[1]! - b[1]!, a[2]! - b[2]!);
const why = (s: ShotInput) => () => validateShot(s);

describe("camera.path goes through every key", () => {
  it("is on each key's position in the frame at its time", () => {
    const c = fly();
    for (const k of keys) {
      expect(dist(at(c, k.at), k.position)).toBeLessThan(1e-9);
    }
  });
  it("leaves the straight line between keys (it is a curve)", () => {
    const c = fly();
    const mid = at(c, 0.75);
    const chord = [(30 + 0) / 2, (8 + 14) / 2, (0 + 30) / 2];
    expect(dist(mid, chord)).toBeGreaterThan(0.5);
  });
  it("holds the first key before it and the last after it", () => {
    const s = shotWith({ keys: [{ at: 0.5, position: [10, 5, 30] },
      { at: 2, position: [-10, 5, 30] }] });
    const c = compileShot(validateShot(s));
    expect(dist(c.cameraPosition[0]!, [10, 5, 30])).toBeLessThan(1e-9);
    expect(dist(c.cameraPosition.at(-1)!, [-10, 5, 30])).toBeLessThan(1e-9);
  });
});

describe("camera.path speed is eased", () => {
  const speeds = (c: ReturnType<typeof fly>) => c.cameraPosition.slice(1,
    -1).map((p, i, a) => i ? dist(p, a[i - 1]!) * FPS : 0).slice(1);
  it("starts and ends slow, and is fastest between", () => {
    const v = speeds(fly());
    const peak = Math.max(...v);
    expect(v[0]!).toBeLessThan(peak * 0.1);
    expect(v.at(-1)!).toBeLessThan(peak * 0.1);
  });
  it("never jumps from one frame to the next", () => {
    const v = speeds(fly());
    const peak = Math.max(...v);
    for (let i = 1; i < v.length; i++) {
      expect(Math.abs(v[i]! - v[i - 1]!)).toBeLessThan(peak * 0.2);
    }
  });
  it("constant ends start at speed, eased ends do not", () => {
    const eased = speeds(fly())[0]!;
    const flat = speeds(fly({ keys, ends: "constant" }))[0]!;
    expect(flat).toBeGreaterThan(eased * 5);
  });
});

describe("camera.path look-at keys", () => {
  it("aims at each key's point at its time", () => {
    const c = fly();
    for (const k of keys) {
      const l = c.cameraLookAt[Math.round(k.at * FPS) + 1]!;
      expect(dist(l, k.lookAt)).toBeLessThan(1e-9);
    }
  });
  it("puts the key's point at the middle of the frame", () => {
    const c = fly();
    const k = keys[2]!, f = Math.round(k.at * FPS) + 1;
    const [x, y] = project([0, 9, 0] as never, c.cameraPosition[f]!,
      c.cameraLookAt[f]!, 28, 270 / 480);
    expect(Math.hypot(x, y)).toBeLessThan(1e-6);
  });
  it("uses the shot's lookAt where a key gives none", () => {
    const c = fly({ keys: [{ at: 0, position: [30, 8, 0] },
      { at: 3, position: [-30, 8, 0] }] });
    expect(dist(c.cameraLookAt[40]!, [0, 5, 0])).toBeLessThan(1e-9);
  });
  it("follows an object by its id", () => {
    const c = fly({ keys: [{ at: 0, position: [30, 8, 0], lookAt: "pack" },
      { at: 3, position: [-30, 8, 0], lookAt: "pack" }] });
    expect(dist(c.cameraLookAt[10]!, [0, 5.05, 0])).toBeLessThan(1e-9);
  });
});

describe("camera.path refused in words", () => {
  const key = (at: number) => ({ at, position: [20, 8, 0] });
  it("refuses times that do not increase, naming the keys", () => {
    expect(why(shotWith({ keys: [key(0), key(2), key(2)] })))
      .toThrow(/key 3 is at 2 s, not after key 2/);
  });
  it("refuses a key after the shot ends", () => {
    expect(why(shotWith({ keys: [key(0), key(4)] })))
      .toThrow(/after the shot ends at 3 s/);
  });
  it("refuses fewer than two keys", () => {
    expect(why(shotWith({ keys: [key(0)] }))).toThrow(ShotRefused);
  });
  it("refuses a look-at object that is not there", () => {
    const k = [key(0), { ...key(1), lookAt: "ghost" }];
    expect(why(shotWith({ keys: k }))).toThrow(/"ghost", which is not/);
  });
  it("refuses a path that shares the shot with push, orbit, frame", () => {
    const p = { keys };
    expect(why(shotWith(p, { push: { toPosition: [0, 5, 20] } })))
      .toThrow(/path and push both move the camera/);
    expect(why(shotWith(p, { orbit: { degrees: 30 } })))
      .toThrow(/path and orbit/);
    expect(why(shotWith(p, { frame: { subjects: ["pack"] } })))
      .toThrow(/path and frame/);
  });
  it("refuses a key with the camera on its own look-at point", () => {
    const k = [key(0), { at: 1, position: [0, 5, 0], lookAt: [0, 5, 0] }];
    expect(why(shotWith({ keys: k }))).toThrow(/on its own look-at/);
  });
});

describe("camera.path own-look-at refusal covers fallbacks", () => {
  it("refuses a key with no look-at standing on the shot's lookAt", () => {
    const k = [{ at: 0, position: [20, 8, 0] },
      { at: 1, position: [0, 5, 0] }];
    expect(why(shotWith({ keys: k }))).toThrow(/on its own look-at/);
  });
  it("refuses a key standing on the object it looks at", () => {
    const k = [{ at: 0, position: [20, 8, 0], lookAt: "pack" },
      { at: 1, position: [0, 5.05, 0], lookAt: "pack" }];
    expect(why(shotWith({ keys: k }))).toThrow(/on its own look-at/);
  });
});

describe("camera.path is repeatable", () => {
  it("gives the same samples each run", () => {
    expect(fly().cameraPosition).toEqual(fly().cameraPosition);
    expect(fly().cameraLookAt).toEqual(fly().cameraLookAt);
  });
  it("draws the same frames each run (Three.js engine)", async () => {
    const s = shotWith({ keys: [{ at: 0, position: [28, 8, 0] },
      { at: 0.5, position: [0, 9, 26] }, { at: 1, position: [-28, 8, 0] }] });
    (s.canvas as any).seconds = 1;
    (s.canvas as any).width = 136;
    (s.canvas as any).height = 240;
    const hashes: string[] = [];
    for (let run = 0; run < 2; run++) {
      const dir = mkdtempSync(path.join(tmpdir(), "path-"));
      const r = await threeRenderer.render(s, { outDir: dir, samples: 8,
        textureDir: tex });
      hashes.push(r.files.map((f) => hashPixels(f)).join());
    }
    expect(hashes[0]).toBe(hashes[1]);
    expect(new Set(hashes[0]!.split(",")).size).toBeGreaterThan(5);
  }, 180000);
});
