// Product turntable: a client model (GLB, OBJ, FBX). One whole turn, a
// seamless loop. A model lathed from a picture is refused: it is an
// object drawn in code.
import { checkSize, DRAWN, refuse, runTemplate, type Common, type Refused,
  type TplRun } from "./blender-tpl-common";

export type TurntableIn = Common & { seconds: number;
  /** A client model file. */ model?: string;
  /** A side picture on a plain or transparent ground. */ picture?: string;
  /** Real height of the product in metres (picture route). */
  heightM?: number; lens?: number; keyW?: number;
  engine?: "CYCLES" | "EEVEE" };

export type TurntableJob = { frames: number; degreesPerFrame: number;
  [k: string]: unknown };

/** Degrees the pivot turns at each frame: whole turn over `frames`. */
export const stepDegrees = (frames: number) => 360 / frames;

export function turntableJob(p: TurntableIn):
  { ok: true; job: TurntableJob } | Refused {
  const bad = checkSize(p);
  if (!!p.model === !!p.picture) bad.push({ where: "source", message:
    "give exactly one of a client model or a side picture" });
  if (p.picture) bad.push({ where: "picture", message: "a model lathed "
    + "from a picture is " + DRAWN });
  if (p.picture && !(p.heightM && p.heightM > 0)) bad.push({
    where: "heightM", message: "the picture route needs the real "
    + "height in metres" });
  if (p.seconds < 6 || p.seconds > 14) bad.push({ where: "seconds",
    message: "a hero turn takes 6 to 14 seconds; faster looks cheap" });
  if (bad.length) return { ok: false, refusals: bad };
  const frames = Math.round(p.seconds * p.fps);
  return { ok: true, job: { width: p.width, height: p.height,
    fps: p.fps, frames, degreesPerFrame: stepDegrees(frames),
    out: p.out, report: p.report, stills: p.stills,
    samples: p.samples ?? 48, model: p.model, picture: p.picture,
    height_m: p.heightM, lens: p.lens ?? 85, key_w: p.keyW ?? 14,
    engine: p.engine ?? "CYCLES" } };
}

export async function renderTurntable(p: TurntableIn, work: string,
  python?: string): Promise<TplRun | Refused> {
  const j = turntableJob(p);
  if (!j.ok) return j;
  return runTemplate("tpl_turntable.py", j.job, work, python);
}

export { refuse };
