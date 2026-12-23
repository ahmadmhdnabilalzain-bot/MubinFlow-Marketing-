// Shared by the 3D templates (blender-tpl-*.ts). A template turns a
// brief into plain job data that is checked before Blender is
// started; a render is then one run of a script in engines/blender.
import { spawn } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { findBlenderPython } from "./blender";

const here = path.dirname(fileURLToPath(import.meta.url));
export const TPL_DIR = path.join(here, "../engines/blender");

export type Refusal = { where: string; message: string };
export type Refused = { ok: false; refusals: Refusal[] };
export type Size = { width: number; height: number; fps: number;
  /** 4K only when the client asks for it. */ allow4k?: boolean };
export type Common = Size & { out: string; report: string;
  /** Frame numbers to write as stills; none renders the film. */
  stills?: number[]; samples?: number };

export const refuse = (where: string, message: string): Refused =>
  ({ ok: false, refusals: [{ where, message }] });

/** Why a template that builds a thing from shapes is refused. */
export const DRAWN = "refused: objects are never drawn in code; ask the "
  + "picture seat for a generated film, or give a supplied 3D model";

/** Delivery size: even sides, whole fps, long edge at most 1920
 * unless 4K was asked for. */
export function checkSize(s: Size): Refusal[] {
  const r: Refusal[] = [];
  const long = Math.max(s.width, s.height);
  if (!Number.isInteger(s.width) || !Number.isInteger(s.height)
      || s.width % 2 || s.height % 2 || s.width < 2 || s.height < 2) {
    r.push({ where: "size", message: "width and height must be even "
      + "whole numbers" });
  }
  if (long > 1920 && !s.allow4k) r.push({ where: "size", message:
    "delivery size is 1920 on the long edge; 4K only when the client "
    + "asks (allow4k)" });
  if (long > 3840) r.push({ where: "size", message: "above 4K" });
  if (!Number.isInteger(s.fps) || s.fps < 12 || s.fps > 60) {
    r.push({ where: "fps", message: "fps must be a whole 12 to 60" });
  }
  return r;
}

export type TplRun = { ok: true; report: Record<string, unknown> };

/** Run one template script on a job. Needs Blender's Python. */
export function runTemplate(script: string, job: object, work: string,
  python?: string): Promise<TplRun | Refused> {
  const py = python ?? findBlenderPython();
  if (!py) return Promise.resolve(refuse("blender", "Blender (bpy) "
    + "not found: set MARKETING_BPY_PYTHON or run install-blender.sh"));
  fs.mkdirSync(work, { recursive: true });
  const file = path.join(work, "job.json");
  fs.writeFileSync(file, JSON.stringify(job));
  return new Promise((resolve) => {
    const p = spawn(py, [path.join(TPL_DIR, script), "--", file],
      { stdio: ["ignore", "pipe", "pipe"] });
    let log = "";
    p.stderr.on("data", (d) => (log += d));
    p.stdout.on("data", (d) => (log += d));
    p.on("error", (e) => resolve(refuse(script, e.message)));
    p.on("close", (code) => {
      const rep = (job as { report: string }).report;
      const have = fs.existsSync(rep);
      if (code === 0 && have) return resolve({ ok: true, report:
        JSON.parse(fs.readFileSync(rep, "utf8")) });
      if (/libEGL|Unable to initialize/i.test(log)) return resolve(
        refuse(script, "EEVEE needs a GPU here; use engine CYCLES"));
      resolve(refuse(script, log.slice(-600) || `exit ${code}`));
    });
  });
}
