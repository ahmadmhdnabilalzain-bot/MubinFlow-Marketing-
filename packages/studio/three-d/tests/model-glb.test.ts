// A supplied GLB in a 3D shot: refusals in words, clips, determinism,
// and the bounds both engines draw.
import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import * as THREE from "three";
import { brightBox, compileShot, findBpyPython, GlbRefused, hashPixels,
  meanAbsDiff, parseGlb, project, readFrame, runBlenderScript, ShotRefused,
  threeRenderer, validateShot, type ShotInput } from "../src";
import { makeGlb } from "./glb-fixture";

const tmp = () => mkdtempSync(path.join(tmpdir(), "glb-"));
const model = (o: object = {}) => ({ kind: "glb", file: "m.glb", size: 20,
  licence: "CC0-1.0", source: "made for the test", ...o });
const shotWith = (m: object, secs = 2): ShotInput => ({ version: 1,
  name: "glb", seed: 3, canvas: { width: 270, height: 480, fps: 24,
    seconds: secs },
  objects: [{ id: "thing", model: m as never, position: [0, 0, 0],
    material: { baseColor: "#ffffff" }, physics: { mode: "none" } }],
  lights: [{ kind: "area", position: [30, 60, 90], target: [0, 10, 0],
    intensity: 4, size: 40 }],
  environment: { kind: "color", color: "#000000", intensity: 0 },
  camera: { position: [0, 12, 70], lookAt: [0, 10, 0], fov: 30 },
  render: { samples: 8, denoise: false, shutter: 0, motionBlurSamples: 2,
    transparent: false, exposure: 0 } });
const compile = (dir: string, s: ShotInput) =>
  compileShot(validateShot(s), { assetDir: dir });
const put = (b: Buffer) => {
  const d = tmp();
  writeFileSync(path.join(d, "m.glb"), b);
  return d;
};

describe("a supplied GLB, refused in words", () => {
  it("refuses a licence we do not accept, or none", () => {
    const bad = (m: object) => () => validateShot(shotWith(m));
    expect(bad(model({ licence: "CC-BY-4.0" }))).toThrow(ShotRefused);
    expect(bad(model({ licence: "CC-BY-4.0" }))).toThrow(/CC0-1\.0, MIT/);
    const none = model() as Record<string, unknown>;
    delete none.licence;
    expect(bad(none)).toThrow(/licence stated as one of/);
    expect(() => validateShot(shotWith(model()))).not.toThrow();
  });

  it("refuses a file over 20 MB, in bytes", () => {
    const dir = put(makeGlb({ pad: 21 * 1024 * 1024 }));
    expect(() => compile(dir, shotWith(model()))).toThrow(
      /bytes; the limit is 20971520 \(20 MB\)/);
  });

  it("refuses more than 500,000 triangles", () => {
    const dir = put(makeGlb({ triangles: 500_001 }));
    expect(() => compile(dir, shotWith(model()))).toThrow(
      /500001 triangles; the limit is 500000/);
  });

  it("refuses a clip name the file does not have, naming its clips", () => {
    const dir = put(makeGlb({ clip: "spin" }));
    expect(() => compile(dir, shotWith(model({ clip: "dance" }))))
      .toThrow(/no clip "dance"; it has: spin/);
    expect(() => compile(put(makeGlb()), shotWith(model({ clip: "x" }))))
      .toThrow(/it has: no clips/);
    expect(compile(dir, shotWith(model({ clip: "spin" }))).glbs!.thing!
      .clips).toEqual([{ name: "spin", duration: 2 }]);
  });

  it("refuses a missing file, a non-GLB, a compressed model, copies", () => {
    expect(() => compile(tmp(), shotWith(model()))).toThrow(/not found/);
    expect(() => compile(put(Buffer.from("not a glb at all, no")),
      shotWith(model()))).toThrow(GlbRefused);
    const packed = makeGlb({ ext: ["EXT_meshopt_compression"] });
    expect(() => parseGlb(packed)).toThrow(/compressed with Meshopt/);
    const two = shotWith(model());
    (two.objects[0] as { count?: number }).count = 2;
    (two.objects[0] as { scatter?: object }).scatter = { center: [0, 0, 0],
      size: [10, 1, 10] };
    expect(() => compile(put(makeGlb()), two)).toThrow(/placed once/);
  });
});

describe("a supplied GLB, fitted and placed", () => {
  const dir = put(makeGlb({ clip: "spin" }));
  const c = compile(dir, shotWith(model({ clip: "spin" })));

  it("fits the longest side to size, centred, base on the floor", () => {
    const b = c.glbs!.thing!.bounds;
    expect(b.max[1] - b.min[1]).toBeCloseTo(20, 4);
    expect(b.min[1]).toBeCloseTo(0, 4);
    expect((b.min[0] + b.max[0]) / 2).toBeCloseTo(0, 4);
    expect((b.min[2] + b.max[2]) / 2).toBeCloseTo(0, 4);
    const ys = c.meshes.thing!.mesh.positions.filter((_, i) => i % 3 === 1);
    expect(Math.max(...ys)).toBeCloseTo(20, 4);
  });

  it("gives the same compile, bytes and all, for the same seed", () => {
    const again = compile(dir, shotWith(model({ clip: "spin" })));
    expect(JSON.stringify(again)).toBe(JSON.stringify(c));
  });
});

describe("Three and Blender agree on the bounds", () => {
  it("Three's own loader measures what compile measured", async () => {
    const dir = put(makeGlb({ box: [0.3, 0.1, 0.5], at: [2, 1, -3] }));
    const spec = compile(dir, shotWith(model({ size: 33 }))).glbs!.thing!;
    const buf = Buffer.from(spec.data, "base64");
    const gltf = await new GLTFLoader().parseAsync(
      buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.length), "");
    gltf.scene.scale.setScalar(spec.scale);
    gltf.scene.position.set(...spec.offset);
    const box = new THREE.Box3().setFromObject(gltf.scene);
    for (let k = 0; k < 3; k++) {
      expect(box.min.getComponent(k)).toBeCloseTo(spec.bounds.min[k]!, 3);
      expect(box.max.getComponent(k)).toBeCloseTo(spec.bounds.max[k]!, 3);
    }
  });

  const py = findBpyPython();
  it.skipIf(!py)("Blender's object has compile's bounds", async () => {
    const dir = put(makeGlb({ box: [0.3, 0.1, 0.5], at: [2, 1, -3] }));
    const c = compile(dir, shotWith(model({ size: 33 })));
    const out = tmp(), job = path.join(out, "job.json");
    writeFileSync(job, JSON.stringify({ ...c, textureDir: "." }));
    const script = path.join(out, "bounds.py");
    writeFileSync(script, [
      "import sys, json, os, bpy",
      "sys.path.insert(0, sys.argv[-1])",
      "import scene_build",
      "a = sys.argv[sys.argv.index('--') + 1:]",
      "job = json.load(open(a[0]))",
      "bpy.ops.wm.read_factory_settings(use_empty=True)",
      "b, _ = scene_build.add_objects(job, '.')",
      "ob = b['thing'][0]",
      "pts = [ob.matrix_world @ __import__('mathutils').Vector(p)",
      "       for p in ob.bound_box]",
      "json.dump({'min': [min(p[i] for p in pts) for i in range(3)],",
      "  'max': [max(p[i] for p in pts) for i in range(3)]},",
      "  open(a[1], 'w'))"].join("\n"));
    const res = path.join(out, "bounds.json");
    const engines = path.join(__dirname, "../engines/blender");
    await runBlenderScript(py!, script, [job, res, engines]);
    const got = JSON.parse(require("node:fs").readFileSync(res, "utf8"));
    const b = c.glbs!.thing!.bounds;
    // Blender is Z-up: (x, y, z) here is (x, -z, y) there.
    const want = { min: [b.min[0], -b.max[2], b.min[1]],
      max: [b.max[0], -b.min[2], b.max[1]] };
    for (let k = 0; k < 3; k++) {
      expect(got.min[k]).toBeCloseTo(want.min[k]!, 2);
      expect(got.max[k]).toBeCloseTo(want.max[k]!, 2);
    }
  });
});

const three = await threeRenderer.available();
describe.skipIf(!three.ok)("a supplied GLB rendered in Three.js", () => {
  const dir = put(makeGlb({ clip: "spin", box: [0.4, 0.4, 0.1] }));
  const opts = (from: number) => ({ outDir: tmp(), from, to: from,
    samples: 8, textureDir: dir });
  const run = (s: ShotInput, from: number) => {
    const o = opts(from);
    mkdirSync(o.outDir, { recursive: true });
    return threeRenderer.render(s, o);
  };

  it("draws the same frame twice, pixel for pixel", async () => {
    const s = shotWith(model({ clip: "spin" }));
    const a = await run(s, 7), b = await run(s, 7);
    expect(hashPixels(a.files[0]!)).toBe(hashPixels(b.files[0]!));
  });

  it("plays the clip: a later frame moves, a still model does not",
    async () => {
      const diff = async (s: ShotInput) => {
        const a = await run(s, 1), b = await run(s, 25);
        return meanAbsDiff(readFrame(a.files[0]!), readFrame(b.files[0]!));
      };
      const moving = await diff(shotWith(model({ clip: "spin" })));
      const still = await diff(shotWith(model()));
      expect(moving).toBeGreaterThan(still * 4);
      expect(moving).toBeGreaterThan(0.2);
    });

  it("fills the box compile says it fills", async () => {
    const s = shotWith(model({ size: 24 }));
    const c = compile(dir, s);
    const f = readFrame((await run(s, 1)).files[0]!);
    const px = brightBox(f, 0.04);
    const b = c.glbs!.thing!.bounds, cam = s.camera;
    const pts = [b.min[0], b.max[0]].flatMap((x) => [b.min[1], b.max[1]]
      .flatMap((y) => [b.min[2], b.max[2]].map((z) => [x, y, z] as const)));
    const q = pts.map((p) => project([p[0], p[1], p[2]], cam.position,
      cam.lookAt, cam.fov, f.width / f.height));
    const x0 = (Math.min(...q.map((v) => v[0])) + 1) / 2 * f.width;
    const x1 = (Math.max(...q.map((v) => v[0])) + 1) / 2 * f.width;
    const y0 = (1 - Math.max(...q.map((v) => v[1]))) / 2 * f.height;
    const y1 = (1 - Math.min(...q.map((v) => v[1]))) / 2 * f.height;
    expect(Math.abs(px.y0 - y0)).toBeLessThan(6);
    expect(Math.abs(px.y1 - y1)).toBeLessThan(6);
    expect(px.x0).toBeGreaterThanOrEqual(x0 - 6);
    expect(px.x1).toBeLessThanOrEqual(x1 + 6);
    expect(px.h).toBeGreaterThan(40);
  });
});
