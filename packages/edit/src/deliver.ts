// Export through a delivery profile: the settings come from the
// profile, and the finished file is run through the profile's checker.
// A file that fails it is not a deliverable and is refused with the
// checker's words.
import type { RateClass } from "../../../tools/lib/frame-rate.mjs";
import fs from "node:fs";
import { filmSizeProblem } from "../../../org/film-sizes.mjs";
import { checkFile, type CheckResult, type DeliveryProfile }
  from "@payroll/marketing-delivery-profiles";
import { DEFAULT_EXPORT, type ExportSettings } from "./blender-job";
import type { FinishingEngine } from "./finishing";
import { sha256File } from "./hash-file";
import type { Refused, Rendered, RenderOptions } from "./render";
import { normaliseLoudness } from "./loudnorm";
import type { Timeline } from "./timeline";
import { timelineHolds } from "./layout";

const first = (a?: readonly string[]) => a?.[0]?.toLowerCase();

/** Export settings from a profile (or what stops it). */
export function exportFromProfile(p: DeliveryProfile, t: Timeline):
ExportSettings | Refused {
  const w = p.pixels?.deliver;
  const big = filmSizeProblem(t.canvas.width, t.canvas.height);
  if (big) return { ok: false, refusals: [{ where: "canvas",
    message: big }] };
  if (w && (w.w !== t.canvas.width || w.h !== t.canvas.height)) {
    return { ok: false, refusals: [{ where: "canvas", message: `profile `
      + `${p.id} delivers ${w.w}x${w.h}; the film is ${t.canvas.width}x`
      + `${t.canvas.height}` }] };
  }
  const codec = first(p.videoCodec);
  const gop = p.video?.gopSeconds?.deliver;
  const audio = first(p.audio?.codec);
  return { ...DEFAULT_EXPORT,
    container: first(p.container) === "mov" ? "QUICKTIME" : "MPEG4",
    codec: codec === "hevc" || codec === "h265" ? "H265"
      : codec === "prores" ? "PRORES" : "H264",
    ...(p.bitRateKbps?.deliver ? { videoKbps: p.bitRateKbps.deliver }
      : {}),
    ...(gop ? { gop: Math.round(gop * t.canvas.fps) } : {}),
    audioCodec: audio === "pcm" ? "PCM" : "AAC",
    audioBitrate: p.audio?.bitRateKbps?.deliver ?? 192 };
}

export type Delivered = Extract<Rendered, { ok: true }> & {
  delivery: CheckResult };

/** Renders with the profile's settings, then checks the file. */
export async function deliver(make: (e: ExportSettings) =>
FinishingEngine, t: Timeline, ro: RenderOptions, p: DeliveryProfile,
rateClass: RateClass | undefined, now?: string): Promise<Delivered | Refused> {
  const exp = exportFromProfile(p, t);
  if ("ok" in exp) return exp;
  const r = await make(exp).render(t, { ...ro, mode: "final" });
  if (!r.ok || !r.file) return r.ok ? { ok: false, refusals: [{ where:
    "render", message: "no file" }] } : r;
  const norm = p.loudness ? await normaliseLoudness(r.file, p.loudness,
    { codec: exp.audioCodec, kbps: exp.audioBitrate }).catch(() => null)
    : null;
  if (norm) {
    r.measures = { ...r.measures, loudnessLufs: norm.afterLufs,
      bytes: fs.statSync(r.file).size, sha256: sha256File(r.file) };
  }
  const delivery = await checkFile(r.file, p,
    { rateClass, holds: timelineHolds(t), ...(now ? { now } : {}) });
  if (!delivery.ok) return { ok: false, refusals: delivery.differences
    .map((d) => ({ where: `delivery:${p.id}`, message: `${d} (not a `
      + "deliverable)" })) };
  return { ...r, report: { ...r.report, delivery,
    ...(norm ? { loudness: norm } : {}) }, delivery };
}
