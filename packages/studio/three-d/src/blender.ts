// Blender, headless, driven only from Python (the bpy module).
import { spawn } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { compileShot } from "./compile";
import { framePath, type RenderOptions, type RenderResult,
  type ShotRenderer } from "./renderer";
import type { ShotInput } from "./schema";
import { simulateRapier } from "./sim-rapier";
import { validateShot } from "./validate";

const here = path.dirname(fileURLToPath(import.meta.url));
const script = path.join(here, "../engines/blender/render_shot.py");

export function findBpyPython(): string | undefined {
  const c = [process.env.MUBINFLOW_BPY_PYTHON,
    path.join(homedir(), ".cache/mubinflow-bpy/bin/python")];
  return c.find((p) => p && existsSync(p));
}

/** Runs one of the Blender scripts headless and waits for it. */
export function runBlenderScript(py: string, file: string,
  args: string[]): Promise<void> {
  return new Promise((resolve, reject) => {
    const p = spawn(py, ["-I", file, "--", ...args],
      { stdio: ["ignore", "pipe", "pipe"] });
    let err = "";
    p.stderr.on("data", (d) => (err += d));
    p.stdout.on("data", () => undefined);
    p.on("error", reject);
    p.on("close", (code) => code === 0 ? resolve()
      : reject(new Error(`blender exited ${code}: ${err.slice(-800)}`)));
  });
}

export const blenderRenderer: ShotRenderer = {
  name: "blender",
  async available() {
    return findBpyPython() ? { ok: true } : { ok: false, reason:
      "Blender (bpy) not found: run scripts/install-blender.sh or set "
      + "MUBINFLOW_BPY_PYTHON" };
  },
  async render(input: ShotInput, o: RenderOptions): Promise<RenderResult> {
    const py = findBpyPython();
    if (!py) throw new Error((await this.available()).reason);
    const shot = validateShot(input);
    mkdirSync(o.outDir, { recursive: true });
    const c = compileShot(shot, { assetDir: o.textureDir });
    const jobFile = path.join(o.outDir, "job.json");
    writeFileSync(jobFile, JSON.stringify({ ...c,
      textureDir: path.resolve(o.textureDir ?? ".") }));
    const args = [jobFile, o.outDir, "--frames",
      `${o.from ?? 1}:${o.to ?? c.frames}`, "--step", String(o.step ?? 1)];
    if (o.samples) args.push("--samples", String(o.samples));
    // A pour is simulated once, in Rapier, and Blender draws the result.
    const t0 = Date.now();
    const poured = c.instances.some((i) => i.spawn !== undefined);
    const given = o.tracks ?? (poured ? await simulateRapier(c) : undefined);
    const preSim = poured && !o.tracks ? (Date.now() - t0) / 1000 : 0;
    if (given) {
      const tf = path.join(o.outDir, "tracks-in.json");
      writeFileSync(tf, JSON.stringify(given));
      args.push("--tracks", tf);
    }
    await runBlenderScript(py, script, args);
    const timing = JSON.parse(readFileSync(
      path.join(o.outDir, "timing.json"), "utf8"));
    return { engine: "blender",
      files: timing.frames.map((f: [number, number]) =>
        framePath(o.outDir, f[0])),
      secondsTotal: (Date.now() - t0) / 1000,
      secondsPerFrame: timing.frames.map((f: [number, number]) => f[1]),
      tracks: JSON.parse(readFileSync(
        path.join(o.outDir, "trajectory.json"), "utf8")),
      simSeconds: preSim || timing.simSeconds };
  },
};
