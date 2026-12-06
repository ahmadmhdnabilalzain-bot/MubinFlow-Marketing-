// `analyse`: what can be measured from a file with FFmpeg and the
// scan. Each part of the record is present with what was measured, or
// missing with the reason it was not. Nothing is guessed.
import fs from "node:fs";
import { randomUUID } from "node:crypto";
import type { MarketingAnalysis } from "@payroll/contract";
import { marketingOk, marketingRefuse } from "@payroll/marketing/marketing";
import { probeFile, ratio, streamOf, type Probed } from "./ff";
import { audioParts } from "./analyse-audio";
import { videoParts } from "./analyse-video";
import type { StudioMediaOptions } from "./types";

type Parts = MarketingAnalysis["parts"];
type Missing = { status: "missing"; why: string };

export const missing = (why: string): Missing => ({ status: "missing", why });

const NOT_HERE = "not measured by the studio adapter";

/** Container facts: what ffprobe reports, and nothing it does not. */
export function technical(p: Probed, file: string): Parts["technical"] {
  const v = streamOf(p, "video");
  const a = streamOf(p, "audio");
  const s = (x: unknown, d = "unknown") => String(x ?? "") || d;
  const bit = Number(p.format.bit_rate);
  return { status: "present", container: s(p.format.format_name).slice(0, 40),
    durationMs: Math.round(Number(p.format.duration ?? 0) * 1000),
    ...(bit > 0 ? { bitRateKbps: Math.max(1, Math.round(bit / 1000)) } : {}),
    ...(v ? { frameRateMode: v.r_frame_rate === v.avg_frame_rate
      ? "constant" as const : "variable" as const } : {}),
    ...fast(file),
    ...(a?.channel_layout ? { channelLayout: s(a.channel_layout, "x")
      .slice(0, 40) } : {}),
    ...(v ? { video: { codec: s(v.codec_name).slice(0, 40),
      width: Number(v.width), height: Number(v.height),
      frameRate: ratio(v.avg_frame_rate) || 1,
      scan: s(v.field_order === "progressive" || !v.field_order
        ? "progressive" : v.field_order).slice(0, 20),
      pixelFormat: s(v.pix_fmt).slice(0, 40),
      primaries: s(v.color_primaries).slice(0, 40),
      transfer: s(v.color_transfer).slice(0, 40),
      matrix: s(v.color_space).slice(0, 40),
      range: s(v.color_range).slice(0, 20),
      startMs: Math.round(Number(v.start_time ?? 0) * 1000) } } : {}),
    ...(a ? { audio: { codec: s(a.codec_name).slice(0, 40),
      channels: Number(a.channels), sampleRateHz: Number(a.sample_rate),
      startMs: Math.round(Number(a.start_time ?? 0) * 1000) } } : {}) };
}

/** Whether the index of an MP4 comes before its pictures. */
function fast(file: string): { fastStart?: boolean } {
  const fd = fs.openSync(file, "r");
  try {
    const b = Buffer.alloc(1 << 20);
    const text = b.subarray(0, fs.readSync(fd, b, 0, b.length, 0))
      .toString("latin1");
    const moov = text.indexOf("moov");
    const mdat = text.indexOf("mdat");
    return moov < 0 && mdat < 0 ? {} : { fastStart: moov >= 0
      && (mdat < 0 || moov < mdat) };
  } finally { fs.closeSync(fd); }
}

/** The analysis of a file, for the host to complete (the viewer's part
 * is the host's to add; it is marked missing here). */
export async function analyseFile(o: StudioMediaOptions, client: string,
  ref: string, file: string) {
  const p = await probeFile(file);
  const hasV = streamOf(p, "video") !== undefined;
  const hasA = streamOf(p, "audio") !== undefined;
  const none = missing("there is no sound in the file");
  const audio = hasA ? await audioParts(file) : null;
  const video = hasV ? await videoParts(o, client, file, p) : null;
  const noPic = missing("there is no picture in the file");
  const parts = {
    transcript: missing(NOT_HERE), frames: video?.frames ?? noPic,
    shotBoundaries: video?.shotBoundaries ?? noPic,
    loudness: audio?.loudness ?? none,
    clippingAndSilence: audio?.clippingAndSilence ?? none,
    technical: technical(p, file), scopes: missing(NOT_HERE),
    monoSumLoudness: audio?.monoSumLoudness ?? none,
    soundToPictureOffset: missing(NOT_HERE),
    cutDifferences: video?.cutDifferences ?? noPic,
    speechRate: missing(NOT_HERE), stemLevels: missing(NOT_HERE),
    luminance: video?.luminance ?? noPic,
    viewerReport: missing("the viewer is asked by the host, not here"),
  } as Parts;
  const now = await o.clock.now();
  if (!now.ok) return marketingRefuse("invalid-input", "no clock");
  return marketingOk({ analysis: { id: (o.newId ?? randomUUID)(), client,
    file: ref, analysedAt: now.instant, parts } as MarketingAnalysis });
}
