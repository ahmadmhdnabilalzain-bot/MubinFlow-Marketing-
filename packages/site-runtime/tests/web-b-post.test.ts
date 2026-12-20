import { describe, expect, it } from "vitest";
import {
  Matrix4, PerspectiveCamera, Plane, Vector3, Vector4,
} from "three";
import {
  bandingReport, blueNoise, bayer, capLut, ditherRamp, identityLut,
  mirrorCamera, obliqueProjection, parseCube, planGrade, reflectPoint,
  sampleLut,
} from "../src/web-b/post";
import type { Env } from "../src/capabilities";

const DESK: Env = { reducedMotion: false, coarsePointer: false,
  saveData: false, webgl: true, lowMemory: false, width: 1440, dpr: 2 };
const PHONE: Env = { ...DESK, coarsePointer: true, width: 390, dpr: 3 };

const cube = (n: number, f: (r: number, g: number, b: number) =>
  number[], head = "") => {
  const rows: string[] = [];
  for (let b = 0; b < n; b++) for (let g = 0; g < n; g++)
    for (let r = 0; r < n; r++)
      rows.push(f(r / (n - 1), g / (n - 1), b / (n - 1)).join(" "));
  return `# made by a test\nTITLE "Warm"\nLUT_3D_SIZE ${n}\n${head}\n` +
    rows.join("\n");
};

describe("a 3D LUT from a .cube file", () => {
  it("reads the size, title and every entry, red varying fastest", () => {
    const l = parseCube(cube(3, (r, g, b) => [r, g * 0.5, b * 0.25]));
    expect(l.size).toBe(3);
    expect(l.title).toBe("Warm");
    expect(l.data.length).toBe(27 * 3);
    // entry (r=1,g=0,b=0) is index 2; (0,1,0) is index 6
    expect(Array.from(l.data.slice(6, 9))).toEqual([1, 0, 0]);
    expect(Array.from(l.data.slice(18, 21))).toEqual([0, 0.5, 0]);
  });

  it("an identity file returns every colour unchanged", () => {
    const l = parseCube(cube(5, (r, g, b) => [r, g, b]));
    for (const c of [[0, 0, 0], [1, 1, 1], [0.3, 0.6, 0.9], [0.5, 0.1, 0.77]])
      sampleLut(l, c[0]!, c[1]!, c[2]!).forEach((v, i) =>
        expect(v).toBeCloseTo(c[i]!, 6));
  });

  it("a warm grade lifts red and drops blue, blending between nodes", () => {
    const l = parseCube(cube(9, (r, g, b) =>
      [Math.min(1, r * 1.1), g, b * 0.85]));
    const [r, , b] = sampleLut(l, 0.5, 0.5, 0.5);
    expect(r).toBeCloseTo(0.55, 3);
    expect(b).toBeCloseTo(0.425, 3);
  });

  it("honours a DOMAIN_MIN and DOMAIN_MAX other than 0 and 1", () => {
    const l = parseCube(cube(2, (r, g, b) => [r, g, b],
      "DOMAIN_MIN 0 0 0\nDOMAIN_MAX 2 2 2"));
    expect(sampleLut(l, 1, 1, 1)[0]).toBeCloseTo(0.5, 6);
  });

  it("refuses a domain whose top is not above its bottom", () => {
    // the shader divides by (max - min): 0 or less is not a grade
    const rows = "0 0 0\n".repeat(8);
    for (const dom of ["DOMAIN_MIN 0 0 0\nDOMAIN_MAX 0 1 1",
      "DOMAIN_MIN 1 0 0\nDOMAIN_MAX 0 1 1", "DOMAIN_MAX -1 -1 -1"])
      expect(() => parseCube(`LUT_3D_SIZE 2\n${dom}\n${rows}`))
        .toThrow(/DOMAIN_MAX/);
  });

  it("refuses a 1D table, a short file and bad numbers", () => {
    expect(() => parseCube("LUT_1D_SIZE 4\n0 0 0\n1 1 1")).toThrow(/1D/);
    expect(() => parseCube("LUT_3D_SIZE 2\n0 0 0\n1 1 1")).toThrow(/8/);
    expect(() => parseCube("LUT_3D_SIZE 2\n" + "a b c\n".repeat(8)))
      .toThrow(/number/);
    expect(() => parseCube("0 0 0")).toThrow(/size/);
    expect(() => parseCube(`LUT_3D_SIZE 2000\n`)).toThrow(/size/);
  });

  it("a phone gets a smaller table of the same grade", () => {
    const big = parseCube(cube(33, (r, g, b) => [r * 0.9, g, b * 0.8]));
    const small = capLut(big, 17);
    expect(small.size).toBe(17);
    const a = sampleLut(big, 0.4, 0.5, 0.6);
    const c = sampleLut(small, 0.4, 0.5, 0.6);
    a.forEach((v, i) => expect(c[i]!).toBeCloseTo(v, 3));
    expect(capLut(small, 33)).toBe(small);
    expect(identityLut(4).size).toBe(4);
  });
});

describe("a smaller table keeps a table's own domain", () => {
  it("the same grade for a table over 0 to 2 (and one over -1 to 1)", () => {
    for (const [lo, hi] of [[0, 2], [-1, 1]] as const) {
      const dom = `DOMAIN_MIN ${lo} ${lo} ${lo}\nDOMAIN_MAX ${hi} ${hi} ${hi}`;
      const big = parseCube(cube(33, (r, g, b) => [r * r, g, b * 0.5], dom));
      const small = capLut(big, 17);
      expect(small.min).toEqual(big.min);
      expect(small.max).toEqual(big.max);
      for (const t of [0.1, 0.4, 0.75, 1]) {
        const x = lo + t * (hi - lo);
        const a = sampleLut(big, x, x, x), c = sampleLut(small, x, x, x);
        a.forEach((v, i) => expect(c[i]!).toBeCloseTo(v, 2));
      }
    }
  });
});

describe("dither removes banding on a ramp (measured)", () => {
  const W = 1024, H = 64, lo = 0.3, hi = 0.34;
  const report = (table?: ReturnType<typeof bayer>) => bandingReport(
    ditherRamp({ lo, hi, width: W, height: H, ...(table ? { table } : {}) }),
    lo, hi, W, H);
  const base = report();

  it("the plain 8-bit ramp bands: steps and wide flat plateaux", () => {
    expect(base.edges).toBeGreaterThan(40);
    expect(base.plateau).toBeGreaterThan(60);
    expect(base.maxError).toBeGreaterThan(0.4);
  });

  for (const [name, table] of [
    ["ordered (Bayer 8)", bayer(8)],
    ["blue noise (32)", blueNoise(32, 7)],
  ] as const) {
    it(`${name} leaves no step and a plateau at least 4 times shorter`, () => {
      const r = report(table);
      expect(r.edges).toBe(0);
      expect(r.plateau).toBeLessThan(base.plateau / 4);
    });
    it(`${name} keeps the local average on the true ramp`, () => {
      const r = report(table);
      expect(r.maxError).toBeLessThan(0.4);
      expect(r.maxError).toBeLessThan(base.maxError);
    });
  }

  it("a Bayer table holds every rank once; blue noise too", () => {
    for (const t of [bayer(4), bayer(8), blueNoise(16, 1)]) {
      const sorted = Array.from(t.data).map((v) => Math.round(v * t.size *
        t.size - 0.5)).sort((a, b) => a - b);
      expect(sorted).toEqual(sorted.map((_, i) => i));
    }
  });

  it("blue noise is deterministic for a seed and differs by seed", () => {
    const a = blueNoise(16, 3), b = blueNoise(16, 3), c = blueNoise(16, 4);
    expect(Array.from(a.data)).toEqual(Array.from(b.data));
    expect(Array.from(a.data)).not.toEqual(Array.from(c.data));
  });

  it("blue noise has less low-frequency energy than white noise", () => {
    const n = 32, t = blueNoise(n, 5);
    const lowpass = (g: (i: number) => number) => {
      let s = 0;
      for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
        let m = 0;
        for (let dy = 0; dy < 4; dy++) for (let dx = 0; dx < 4; dx++)
          m += g(((y + dy) % n) * n + ((x + dx) % n));
        s += (m / 16 - 0.5) ** 2;
      }
      return s / (n * n);
    };
    let seed = 11;
    const white = Array.from({ length: n * n }, () => {
      seed = (seed * 16807) % 2147483647; return seed / 2147483647;
    });
    expect(lowpass((i) => t.data[i]!)).toBeLessThan(
      lowpass((i) => white[i]!) / 3);
  });
});

describe("a planar reflection for one floor plane", () => {
  const floor = new Plane(new Vector3(0, 1, 0), 0.5); // y = -0.5

  it("reflects a point across the plane", () => {
    const p = reflectPoint(new Vector3(1, 2, 3), floor);
    expect(p.toArray()).toEqual([1, -3, 3]);
    expect(reflectPoint(reflectPoint(new Vector3(4, 5, 6), floor), floor)
      .toArray()).toEqual([4, 5, 6]);
  });

  it("the mirror camera sits below the floor and looks up", () => {
    const cam = new PerspectiveCamera(50, 1.6, 0.1, 100);
    cam.position.set(0, 2, 6);
    cam.lookAt(0, 0, 0);
    cam.updateMatrixWorld();
    const m = mirrorCamera(cam, floor);
    expect(m.position.y).toBeCloseTo(-3, 5);
    expect(m.position.z).toBeCloseTo(6, 5);
    const dir = new Vector3(0, 0, -1).applyQuaternion(m.quaternion);
    expect(dir.y).toBeGreaterThan(0);
    expect(m.aspect).toBe(cam.aspect);
  });

  it("a point's mirror image lands where the mirror camera sees it", () => {
    const cam = new PerspectiveCamera(50, 1, 0.1, 100);
    cam.position.set(0, 2, 6);
    cam.lookAt(0, 0, 0);
    cam.updateMatrixWorld();
    const m = mirrorCamera(cam, floor);
    const world = new Vector3(0.7, 1.2, -1);
    const seen = world.clone().applyMatrix4(m.matrixWorldInverse)
      .applyMatrix4(m.projectionMatrix);
    // the real camera sees the reflected point at the mirrored screen x
    const image = reflectPoint(world, floor).applyMatrix4(
      cam.matrixWorldInverse).applyMatrix4(cam.projectionMatrix);
    expect(Math.abs(seen.x)).toBeCloseTo(Math.abs(image.x), 4);
    expect(seen.x).toBeCloseTo(-image.x, 4);
    expect(seen.y).toBeCloseTo(image.y, 4);
  });

  it("the oblique near plane clips what is below the floor", () => {
    const cam = new PerspectiveCamera(50, 1, 0.1, 100);
    cam.position.set(0, 2, 6);
    cam.lookAt(0, 0, 0);
    cam.updateMatrixWorld();
    const m = mirrorCamera(cam, floor);
    const proj: Matrix4 = obliqueProjection(m, floor);
    const clip = (p: Vector3) => {
      const v = new Vector4(p.x, p.y, p.z, 1)
        .applyMatrix4(m.matrixWorldInverse).applyMatrix4(proj);
      return v.z / v.w; // -1 is the near plane
    };
    expect(clip(new Vector3(0, -0.5, 0))).toBeCloseTo(-1, 4); // on the floor
    expect(clip(new Vector3(0, 1, 0))).toBeGreaterThan(-1);   // above: kept
    expect(clip(new Vector3(0, -2, 0))).toBeLessThan(-1);     // below: cut
  });
});

describe("the plan: what runs on which device", () => {
  const all = { lut: true, dither: "blue" as const, reflect: true,
    bloom: true, dof: true };

  it("a desktop runs everything at full size", () => {
    const p = planGrade(DESK, all)!;
    expect(p.lutSize).toBe(33);
    expect(p.dither).toBe("blue");
    expect(p.reflect).toEqual({ scale: 0.5, blur: 1 });
    expect(p.post?.dof).not.toBeNull();
    expect(p.still).toBe(false);
  });

  it("a phone shrinks the table and the mirror, drops depth of field,"
    + " and uses the cheap ordered dither", () => {
    const p = planGrade(PHONE, all)!;
    expect(p.lutSize).toBe(17);
    expect(p.dither).toBe("ordered");
    expect(p.reflect!.scale).toBeLessThan(0.5);
    expect(p.post?.dof).toBeNull();
  });

  it("reduced motion keeps the grade but renders on demand only", () => {
    const p = planGrade({ ...DESK, reducedMotion: true }, all)!;
    expect(p.still).toBe(true);
    expect(p.lutSize).toBe(33);
  });

  it("no WebGL or a data saver gives no plan: keep the still picture", () => {
    expect(planGrade({ ...DESK, webgl: false }, all)).toBeNull();
    expect(planGrade({ ...DESK, saveData: true }, all)).toBeNull();
  });

  it("asking for nothing gives no plan", () => {
    expect(planGrade(DESK, {})).toBeNull();
  });
});
