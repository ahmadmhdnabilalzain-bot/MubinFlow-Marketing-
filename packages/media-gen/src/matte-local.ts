// Cut-out on this machine's CPU, by our own Python script
// (`scripts/matte/matte.py`, BiRefNet ONNX on onnxruntime: licences
// in that script's header). It is run the way the studio runs Blender
// (`packages/studio/three-d/src/blender.ts`): an outside program, a
// job on its command line, one JSON line back. For stills; a film
// goes here only while the policy says the CPU can do it in time.
import { spawn } from "node:child_process";
import { existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import type { MatteDone, MatteFail, MatteJob, Runner } from "./matte-types";

export const MODEL_ENV = "MARKETING_MATTE_MODEL";
export const PYTHON_ENV = "MARKETING_MATTE_PYTHON";
const SCRIPT = fileURLToPath(
  new URL("../scripts/matte/matte.py", import.meta.url));
const NEEDS = "import onnxruntime, numpy, PIL";

/** Runs a program for real; `-I` is added by the caller. */
export const spawnRunner: Runner = (cmd, args) => new Promise((ok) => {
  const p = spawn(cmd, args, { stdio: ["ignore", "pipe", "pipe"] });
  let stdout = "", stderr = "";
  p.stdout.on("data", (d) => { stdout += d; });
  p.stderr.on("data", (d) => { stderr += d; });
  p.on("error", (e) => ok({ code: 127, stdout, stderr: String(e) }));
  p.on("close", (code) => ok({ code: code ?? 1, stdout, stderr }));
});

export type LocalEnv = {
  python?: string; model?: string; run?: Runner;
  exists?: (p: string) => boolean; threads?: number;
};

/** Whether the CPU path can run, or why not, in words. */
export async function matteAvailable(e: LocalEnv = {}):
Promise<{ ok: true; python: string; model: string } | MatteFail> {
  const python = e.python ?? process.env[PYTHON_ENV] ?? "python3";
  const model = e.model ?? process.env[MODEL_ENV];
  const run = e.run ?? spawnRunner;
  const exists = e.exists ?? existsSync;
  if (!model || !exists(model)) return { ok: false, code: "unavailable",
    message: `the cut-out model file is not at ${MODEL_ENV}; fetch the `
      + "pinned BiRefNet ONNX named in scripts/matte/matte_core.py" };
  if (!exists(SCRIPT)) return { ok: false, code: "unavailable",
    message: "scripts/matte/matte.py is missing" };
  const r = await run(python, ["-I", "-c", NEEDS]);
  return r.code === 0 ? { ok: true, python, model }
    : { ok: false, code: "unavailable", message: "python needs "
      + "onnxruntime, numpy and pillow for the cut-out" };
}

/** The last JSON line the script printed, or undefined. */
export function lastJson(out: string): Record<string, any> | undefined {
  const line = out.trim().split("\n").pop() ?? "";
  try { return JSON.parse(line); } catch { return undefined; }
}

function args(j: MatteJob, model: string, threads?: number): string[] {
  const a = ["-I", SCRIPT, j.mode, j.src, j.outDir, "--model", model];
  if (threads) a.push("--threads", String(threads));
  if (j.mode === "film") {
    if (j.fps) a.push("--fps", String(j.fps));
    if (j.longSide) a.push("--long-side", String(j.longSide));
    if (j.encode) a.push("--encode");
  }
  return a;
}

/** Cuts the subject out on the CPU. */
export async function matteLocal(j: MatteJob, e: LocalEnv = {}):
Promise<MatteDone | MatteFail> {
  const av = await matteAvailable(e);
  if (!av.ok) return av;
  const r = await (e.run ?? spawnRunner)(av.python,
    args(j, av.model, e.threads));
  const out = lastJson(r.stdout);
  if (r.code !== 0 || !out || out.ok !== true) return { ok: false,
    code: "failed", message: `the cut-out failed: ${String(
      out?.error ?? "no answer from the script").slice(0, 300)}` };
  const still = j.mode === "still";
  return { ok: true, where: "cpu", modelSha256: String(out.model_sha256),
    cut: still ? path.join(j.outDir, "cut.png") : String(out.dir),
    ...(still ? { alpha: path.join(j.outDir, "alpha.png") } : {}),
    ...(out.video ? { video: String(out.video) } : {}),
    frames: still ? 1 : Number(out.frames),
    seconds: still ? Number(out.seconds)
      : (out.seconds_per_frame as number[]).reduce((a, b) => a + b, 0),
    cost: 0 };
}
