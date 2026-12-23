// Runs Blender (bpy) for a scene spec. Same pattern as the studio's
// three-d package: a Python from a virtual environment, one script.
import { spawn } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { compileScene, type ModelBounds, type RenderJob } from "./job";
import type { Bounds } from "./mesh";
import type { SceneSpec } from "./spec";

const here = path.dirname(fileURLToPath(import.meta.url));
const script = path.join(here, "blender/render_scene.py");

export function findBpyPython(): string | undefined {
  const c = [process.env.MUBINFLOW_BPY_PYTHON,
    path.join(homedir(), ".cache/mubinflow-bpy/bin/python")];
  return c.find((p) => p && existsSync(p));
}

export function requireBpy(): string {
  const py = findBpyPython();
  if (!py) throw new Error("Blender (bpy) not found: install it with "
    + "packages/studio/three-d/scripts/install-blender.sh or set "
    + "MUBINFLOW_BPY_PYTHON");
  return py;
}

function run(args: string[]): Promise<void> {
  return new Promise((resolve, reject) => {
    const p = spawn(requireBpy(), ["-I", script, "--", ...args],
      { stdio: ["ignore", "pipe", "pipe"] });
    let err = "";
    p.stderr.on("data", (d) => (err += d));
    p.stdout.on("data", () => undefined);
    p.on("error", reject);
    p.on("close", (code) => code === 0 ? resolve()
      : reject(new Error(`blender exited ${code}: ${err.slice(-800)}`)));
  });
}

/** Finds the size of each model file, so views can be framed. */
export async function inspectModels(models: string[], dir: string):
  Promise<ModelBounds> {
  if (!models.length) return {};
  mkdirSync(dir, { recursive: true });
  const jobFile = path.join(dir, "inspect.json");
  const outFile = path.join(dir, "bounds.json");
  writeFileSync(jobFile, JSON.stringify({ models }));
  await run(["inspect", jobFile, outFile]);
  return JSON.parse(readFileSync(outFile, "utf8")) as
    Record<string, Bounds>;
}

export interface FrameFiles {
  beauty?: string;
  depth?: string;
  normal?: string;
  masks?: {
    ids: string;
    /** One file per object, 1 inside the object and 0 outside. */
    objects: Record<string, string>;
    /** [left, top, right, bottom] in pixels, null if out of frame. */
    boxes: Record<string, [number, number, number, number] | null>;
  };
}

export interface Manifest {
  name: string;
  frames: { label: string; files: FrameFiles }[];
  depth: { near: number; far: number; encoding: string };
  seconds: number;
}

export interface RenderOutput { job: RenderJob; manifest: Manifest;
  dir: string }

/** The whole path: spec in, files and manifest out. */
export async function renderScene(spec: SceneSpec, outDir: string):
  Promise<RenderOutput> {
  mkdirSync(outDir, { recursive: true });
  const models = spec.objects.flatMap((o) => o.model ? [o.model] : []);
  const mb = await inspectModels(models, outDir);
  const job = compileScene(spec, mb);
  const jobFile = path.join(outDir, "job.json");
  writeFileSync(jobFile, JSON.stringify(job));
  await run(["render", jobFile, outDir]);
  const manifest = JSON.parse(readFileSync(
    path.join(outDir, "manifest.json"), "utf8")) as Manifest;
  return { job, manifest, dir: outDir };
}
