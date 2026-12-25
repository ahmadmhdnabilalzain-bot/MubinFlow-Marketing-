// Tower reveal: sky, sun, a tower rising floor by floor (or the
// developer's model shown whole), a climbing camera, an Arabic title
// laid on at the end. The title is a picture shaped outside Blender
// (title.py); Blender's own text would draw Arabic back to front.
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { checkSize, DRAWN, TPL_DIR, runTemplate, type Common, type Refused,
  type TplRun } from "./blender-tpl-common";

const ARABIC = /[؀-ۿ]/;

export type TowerIn = Common & { seconds: number; floors?: number;
  floorHeightM?: number; twistDeg?: number; sunElevationDeg?: number;
  sunAzimuthDeg?: number; model?: string; titlePng?: string;
  lens?: number; engine?: "CYCLES" | "EEVEE" };

export function towerJob(p: TowerIn): { ok: true; job: object } | Refused {
  const bad = checkSize(p);
  const el = p.sunElevationDeg ?? 12;
  if (p.seconds < 5 || p.seconds > 30) bad.push({ where: "seconds",
    message: "a reveal runs 5 to 30 seconds" });
  if (el < -4 || el > 80) bad.push({ where: "sunElevationDeg",
    message: "sun between -4 and 80 degrees" });
  if (!p.titlePng) bad.push({ where: "titlePng", message: "an Arabic "
    + "title picture is part of the reveal (see makeTitle)" });
  if (!p.model) bad.push({ where: "model", message: "the stand-in "
    + "tower is " + DRAWN });
  if (bad.length) return { ok: false, refusals: bad };
  return { ok: true, job: { width: p.width, height: p.height,
    fps: p.fps, frames: Math.round(p.seconds * p.fps), out: p.out,
    report: p.report, stills: p.stills, samples: p.samples ?? 64,
    floors: p.floors ?? 60, floor_h_m: p.floorHeightM ?? 4,
    twist_deg: p.twistDeg ?? 70, sun_elevation: el,
    sun_azimuth: p.sunAzimuthDeg ?? 40, model: p.model,
    title_png: p.titlePng, lens: p.lens ?? 35,
    engine: p.engine ?? "CYCLES" } };
}

/** The title as a transparent picture, shaped by HarfBuzz through
 * Pillow. Refuses text with no Arabic letter in it. */
export function makeTitle(text: string, font: string, out: string,
  python: string, px = 160): { ok: true; file: string } | Refused {
  if (!ARABIC.test(text)) return { ok: false, refusals: [{ where:
    "title", message: "the title has no Arabic letter" }] };
  if (!fs.existsSync(font)) return { ok: false, refusals: [{ where:
    "font", message: `font not found: ${font}` }] };
  fs.mkdirSync(path.dirname(out), { recursive: true });
  execFileSync(python, [path.join(TPL_DIR, "tpl_title.py"), text, font,
    out, String(px)], { stdio: "pipe" });
  return { ok: true, file: out };
}

export async function renderTower(p: TowerIn, work: string,
  python?: string): Promise<TplRun | Refused> {
  const j = towerJob(p);
  if (!j.ok) return j;
  return runTemplate("tpl_tower.py", j.job, work, python);
}
