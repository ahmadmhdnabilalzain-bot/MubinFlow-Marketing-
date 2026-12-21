// What a file is, measured with ffprobe and ffmpeg. Nothing here
// judges: a fact the tool could not read is left out.
import { execFile } from "node:child_process";
import fs from "node:fs";
import { resolve } from "node:path";
import { promisify } from "node:util";

const exec = promisify(execFile);
const BIG = { maxBuffer: 1 << 28 };

export type AudioFacts = {
  codec: string; sampleRateHz: number; channels: number;
  bitRateKbps?: number;
};

export type Measured = {
  kind: "image" | "video" | "document" | "unknown";
  format: string;
  bytes: number;
  width?: number; height?: number;
  durationS?: number; frameRate?: number;
  videoCodec?: string; pixFmt?: string; progressive?: boolean;
  bt709?: boolean | undefined; bitRateKbps?: number;
  audio?: AudioFacts;
  loudness?: { integratedLufs: number; truePeakDb: number };
  editLists?: boolean; fastStart?: boolean;
  pages?: number; srgb?: boolean;
};

type S = Record<string, string | number | undefined>;
const IMG = new Set(["mjpeg", "png", "webp", "gif", "bmp", "tiff"]);
const EXT: Record<string, string> = {
  mjpeg: "jpg", png: "png", webp: "webp", gif: "gif",
};

const rate = (v: string | number | undefined): number => {
  const [a, b] = String(v ?? "0").split("/").map(Number);
  return b ? (a ?? 0) / b : (a ?? 0);
};
const kbps = (v: string | number | undefined) =>
  v === undefined || !Number(v) ? undefined : Math.round(Number(v) / 1000);

async function probe(file: string) {
  const r = await exec("ffprobe", ["-v", "error", "-show_format",
    "-show_streams", "-of", "json", resolve(file)], BIG);
  const j = JSON.parse(String(r.stdout)) as
    { format?: S; streams?: S[] };
  return { format: j.format ?? {}, streams: j.streams ?? [] };
}

/** Top-level boxes of an MP4 or MOV: whether `moov` is before
 * `mdat`, and whether any track has an edit list. */
export function boxFacts(buf: Buffer) {
  let at = 0, moov = -1, mdat = -1;
  while (at + 8 <= buf.length) {
    let size = buf.readUInt32BE(at);
    const type = buf.toString("latin1", at + 4, at + 8);
    if (type === "moov" && moov < 0) moov = at;
    if (type === "mdat" && mdat < 0) mdat = at;
    if (size === 1) size = Number(buf.readBigUInt64BE(at + 8));
    if (size < 8) break;
    at += size;
  }
  const edts = moov >= 0 && buf.includes("edts", moov, "latin1");
  return { fastStart: moov >= 0 && (mdat < 0 || moov < mdat),
    editLists: edts };
}

async function loudness(file: string) {
  try {
    const r = await exec("ffmpeg", ["-hide_banner", "-nostats", "-i",
      file, "-vn", "-af", "ebur128=peak=true", "-f", "null", "-"], BIG);
    const t = String(r.stderr).slice(String(r.stderr).lastIndexOf("Summary:"));
    const i = Number(/I:\s+(-?[\d.]+) LUFS/.exec(t)?.[1]);
    const p = Number(/Peak:\s+(-?[\d.]+) dBFS/.exec(t)?.[1]);
    return Number.isFinite(i) && Number.isFinite(p)
      ? { integratedLufs: i, truePeakDb: p } : undefined;
  } catch { return undefined; }
}

function pdfPages(buf: Buffer): number {
  return (buf.toString("latin1").match(/\/Type\s*\/Page[^s]/g) ?? [])
    .length;
}

function fromStreams(m: Measured, v: S | undefined, a: S | undefined) {
  if (v) {
    Object.assign(m, { width: Number(v.width), height: Number(v.height),
      videoCodec: String(v.codec_name), pixFmt: String(v.pix_fmt) });
    m.progressive = !["tt", "bb", "tb", "bt"].includes(
      String(v.field_order ?? ""));
    const cs = String(v.color_space ?? "");
    m.bt709 = cs === "bt709" ? true : cs === "unknown" || cs === ""
      ? undefined : false;
    if (!IMG.has(String(v.codec_name))) {
      m.frameRate = rate(v.avg_frame_rate) || rate(v.r_frame_rate);
      const b = kbps(v.bit_rate);
      if (b !== undefined) m.bitRateKbps = b;
    }
  }
  if (a) {
    m.audio = { codec: String(a.codec_name),
      sampleRateHz: Number(a.sample_rate), channels: Number(a.channels) };
    const b = kbps(a.bit_rate);
    if (b !== undefined) m.audio.bitRateKbps = b;
  }
}

function containerName(names: string[], buf: Buffer): string {
  if (names.includes("webm")) return "webm";
  if (!names.includes("mov")) return names[0] ?? "";
  return buf.toString("latin1", 8, 12) === "qt  " ? "mov" : "mp4";
}

/** Measures a file: container and streams, loudness, shape. */
export async function measureFile(file: string): Promise<Measured> {
  const buf = fs.readFileSync(file);
  const m: Measured = { kind: "unknown", format: "", bytes: buf.length };
  if (buf.toString("latin1", 0, 5) === "%PDF-") {
    return { ...m, kind: "document", format: "pdf", pages: pdfPages(buf) };
  }
  const p = await probe(file);
  const v = p.streams.find((s) => s.codec_type === "video");
  const a = p.streams.find((s) => s.codec_type === "audio");
  fromStreams(m, v, a);
  const names = String(p.format.format_name ?? "").split(",");
  const codec = String(v?.codec_name ?? "");
  if (IMG.has(codec) && names.some((n) => /image2|_pipe|png|webp/.test(n))) {
    m.kind = "image"; m.format = EXT[codec] ?? codec;
    m.srgb = !buf.includes("Adobe RGB", 0, "latin1")
      && !buf.includes("Display P3", 0, "latin1");
    return m;
  }
  m.kind = v ? "video" : "unknown";
  m.format = containerName(names, buf);
  m.durationS = Number(p.format.duration);
  if (names.includes("mov")) Object.assign(m, boxFacts(buf));
  if (a) { const l = await loudness(file); if (l) m.loudness = l; }
  return m;
}
