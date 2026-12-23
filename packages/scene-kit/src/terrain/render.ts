// Run the flyover in headless Blender (bpy) and join frames to video.
import { rgbTo709 } from "../../../../tools/lib/rec709.mjs";
import { spawn } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import type { PlaceScene } from "./scene";

const here = path.dirname(fileURLToPath(import.meta.url));
const script = path.join(here, "terrain_render.py");

export function findBpyPython(): string | undefined {
  return [process.env["MUBINFLOW_BPY_PYTHON"],
    path.join(homedir(), ".cache/mubinflow-bpy/bin/python")]
    .find((p): p is string => !!p && existsSync(p));
}

export interface FlyoverOptions { outDir: string; from?: number; to?: number;
  step?: number; samples?: number; engine?: "cycles" | "eevee" }

function exec(cmd: string, args: string[]): Promise<void> {
  return new Promise((resolve, reject) => {
    const p = spawn(cmd, args, { stdio: ["ignore", "ignore", "pipe"] });
    let err = "";
    p.stderr.on("data", (d) => (err += d));
    p.on("error", reject);
    p.on("close", (c) => c === 0 ? resolve()
      : reject(new Error(`${cmd} exited ${c}: ${err.slice(-600)}`)));
  });
}

export async function renderFlyover(scene: PlaceScene, o: FlyoverOptions) {
  const py = findBpyPython();
  if (!py) throw new Error("Blender (bpy) not found: set "
    + "MUBINFLOW_BPY_PYTHON or pip install bpy into ~/.cache/mubinflow-bpy");
  mkdirSync(o.outDir, { recursive: true });
  const job = path.join(o.outDir, "scene.json");
  writeFileSync(job, JSON.stringify(scene));
  const last = scene.flight.frames;
  await exec(py, ["-I", script, job, o.outDir, "--frames",
    `${o.from ?? 1}:${o.to ?? last}`, "--step", String(o.step ?? 1),
    "--samples", String(o.samples ?? 32), "--engine", o.engine ?? "cycles"]);
  const t = JSON.parse(readFileSync(path.join(o.outDir, "timing.json"),
    "utf8")) as { frames: [number, number][] };
  return t.frames.map(([f]) => path.join(o.outDir,
    `frame_${String(f).padStart(4, "0")}.png`));
}

export async function encodeVideo(dir: string, fps: number, out: string) {
  await exec("ffmpeg", ["-y", "-framerate", String(fps), "-i",
    path.join(dir, "frame_%04d.png"), "-vf", rgbTo709(), "-c:v", "libx264",
      "-pix_fmt",
    "yuv420p", "-crf", "20", out]);
}
