// Macro jewellery: a band with an exact number of stones. The count
// is a promise: stones that do not fit the arc without touching are
// refused before a render, and the render itself counts the stones
// the lens can see by ray and refuses a frame that shows another
// number.
import { checkSize, DRAWN, runTemplate, type Common, type Refused,
  type TplRun } from "./blender-tpl-common";
import { turntableJob } from "./blender-tpl-turntable";

export const BAND_R_M = 0.0095;

export type GemsIn = Common & { stones: number; seconds: number;
  stoneRadiusM?: number; arcDeg?: number; lens?: number;
  distM?: number; elevDeg?: number; fstop?: number; abbe?: number;
  keyW?: number; /** The client's own ring or stone model file (GLB,
   * OBJ or FBX), shown as it is. */ model?: string };

/** Room between neighbours, in stone radii, along the arc. */
export function gapInRadii(stones: number, arcDeg: number,
  stoneR: number): number {
  if (stones < 2) return Infinity;
  const pitch = (arcDeg * Math.PI / 180) * BAND_R_M / (stones - 1);
  return pitch / stoneR;
}

/** Camera distance that puts the stone row across `fill` of the
 * width (35 mm sensor, fitted to the width). */
export function framingDistance(lens: number, stones: number,
  arcDeg: number, stoneR: number, fill = 0.85): number {
  const rr = BAND_R_M + 0.0011 + 0.62 * stoneR;
  const half = (arcDeg * Math.PI / 360) * (stones > 1 ? 1 : 0);
  const span = 2 * rr * Math.sin(Math.min(half, Math.PI / 2))
    + 2 * stoneR;
  return Math.round((lens * span / (36 * fill)) * 1e4) / 1e4;
}

/** A supplied jewel is turned in macro; its stones are its own, so no
 * count is built or checked. */
function suppliedJob(p: GemsIn & { model: string }) {
  return turntableJob({ ...p, lens: p.lens ?? 135,
    keyW: p.keyW ?? 5 });
}

export function gemsJob(p: GemsIn): { ok: true; job: object } | Refused {
  if (p.model) return suppliedJob({ ...p, model: p.model });
  const bad = checkSize(p);
  const r = p.stoneRadiusM ?? 0.0011;
  const arc = p.arcDeg ?? 150;
  if (!Number.isInteger(p.stones) || p.stones < 1 || p.stones > 25) {
    bad.push({ where: "stones", message: "stones must be a whole "
      + "1 to 25 (the count in the brief)" });
  }
  if (r < 0.0004 || r > 0.004) bad.push({ where: "stoneRadiusM",
    message: "a stone radius of 0.4 to 4 mm" });
  if (arc < 20 || arc > 300) bad.push({ where: "arcDeg", message:
    "the stones span 20 to 300 degrees of the band" });
  if (bad.length === 0 && gapInRadii(p.stones, arc, r) < 2.15) {
    bad.push({ where: "stones", message: `${p.stones} stones of `
      + `${r * 1000} mm do not fit ${arc} degrees without touching: `
      + "widen the arc or make them smaller" });
  }
  // the band and its stones are built from shapes: no job is made
  bad.push({ where: "template", message: DRAWN });
  if (bad.length) return { ok: false, refusals: bad };
  return { ok: true, job: { width: p.width, height: p.height,
    fps: p.fps, frames: Math.round(p.seconds * p.fps), out: p.out,
    report: p.report, stills: p.stills, samples: p.samples ?? 128,
    stones: p.stones, stone_r_m: r, arc_deg: arc, lens: p.lens ?? 135,
    dist_m: p.distM ?? framingDistance(p.lens ?? 135, p.stones, arc, r),
    elev_deg: p.elevDeg ?? 48, fstop: p.fstop ?? 22, abbe: p.abbe ?? 55,
    key_w: p.keyW ?? 5 } };
}

export async function renderGems(p: GemsIn, work: string,
  python?: string): Promise<TplRun | Refused> {
  const j = gemsJob(p);
  if (!j.ok) return j;
  return runTemplate(p.model ? "tpl_turntable.py" : "tpl_gems.py", j.job,
    work, python);
}
