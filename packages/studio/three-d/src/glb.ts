// A shot as a 3D model for the web: one GLB of its objects and
// materials, made by `engines/blender/export_glb.py`. No camera and no
// render. The facts come from the exported file, and a model over the
// limits is refused in words, so nothing too heavy reaches a page.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { findBpyPython, runBlenderScript } from "./blender";
import { compileShot } from "./compile";
import type { ShotInput } from "./schema";
import { validateShot } from "./validate";

const here = path.dirname(fileURLToPath(import.meta.url));
const script = path.join(here, "../engines/blender/export_glb.py");

/** What a page can load: at most 20 MB and 500,000 triangles. */
export const MODEL_LIMITS = { maxBytes: 20 * 1024 * 1024,
  maxTriangles: 500_000, maxTexturePx: 2048 } as const;

export type ModelFacts = { triangles: number; materials: number;
  bytes: number; draco: boolean;
  bounds: { min: number[]; max: number[] } };

export type ModelResult = { file: string; factsFile: string;
  facts: ModelFacts };

export type ModelOptions = { outDir: string; textureDir?: string };

/** A model that cannot be made or is over a limit, in words. */
export class ModelRefused extends Error {}

/** The words of a refusal for facts over the limits, or null. */
export function modelOverLimit(f: ModelFacts): string | null {
  if (f.triangles > MODEL_LIMITS.maxTriangles) {
    return `the model has ${f.triangles} triangles; the limit is `
      + `${MODEL_LIMITS.maxTriangles}`;
  }
  return f.bytes > MODEL_LIMITS.maxBytes
    ? `the model is ${f.bytes} bytes; the limit is `
      + `${MODEL_LIMITS.maxBytes} (20 MB)` : null;
}

/** Makes `model.glb` and `model.json` in `outDir` from a shot. */
export async function exportModel(input: ShotInput, o: ModelOptions):
  Promise<ModelResult> {
  const py = findBpyPython();
  if (!py) {
    throw new ModelRefused("Blender (bpy) not found: run "
      + "scripts/install-blender.sh or set MUBINFLOW_BPY_PYTHON");
  }
  const c = compileShot(validateShot(input));
  mkdirSync(o.outDir, { recursive: true });
  const jobFile = path.join(o.outDir, "model-job.json");
  writeFileSync(jobFile, JSON.stringify({ ...c,
    textureDir: path.resolve(o.textureDir ?? ".") }));
  await runBlenderScript(py, script, [jobFile, o.outDir]);
  const file = path.join(o.outDir, "model.glb");
  const factsFile = path.join(o.outDir, "model.json");
  if (!existsSync(file) || !existsSync(factsFile)) {
    throw new ModelRefused("the exporter made no model file");
  }
  const facts = JSON.parse(readFileSync(factsFile, "utf8")) as ModelFacts;
  const over = modelOverLimit(facts);
  if (over) throw new ModelRefused(over);
  return { file, factsFile, facts };
}
