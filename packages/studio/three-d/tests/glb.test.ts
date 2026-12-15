// The model export: limits are words, the facts come from the file.
// The real export runs only where Blender (bpy) is found, and is
// skipped with the reason where it is not.
import { mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { coffeeShot, exportModel, findBpyPython, modelOverLimit,
  MODEL_LIMITS, type ModelFacts } from "../src";

const facts = (o: Partial<ModelFacts> = {}): ModelFacts => ({
  triangles: 1000, materials: 1, bytes: 5000, draco: false,
  bounds: { min: [0, 0, 0], max: [1, 1, 1] }, ...o });

describe("modelOverLimit", () => {
  it("passes a model inside the limits, at the limits", () => {
    expect(modelOverLimit(facts())).toBeNull();
    expect(modelOverLimit(facts({ triangles: 500_000,
      bytes: 20 * 1024 * 1024 }))).toBeNull();
  });
  it("refuses over 500,000 triangles, in words", () => {
    expect(modelOverLimit(facts({ triangles: 500_001 })))
      .toBe("the model has 500001 triangles; the limit is 500000");
  });
  it("refuses over 20 MB, in words", () => {
    expect(modelOverLimit(facts({ bytes: MODEL_LIMITS.maxBytes + 1 })))
      .toMatch(/is 20971521 bytes; the limit is 20971520 \(20 MB\)/);
  });
});

const bpy = findBpyPython();
const real = bpy ? describe : describe.skip;
if (!bpy) console.warn("glb real export skipped: Blender (bpy) not found");

real("a real export of a simple shot", () => {
  const SMALL = { width: 270, height: 480, seconds: 1 };
  it("writes a GLB and its facts, in metres, with no render", async () => {
    const outDir = mkdtempSync(path.join(tmpdir(), "glb-"));
    const r = await exportModel(coffeeShot(SMALL, 3),
      { outDir, textureDir: path.join(__dirname, "../assets") });
    const head = readFileSync(r.file).subarray(0, 4).toString("latin1");
    expect(head).toBe("glTF");
    expect(r.facts.triangles).toBeGreaterThan(0);
    expect(r.facts.materials).toBeGreaterThan(0);
    expect(r.facts.bytes).toBe(readFileSync(r.file).length);
    const size = r.facts.bounds.max.map((v, i) => v - r.facts.bounds.min[i]!);
    expect(Math.max(...size)).toBeLessThan(1);
    expect(JSON.parse(readFileSync(r.factsFile, "utf8")).bytes)
      .toBe(r.facts.bytes);
  }, 120_000);
});
