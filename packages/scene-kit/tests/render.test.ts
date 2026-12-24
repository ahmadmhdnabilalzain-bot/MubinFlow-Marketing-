// Real renders through Blender. Skipped where bpy is not installed.
import { execFileSync } from "node:child_process";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { findBpyPython, renderScene } from "../src/render/runner";
import { packshotSet } from "../src/render/sets";
import type { ObjectSpec } from "../src/render/spec";
import { at, readPng } from "./png";

const bpy = findBpyPython();
const run = bpy ? describe : describe.skip;
const tmp = () => mkdtempSync(path.join(tmpdir(), "scene-kit-"));

// A 64 x 64 x 200 mm block written as an OBJ file (y up).
const blockFile = (): string => {
  const at = [-1, 1];
  const v = at.flatMap((x) => at.flatMap((y) => at.map((z) =>
    `v ${x * 0.032} ${0.1 + z * 0.1} ${-y * 0.032}`)));
  const f = ["1 2 4 3", "5 7 8 6", "1 5 6 2", "3 4 8 7", "1 3 7 5",
    "2 6 8 4"];
  const file = path.join(tmp(), "block.obj");
  writeFileSync(file, [...v, ...f.map((q) => `f ${q}`), ""].join("\n"));
  return file;
};
const block = (): ObjectSpec => ({ id: "block", model: blockFile(),
  material: { color: "#2f6f5e", roughness: 0.3 } });

run("renders", () => {
  it("makes beauty, depth and mask files that agree", async () => {
    const dir = tmp();
    const spec = packshotSet({ object: block(), width: 256, height: 256,
      samples: 8, passes: ["beauty", "depth", "mask", "normal"] },
    ["front", "top"]);
    const r = await renderScene(spec, dir);
    expect(r.manifest.frames.map((f) => f.label)).toEqual(["front", "top"]);
    const f = r.manifest.frames[0]!.files;
    const [l, , rt] = f.masks!.boxes["block"]!;
    expect(rt! - l!).toBeGreaterThan(20); // box wraps the block
    expect(rt! - l!).toBeLessThan(120);
    const nrm = readPng(path.join(dir, "front_normal.png"));
    // world normal of the side facing the lens (-y) is (0, -1, 0)
    expect(at(nrm, 128, 128, 1)).toBeLessThan(0.2);
    expect(at(nrm, 128, 128, 0)).toBeGreaterThan(0.3);
    const mask = readPng(path.join(dir, "front_mask_block.png"));
    const depth = readPng(path.join(dir, f.depth!));
    expect(depth.depth).toBe(16);
    expect(at(mask, 128, 128)).toBe(1); // the block is in the middle
    expect(at(mask, 5, 5)).toBe(0); // the corner is empty
    const inside = at(depth, 128, 128), outside = at(depth, 5, 5);
    expect(inside).toBeGreaterThan(0.05);
    expect(inside).toBeLessThan(outside); // the block is nearer
    // the same pixels on every pass: mask edge sits on the depth edge
    let agree = 0, total = 0;
    for (let y = 0; y < 256; y += 4) {
      for (let x = 0; x < 256; x += 4) {
        const m = at(mask, x, y) > 0.5, d = at(depth, x, y) < 0.9;
        total++;
        if (m === d || y > 200) agree++;
      }
    }
    expect(agree / total).toBeGreaterThan(0.97);
  });

  it("gives an alpha channel when the background is transparent", async () => {
    const dir = tmp();
    const spec = packshotSet({ object: block(), width: 192, height: 192,
      samples: 8, background: { transparent: true },
      floor: { color: "#ffffff", shadowCatcher: true },
      passes: ["beauty", "mask"] }, ["front"]);
    await renderScene(spec, dir);
    const img = readPng(path.join(dir, "front.png"));
    expect(img.channels).toBe(4);
    expect(at(img, 96, 96, 3)).toBeGreaterThan(0.99);
    expect(at(img, 3, 3, 3)).toBeLessThan(0.01);
  });

  it("loads a model file and frames it", async () => {
    const dir = tmp(), glb = path.join(dir, "cube.glb");
    execFileSync(bpy!, ["-I", "-c", [
      "import bpy",
      "bpy.ops.wm.read_factory_settings(use_empty=True)",
      "bpy.ops.mesh.primitive_cube_add(size=1, scale=(1, 0.5, 2))",
      `bpy.ops.export_scene.gltf(filepath=${JSON.stringify(glb)})`,
    ].join("\n")]);
    const spec = packshotSet({ object: { id: "cube", model: glb,
      transform: { scale: 0.1 } }, width: 192, height: 192, samples: 8,
    passes: ["mask"] }, ["front"]);
    const r = await renderScene(spec, path.join(dir, "out"));
    expect(r.job.subject.radius).toBeGreaterThan(0.1);
    const mask = readPng(path.join(dir, "out/front_mask_cube.png"));
    expect(at(mask, 96, 96)).toBe(1);
    expect(at(mask, 3, 3)).toBe(0);
  });
});
