// Runs apply_textures.py in headless Blender (the bpy module) the same
// way the studio's three-d package runs its shot renderer.
import { spawn } from "node:child_process";
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const script = path.join(here, "apply_textures.py");

export function findBpyPython(): string | undefined {
  const c = [process.env.MUBINFLOW_BPY_PYTHON,
    path.join(homedir(), ".cache/mubinflow-bpy/bin/python")];
  return c.find((p) => p && existsSync(p));
}

export type ProjectJob = {
  /** An .obj, .glb or .ply path, or "primitive:sphere|cube|plane|torus". */
  model: string;
  /** "uv" keeps the model's UVs; "box" projects along the three axes;
   * "camera" projects the picture through the camera onto the model. */
  mapping?: "uv" | "box" | "camera";
  /** Paths of the PNG maps. */
  maps: { albedo?: string; normal?: string; roughness?: string };
  tile?: [number, number];
  applyTo?: "all" | string[];
  /** In Blender's axes (Z up). An .obj from our generators is Y up,
   * and Blender turns it: (x, y, z) becomes (x, -z, y). */
  camera?: { loc: [number, number, number];
    look?: [number, number, number]; lens?: number };
  /** "depth" draws a depth picture to hand an image model. */
  mode?: "render" | "depth";
  size?: [number, number];
  samples?: number;
  out: string;
};

export function applyTextures(job: ProjectJob): Promise<void> {
  const py = findBpyPython();
  if (!py) return Promise.reject(new Error(
    "Blender (bpy) not found: set MUBINFLOW_BPY_PYTHON"));
  mkdirSync(path.dirname(path.resolve(job.out)), { recursive: true });
  const file = `${job.out}.job.json`;
  const { applyTo, ...rest } = job;
  writeFileSync(file, JSON.stringify({ ...rest,
    ...(applyTo ? { apply_to: applyTo } : {}) }));
  return new Promise((resolve, reject) => {
    const p = spawn(py, ["-I", script, "--", file],
      { stdio: ["ignore", "pipe", "pipe"] });
    let err = "";
    p.stderr.on("data", (d) => (err += d));
    p.stdout.on("data", () => undefined);
    p.on("error", reject);
    p.on("close", (code) => code === 0 ? resolve()
      : reject(new Error(`blender exited ${code}: ${err.slice(-800)}`)));
  });
}
