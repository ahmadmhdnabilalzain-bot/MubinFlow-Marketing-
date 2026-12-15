// A shot as a 3D model: one GLB through the engine's model path. No
// film is made. An engine without a model path is refused in words.
import fs from "node:fs";
import path from "node:path";
import {
  blenderRenderer, exportModel, ModelRefused, type ModelFacts,
  type ShotInput,
  type ShotRenderer,
} from "@payroll/marketing-studio-three-d";
import type { MarketingModelFacts } from "@payroll/contract";
import type { RouteMade, RouteRefused } from "./types";

/** The local Blender with its model path: `exportModel` as it is. */
export const blenderWithModel = (textureDir?: string): ShotRenderer => ({
  ...blenderRenderer,
  model: (shot, outDir) => exportModel(shot, { outDir,
    ...(textureDir ? { textureDir } : {}) }),
});

const triple = (v: number[]): [number, number, number] =>
  [v[0] ?? 0, v[1] ?? 0, v[2] ?? 0];

/** The exporter's facts, in the contract's shape. */
const factsOf = (f: ModelFacts): MarketingModelFacts => ({
  triangles: f.triangles, materials: f.materials, bytes: f.bytes,
  draco: f.draco, bounds: { min: triple(f.bounds.min),
    max: triple(f.bounds.max) } });

/** Makes the GLB in the working folder, or says why it cannot. */
export async function routeModel(r: ShotRenderer, shot: ShotInput,
  work: string): Promise<RouteMade | RouteRefused> {
  if (!r.model) {
    return { ok: false, message: `the ${r.name} engine has no model `
      + "path: a model needs Blender" };
  }
  const dir = path.join(work, "shot-model");
  fs.mkdirSync(dir, { recursive: true });
  try {
    const m = await r.model(shot, dir);
    return { ok: true, blocked: [], frames: [],
      model: { file: m.file, facts: factsOf(m.facts) } };
  } catch (e) {
    if (e instanceof ModelRefused) return { ok: false, message: e.message };
    throw e;
  }
}
