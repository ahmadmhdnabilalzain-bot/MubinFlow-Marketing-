// The rules a file is held to. Each reads one part of a profile and
// says, in words, how the file differs. A rule from a figure the
// platform published is a difference; a rule from a figure the
// product chose, or a size to deliver, is advice.
import type { Measured } from "./measure";
import type { DeliveryProfile } from "./types";

export type Finding = { path: string; message: string };
type P = DeliveryProfile;
const f = (path: string, message: string): Finding => ({ path, message });
const n = (x: number) => String(Math.round(x * 100) / 100);

function outside(path: string, what: string, unit: string, got: number,
  r: { min?: number | undefined; max?: number | undefined;
    deliver?: number | undefined } | undefined):
  Finding[] {
  const out: Finding[] = [];
  if (!r) return out;
  if (r.min !== undefined && got < r.min - 1e-6) out.push(f(path + ".min",
    `${what} is ${n(got)} ${unit}; the profile needs at least ${n(r.min)}`));
  if (r.max !== undefined && got > r.max + 1e-6) out.push(f(path + ".max",
    `${what} is ${n(got)} ${unit}; the profile allows at most ${n(r.max)}`));
  if (r.deliver !== undefined && Math.abs(got - r.deliver) > 1e-6
    && !out.length) out.push(f(path + ".deliver",
    `${what} is ${n(got)} ${unit}; the size or rate to deliver is `
    + n(r.deliver)));
  return out;
}

function listed(path: string, what: string, got: string | number,
  allowed: (string | number)[] | undefined): Finding[] {
  if (!allowed || allowed.includes(got)) return [];
  return [f(path, `${what} is ${got}; the profile takes `
    + allowed.join(", "))];
}

export function pixelRules(m: Measured, p: P): Finding[] {
  const { width: w, height: h } = m;
  const x = p.pixels;
  if (w === undefined || h === undefined) return [];
  const out: Finding[] = [];
  if (x?.min && (w < x.min.w || h < x.min.h)) out.push(f("pixels.min",
    `size is ${w} x ${h}; the profile needs at least ${x.min.w} x ${x.min.h}`));
  if (x?.max && (w > x.max.w || h > x.max.h)) out.push(f("pixels.max",
    `size is ${w} x ${h}; the profile allows at most ${x.max.w} x ${x.max.h}`));
  if (x?.divisibleBy && (w % x.divisibleBy || h % x.divisibleBy)) {
    out.push(f("pixels.divisibleBy", `size is ${w} x ${h}; both sides `
      + `must divide by ${x.divisibleBy}`));
  }
  if (x?.deliver && Math.abs(w / h - x.deliver.w / x.deliver.h) < 0.01
    && (w !== x.deliver.w || h !== x.deliver.h)) out.push(f(
    "pixels.deliver", `size is ${w} x ${h}; the size to deliver is `
    + `${x.deliver.w} x ${x.deliver.h}`));
  if (p.ratio) out.push(...ratioRule(w / h, p));
  return out;
}

function ratioRule(got: number, p: P): Finding[] {
  const r = p.ratio!;
  const tol = r.tolerance ?? 0.005;
  if (got >= r.min * (1 - tol) && got <= r.max * (1 + tol)) return [];
  return [f("ratio", `shape is ${n(got)}:1; the profile takes `
    + `${r.label}`)];
}

export function containerRules(m: Measured, p: P): Finding[] {
  const out = listed("formats", "file type", m.format, p.formats);
  if (m.kind !== "video") return out;
  if (p.container && m.format) out.push(...listed("container",
    "container", m.format, p.container));
  if (m.videoCodec) out.push(...listed("videoCodec", "video codec",
    m.videoCodec, p.videoCodec));
  return out;
}

export function timeRules(m: Measured, p: P): Finding[] {
  const out: Finding[] = [];
  if (m.durationS !== undefined) out.push(...outside("lengthSeconds",
    "length", "s", m.durationS, p.lengthSeconds));
  out.push(...outside("fileBytes", "file", "bytes", m.bytes, p.fileBytes));
  if (m.frameRate) out.push(...outside("frameRate", "frame rate", "fps",
    m.frameRate, p.frameRate));
  if (m.bitRateKbps) out.push(...outside("bitRateKbps", "video bit rate",
    "kbps", m.bitRateKbps, p.bitRateKbps));
  if (m.pages !== undefined) out.push(...outside("pages", "document",
    "pages", m.pages, p.pages));
  return out;
}

export { outside, listed, f, n };
