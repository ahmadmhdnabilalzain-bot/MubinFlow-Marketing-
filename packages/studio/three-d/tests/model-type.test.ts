// Extruded type in a 3D shot: Arabic joins, depth and bevel limits, the
// glyph cap, refusals in words, determinism, and the bounds the engines
// draw. Fonts: Noto Sans Bold and Noto Naskh Arabic Bold (OFL-1.1).
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync }
  from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { brightBox, compileShot, findBpyPython, hashPixels, project,
  readFrame, runBlenderScript, ShotRefused, threeRenderer, TypeRefused,
  validateShot, type ShotInput } from "../src";
import { ensureFonts } from "./type-fonts";

const dir = await ensureFonts();
const tmp = () => mkdtempSync(path.join(tmpdir(), "type-"));
const LATIN = "noto-sans-bold.ttf", ARABIC = "noto-naskh-arabic-bold.ttf";
const model = (text: string, o: object = {}) => ({ kind: "text", text,
  font: /[\u0600-\u06ff]/.test(text) ? ARABIC : LATIN, licence: "OFL-1.1",
  source: "Noto fonts project", size: 10, depth: 3, bevel: 0.2, ...o });
const shotWith = (m: object, secs = 2): ShotInput => ({ version: 1,
  name: "type", seed: 3, canvas: { width: 360, height: 270, fps: 24,
    seconds: secs },
  objects: [{ id: "t", model: m as never, position: [0, 0, 0],
    material: { baseColor: "#ffffff" }, physics: { mode: "none" } }],
  lights: [{ kind: "area", position: [30, 60, 90], target: [0, 5, 0],
    intensity: 4, size: 40 }],
  environment: { kind: "color", color: "#000000", intensity: 0 },
  camera: { position: [0, 5, 70], lookAt: [0, 5, 0], fov: 30 },
  render: { samples: 8, denoise: false, shutter: 0, motionBlurSamples: 2,
    transparent: false, exposure: 0 } });
const compile = (m: object) =>
  compileShot(validateShot(shotWith(m)), { assetDir: dir });
const spec = (m: object) => compile(m).types!.t!;

/** Widest stretch of the front face with no ink under it, in cm. */
function inkGap(m: object): number {
  const mesh = compile(m).meshes.t!.mesh;
  const spans: [number, number][] = [];
  for (let i = 0; i < mesh.indices.length; i += 3) {
    const ix = [0, 1, 2].map((k) => mesh.indices[i + k]!);
    if (ix.some((v) => mesh.normals[v * 3 + 2]! < 0.99)) continue;
    const xs = ix.map((v) => mesh.positions[v * 3]!);
    spans.push([Math.min(...xs), Math.max(...xs)]);
  }
  spans.sort((a, b) => a[0] - b[0]);
  let reach = spans[0]![1], gap = 0;
  for (const [lo, hi] of spans) {
    gap = Math.max(gap, lo - reach);
    reach = Math.max(reach, hi);
  }
  return gap;
}

describe("Arabic outlines keep their joins", () => {
  const word = "\u0628\u064a\u062a"; // beh, yeh, teh: initial, medial, final
  const alone = ["\u0628", "\u064a", "\u062a"].flatMap((l) =>
    spec(model(l)).glyphIds);

  it("draws the joined forms, never the isolated letters", () => {
    const ids = spec(model(word)).glyphIds;
    expect(spec(model(word)).direction).toBe("rtl");
    // Three bodies in their own forms (final, medial, initial); only the
    // dots, which every form shares, match a letter drawn alone.
    expect(ids.filter((i) => !alone.includes(i))).toHaveLength(3);
    expect(ids.filter((i) => alone.includes(i))).toHaveLength(3);
  });

  it("leaves no break in the ink of a joined word", () => {
    expect(inkGap(model(word))).toBeLessThan(0.05);
    expect(inkGap(model("\u0628 \u062a"))).toBeGreaterThan(1);
  });

  it("sets Arabic right to left and digits left to right", () => {
    const digits = spec(model("12", { font: ARABIC })).glyphIds;
    const line = spec(model("\u0628 12")).glyphIds;
    expect(line.slice(0, 2)).toEqual(digits);
    expect(spec(model("\u062f\u0628\u064a")).direction).toBe("rtl");
    expect(spec(model("Dubai")).direction).toBe("ltr");
  });
});

describe("depth, bevel and glyph limits", () => {
  const bad = (o: object, words: RegExp) => {
    const run = () => validateShot(shotWith(model("Dubai", o)));
    expect(run).toThrow(ShotRefused);
    expect(run).toThrow(words);
  };

  it("keeps depth between 2% and 200% of the size", () => {
    bad({ depth: 0.1 }, /depth 0\.1 cm must be between 0\.2 and 20 cm/);
    bad({ depth: 20.5 }, /must be between 0\.2 and 20 cm/);
    expect(() => validateShot(shotWith(model("Dubai",
      { depth: 0.2, bevel: 0 })))).not.toThrow();
    expect(() => validateShot(shotWith(model("Dubai",
      { depth: 20 })))).not.toThrow();
  });

  it("keeps the bevel under half the depth and 3% of the size", () => {
    bad({ depth: 0.4, bevel: 0.3 }, /at most half the depth/);
    bad({ depth: 3, bevel: 0.31 }, /at most 0\.3 cm for this size/);
    expect(() => validateShot(shotWith(model("Dubai",
      { bevel: 0.3 })))).not.toThrow();
  });

  it("makes the solid exactly as deep as asked, bevel or none", () => {
    for (const bevel of [0, 0.3]) {
      const m = compile(model("Dubai", { depth: 4, bevel })).meshes.t!.mesh;
      const zs = m.positions.filter((_, i) => i % 3 === 2);
      expect(Math.min(...zs)).toBeCloseTo(-2, 5);
      expect(Math.max(...zs)).toBeCloseTo(2, 5);
    }
  });

  it("rounds the edge: the bevel leans normals, the front draws in", () => {
    const sharp = compile(model("Dubai", { bevel: 0 })).meshes.t!.mesh;
    const round = compile(model("Dubai", { bevel: 0.3 })).meshes.t!.mesh;
    const lean = (m: typeof sharp) => m.normals.filter((_, i) =>
      i % 3 === 2 && Math.abs(m.normals[i]!) > 0.1
      && Math.abs(m.normals[i]!) < 0.9).length;
    expect(lean(sharp)).toBe(0);
    expect(lean(round)).toBeGreaterThan(100);
    const front = (m: typeof sharp) => m.positions.filter((_, i) =>
      i % 3 === 0 && m.positions[i + 2]! > 1.49);
    expect(Math.max(...front(sharp))).toBeGreaterThan(
      Math.max(...front(round)) + 0.2);
  });

  it("caps the shaped glyphs at 32, saying how many it had", () => {
    expect(spec(model("a".repeat(32))).glyphIds).toHaveLength(32);
    expect(() => compile(model("a".repeat(33)))).toThrow(
      /shapes to 33 glyphs; the limit is 32/);
    expect(() => validateShot(shotWith(model("a".repeat(65)))))
      .toThrow(ShotRefused);
  });
});

describe("a font and its text, refused in words", () => {
  it("refuses a licence we do not accept, or none", () => {
    const run = (o: object) => () => validateShot(shotWith(model("Dubai", o)));
    expect(run({ licence: "CC-BY-4.0" })).toThrow(/OFL-1\.1, Apache-2\.0/);
    expect(run({ licence: undefined })).toThrow(/licence stated as one of/);
    expect(run({ source: "" })).toThrow(/say where the font came from/);
  });

  it("refuses a missing file, a non-font, a letter the font lacks", () => {
    expect(() => compile(model("Dubai", { font: "none.ttf" })))
      .toThrow(/font file none\.ttf was not found/);
    const d = tmp();
    writeFileSync(path.join(d, "x.ttf"), Buffer.from("wOF2 not a font..."));
    expect(() => compileShot(validateShot(shotWith(model("Dubai",
      { font: "x.ttf" }))), { assetDir: d })).toThrow(/not a TTF or OTF/);
    expect(() => compile(model("\u0628\u062a", { font: LATIN })))
      .toThrow(/the font has no glyph for/);
  });

  it("refuses mixed scripts, Arabic set left to right, copies", () => {
    expect(() => compile(model("Dubai \u062f\u0628\u064a", {
      font: ARABIC }))).toThrow(/one script/);
    expect(() => compile(model("\u062f\u0628\u064a",
      { direction: "ltr" }))).toThrow(/right to left/);
    const two = shotWith(model("Dubai"));
    (two.objects[0] as { count?: number }).count = 2;
    (two.objects[0] as { scatter?: object }).scatter = { center: [0, 0, 0],
      size: [10, 1, 10] };
    expect(() => compileShot(validateShot(two), { assetDir: dir }))
      .toThrow(TypeRefused);
  });

  it("gives the same compile, bytes and all, for the same seed", () => {
    const a = compile(model("\u062f\u0628\u064a")), b = compile(
      model("\u062f\u0628\u064a"));
    expect(JSON.stringify(a)).toBe(JSON.stringify(b));
  });
});

describe("the engines agree on the bounds", () => {
  const word = model("Dubai", { size: 12 });
  const c = compile(word), b = c.types!.t!.bounds;

  it("compile's bounds are the mesh's: centred, base on the floor", () => {
    const p = c.meshes.t!.mesh.positions;
    for (let k = 0; k < 3; k++) {
      const v = p.filter((_, i) => i % 3 === k);
      expect(Math.min(...v)).toBeCloseTo(b.min[k]!, 5);
      expect(Math.max(...v)).toBeCloseTo(b.max[k]!, 5);
    }
    expect(b.min[1]).toBeCloseTo(0, 6);
    expect(b.min[0] + b.max[0]).toBeCloseTo(0, 6);
  });

  const py = findBpyPython();
  it.skipIf(!py)("Blender's object has compile's bounds", async () => {
    const out = tmp(), job = path.join(out, "job.json");
    writeFileSync(job, JSON.stringify({ ...c, textureDir: "." }));
    const script = path.join(out, "bounds.py");
    writeFileSync(script, [
      "import sys, json, bpy",
      "sys.path.insert(0, sys.argv[-1])",
      "import scene_build",
      "a = sys.argv[sys.argv.index('--') + 1:]",
      "job = json.load(open(a[0]))",
      "bpy.ops.wm.read_factory_settings(use_empty=True)",
      "b, _ = scene_build.add_objects(job, '.')",
      "ob = b['t'][0]",
      "pts = [ob.matrix_world @ __import__('mathutils').Vector(p)",
      "       for p in ob.bound_box]",
      "json.dump({'min': [min(p[i] for p in pts) for i in range(3)],",
      "  'max': [max(p[i] for p in pts) for i in range(3)]},",
      "  open(a[1], 'w'))"].join("\n"));
    const res = path.join(out, "bounds.json");
    await runBlenderScript(py!, script, [job, res,
      path.join(__dirname, "../engines/blender")]);
    const got = JSON.parse(readFileSync(res, "utf8"));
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
describe.skipIf(!three.ok)("extruded type rendered in Three.js", () => {
  const run = (s: ShotInput, from: number) => {
    const o = { outDir: tmp(), from, to: from, samples: 8,
      textureDir: dir };
    mkdirSync(o.outDir, { recursive: true });
    return threeRenderer.render(s, o);
  };

  it("draws the same frame twice, pixel for pixel", async () => {
    const s = shotWith(model("\u062f\u0628\u064a"));
    const a = await run(s, 4), x = await run(s, 4);
    expect(hashPixels(a.files[0]!)).toBe(hashPixels(x.files[0]!));
  });

  it("fills the box compile says it fills", async () => {
    const s = shotWith(model("Dubai", { size: 12 }));
    const box = compileShot(validateShot(s), { assetDir: dir }).types!.t!
      .bounds;
    const f = readFrame((await run(s, 1)).files[0]!);
    const px = brightBox(f, 0.04), cam = s.camera;
    const pts = [box.min[0], box.max[0]].flatMap((x) => [box.min[1],
      box.max[1]].flatMap((y) => [box.min[2], box.max[2]].map((z) =>
      [x, y, z] as const)));
    const q = pts.map((p) => project([p[0], p[1], p[2]], cam.position,
      cam.lookAt, cam.fov, f.width / f.height));
    const x0 = (Math.min(...q.map((v) => v[0])) + 1) / 2 * f.width;
    const x1 = (Math.max(...q.map((v) => v[0])) + 1) / 2 * f.width;
    const y0 = (1 - Math.max(...q.map((v) => v[1]))) / 2 * f.height;
    const y1 = (1 - Math.min(...q.map((v) => v[1]))) / 2 * f.height;
    expect(Math.abs(px.y0 - y0)).toBeLessThan(6);
    expect(Math.abs(px.y1 - y1)).toBeLessThan(6);
    expect(Math.abs(px.x0 - x0)).toBeLessThan(8);
    expect(Math.abs(px.x1 - x1)).toBeLessThan(8);
  });
});
