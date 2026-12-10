// The checker for the new profiles: the first set's checker for
// pictures and films, and the rules only these rows carry (the longer
// side, the sizes listed, the white edge, the width).
import { execFileSync } from "node:child_process";
import {
  checkMeasured, factFor, type CheckOptions, type CheckResult,
  type Staleness,
} from "./check";
import { measureFile, type Measured } from "./measure";
import { ALL_SOURCES, type ExtraProfile } from "./market-core";
import { f, outside, type Finding } from "./rules";
import type { DeliveryProfile } from "./types";

const DAY = 86_400_000;

/** The oldest day any figure of a row was read, from both sets. */
export function extraReadOn(p: ExtraProfile): string {
  const days = Object.values(p.facts).map((x) =>
    x.src ? ALL_SOURCES[x.src]?.readOn : x.on).filter(
    (d): d is string => d !== undefined);
  return days.sort()[0] ?? "1970-01-01";
}

export function extraStaleness(p: ExtraProfile, o: CheckOptions = {}):
Staleness | null {
  const now = o.now ?? new Date().toISOString().slice(0, 10);
  const max = o.maxAgeDays ?? (p.paid ? 90 : 180);
  const on = extraReadOn(p);
  const age = Math.floor((Date.parse(now) - Date.parse(on)) / DAY);
  if (age <= max) return null;
  return { readOn: on, ageDays: age, maxAgeDays: max,
    message: `the profile ${p.id} was read on ${on}, ${age} days ago; `
    + `read the platform's pages again (the limit is ${max} days)` };
}

/** A figure a platform published is a refusal; any other is advice. */
export const isHard = (p: ExtraProfile, x: Finding) =>
  x.path === "loudness" || (!x.path.endsWith(".deliver")
    && factFor(p as unknown as DeliveryProfile, x.path)?.status
      === "published");

/** Whether the edge strips of a picture are pure white. */
export function edgeIsWhite(file: string): boolean {
  const crops = ["iw:2:0:0", "iw:2:0:ih-2", "2:ih:0:0", "2:ih:iw-2:0"];
  return crops.every((c) => {
    const out = execFileSync("ffmpeg", ["-v", "error", "-i", file,
      "-vf", `crop=${c},scale=1:1:flags=area,format=rgb24`,
      "-frames:v", "1", "-f", "rawvideo", "-"]);
    return out.length >= 3 && out[0]! >= 254 && out[1]! >= 254
      && out[2]! >= 254;
  });
}

/** The rules only the new rows carry. */
export function extraRules(m: Measured, p: ExtraProfile, file?: string):
Finding[] {
  const out: Finding[] = [];
  const { width: w, height: h } = m;
  if (w === undefined || h === undefined) return out;
  out.push(...outside("longestSide", "longer side", "px",
    Math.max(w, h), p.longestSide));
  out.push(...outside("widthPx", "width", "px", w, p.widthPx));
  if (p.acceptedSizes && !p.acceptedSizes.some((s) =>
    s.w === w && s.h === h)) out.push(f("acceptedSizes", `size is `
    + `${w} x ${h}; the platform takes ${p.acceptedSizes.map((s) =>
      `${s.w} x ${s.h}`).join(", ")}`));
  if (p.whiteEdge && file && !edgeIsWhite(file)) out.push(f("whiteEdge",
    "the edge of the picture is not pure white (RGB 255, 255, 255)"));
  return out;
}

/** Holds measured facts against a new row (a picture or a film). */
export function checkExtraMeasured(m: Measured, p: ExtraProfile,
  o: CheckOptions = {}, file?: string): CheckResult {
  const base = checkMeasured(m, p as unknown as DeliveryProfile, o);
  const more = extraRules(m, p, file);
  const hard = more.filter((x) => isHard(p, x)).map((x) => x.message);
  const differences = [...base.differences, ...hard];
  const notMeasured = [...base.notMeasured];
  if (p.whiteEdge && !file) notMeasured.push("whiteEdge");
  return { ...base, differences, ok: differences.length === 0,
    advice: [...base.advice, ...more.filter((x) => !isHard(p, x))
      .map((x) => x.message)], notMeasured,
    stale: extraStaleness(p, o) };
}

/** Measures a file and holds it against a new row. */
export async function checkExtraFile(file: string, p: ExtraProfile,
  o: CheckOptions = {}): Promise<CheckResult> {
  return checkExtraMeasured(await measureFile(file), p, o, file);
}
