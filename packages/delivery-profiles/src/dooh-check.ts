// The DOOH spec checker: a finished file and a profile in, each
// difference out. A figure a public page gives is a difference; a
// figure no page gives is listed under `confirm`, never judged. A
// pass means "within the rules we hold", not an operator's
// acceptance: the operator's own sheet decides.
import type { RateClass } from "../../../tools/lib/frame-rate.mjs";
import { NO_CLASS } from "./check";
import { measureRate } from "../../../tools/lib/frame-measure.mjs";
import { measureFile, type Measured } from "./measure";
import { DOOH_SOURCES } from "./dooh-sources";
import type { DoohProfile } from "./dooh-types";

export type DoohCheck = {
  profile: string;
  ok: boolean;
  /** Where a published figure is broken. */
  differences: string[];
  /** Where a softer rule (silent by default) is not met. */
  advice: string[];
  /** Figures no public page gives: ask the operator. */
  confirm: string[];
  /** What the profile asks and this file could not show. */
  notMeasured: string[];
  /** The oldest day a source of the profile was read. */
  readOn: string;
  measured: Measured;
};

const LENGTH_SLACK = 0.3;
const n = (x: number) => String(Math.round(x * 100) / 100);

function size(m: Measured, p: DoohProfile): string[] {
  const out: string[] = [];
  const { width: w, height: h } = m;
  if (w === undefined || h === undefined) return out;
  if (p.pixels && p.exactPixels && (w !== p.pixels.w
    || h !== p.pixels.h)) out.push(`size is ${w} x ${h}; the screen `
    + `takes exactly ${p.pixels.w} x ${p.pixels.h}`);
  if (p.evenPixels && (w % 2 || h % 2)) out.push(
    `size ${w} x ${h} has an odd pixel count; both must be even`);
  return out;
}

function timing(m: Measured, p: DoohProfile): string[] {
  const out: string[] = [];
  if (p.frameRate !== undefined && m.frameRate !== undefined) {
    const tol = p.frameRateTolerance ?? 0;
    const lo = p.frameRate - tol, hi = p.frameRate + tol;
    if (m.frameRate < lo - 1e-3 || m.frameRate > hi + 1e-3) out.push(
      `frame rate is ${n(m.frameRate)} fps; the profile takes `
      + `${n(lo)} to ${n(hi)}`);
  }
  if (p.lengthSeconds && m.durationS !== undefined
    && !p.lengthSeconds.some((s) => Math.abs(s - m.durationS!)
      <= LENGTH_SLACK)) out.push(`length is ${n(m.durationS)} s; `
    + `the profile takes ${p.lengthSeconds.join(", ")} s`);
  return out;
}

function limits(m: Measured, p: DoohProfile): string[] {
  const out: string[] = [];
  if (p.formats.length && !p.formats.includes(m.format)) out.push(
    `file type is ${m.format || "unknown"}; the profile takes `
    + p.formats.join(", "));
  if (p.videoCodec && m.videoCodec
    && !p.videoCodec.includes(m.videoCodec)) out.push(`video codec is `
    + `${m.videoCodec}; the profile takes ${p.videoCodec.join(", ")}`);
  const max = p.bitRateKbps?.max;
  if (max !== undefined && m.bitRateKbps !== undefined
    && m.bitRateKbps >= max) out.push(`video bit rate is `
    + `${m.bitRateKbps} kbps; it must stay under ${max}`);
  const cap = p.fileBytes?.max;
  if (cap !== undefined && m.bytes > cap) out.push(`file is `
    + `${m.bytes} bytes; the profile allows at most ${cap}`);
  return out;
}

function confirmList(p: DoohProfile): string[] {
  return Object.entries(p.facts).filter(([, f]) => f.status === "confirm")
    .map(([k, f]) => `${k}: ${f.note ?? "confirm with the operator"}`);
}

function readDay(p: DoohProfile): string {
  const days = Object.values(p.facts).flatMap((f) => f.src ?? [])
    .map((s) => DOOH_SOURCES[s]?.readOn).filter(
      (d): d is string => d !== undefined).sort();
  return days[0] ?? "1970-01-01";
}

function unmeasured(p: DoohProfile): string[] {
  const out: string[] = [];
  if (p.colour) out.push(`colour mode (${p.colour}) is not read from `
    + "the file");
  if (p.ppi) out.push(`resolution at ${p.ppi} ppi is not read`);
  if (p.bleedMm) out.push(`bleed of ${p.bleedMm} mm is not read`);
  if (p.safeArea) out.push("safe area (the picture's text is not read)");
  return out;
}

/** Holds measured facts against a profile. */
export function checkDoohMeasured(m: Measured, p: DoohProfile):
DoohCheck {
  const base = { profile: p.id, confirm: confirmList(p),
    readOn: readDay(p), measured: m };
  const want = p.kind === "document" ? "document" : p.kind;
  if (m.kind !== want) return { ...base, ok: false, advice: [],
    notMeasured: [], differences: [`the file is ${m.kind === "unknown"
      ? "not readable" : "a " + m.kind}; the profile is for a ${want}`] };
  const differences = [...limits(m, p), ...size(m, p), ...timing(m, p)];
  const advice: string[] = [];
  if (p.audio === "none" && m.audio) advice.push("the file carries "
    + "sound; screens are silent by default, so remove it unless the "
    + "operator asks for it");
  return { ...base, ok: differences.length === 0, differences, advice,
    notMeasured: unmeasured(p) };
}

/** Measures a file and holds it against a profile. */
export async function checkDoohFile(file: string, p: DoohProfile,
  rateClass?: RateClass): Promise<DoohCheck> {
  const m = await measureFile(file);
  const out = checkDoohMeasured(m, p);
  if (m.kind !== "video") return out;
  const faults = rateClass ? (await measureRate(rateClass, file)).faults
    : [NO_CLASS];
  const differences = [...out.differences, ...faults];
  return { ...out, differences, ok: differences.length === 0 };
}
