// One film packed as an adaptive HLS ladder: three rungs whose
// keyframes fall on the same two-second marks, so a player can change
// rung at any segment edge without a jump. Besides the playlists it
// writes a poster (the floor when nothing can play) and a small
// manifest the site runtime reads. Bandwidths are measured from the
// segment files, never guessed. Only FFmpeg is used, as a program.
import { CLASSES } from '../../../tools/lib/frame-rate.mjs';
import { chain, END_709 } from "../../../tools/lib/rec709.mjs";
import fs from "node:fs";
import path from "node:path";
import { ff, ffmpeg, ratio } from "./ff";

export const SEGMENT_SECONDS = 2;
export const MAX_FPS = CLASSES.film.deliver;
export const MIN_SHORT_SIDE = 240;
export const TOP_SHORT_SIDE = 720;
const BITS_PER_PIXEL = 0.07;
const AUDIO_KBPS = 96;

/** H.264 levels, lowest first: level_idc, most macroblocks a frame,
 * most macroblocks a second, most kbit/s (Main profile). Table A-1 of
 * the standard. */
const LEVELS: readonly (readonly [number, number, number, number])[] = [
  [10, 99, 1485, 64], [11, 396, 3000, 192], [12, 396, 6000, 384],
  [13, 396, 11880, 768], [20, 396, 11880, 2000], [21, 792, 19800, 4000],
  [22, 1620, 20250, 4000], [30, 1620, 40500, 10000],
  [31, 3600, 108000, 14000], [32, 5120, 216000, 20000],
  [40, 8192, 245760, 20000], [41, 8192, 245760, 50000],
  [42, 8704, 522240, 50000], [50, 22080, 589824, 135000],
  [51, 36864, 983040, 240000], [52, 36864, 2073600, 240000]];

/** The lowest H.264 level that holds a picture of this size at this
 * rate and peak video rate (kbit/s). Past level 5.2 it says 5.2. */
export function levelFor(width: number, height: number, fps: number,
  peakKbps = 0): number {
  const wm = Math.ceil(width / 16), hm = Math.ceil(height / 16);
  const fit = LEVELS.find(([, frame, perSec, kbps]) =>
    wm * hm <= frame && wm * hm * fps <= perSec && peakKbps <= kbps &&
    wm <= Math.sqrt(frame * 8) && hm <= Math.sqrt(frame * 8));
  return (fit ?? LEVELS[LEVELS.length - 1]!)[0];
}

const levelName = (idc: number) => (idc / 10).toFixed(1);
const PEAK = 1.2;

/** The RFC 6381 codecs string of one rung: Main profile at the level
 * its size and rate need, with AAC-LC when it carries sound. */
export function codecsFor(r: Rung, fps: number, audio: boolean): string {
  const idc = levelFor(r.width, r.height, packFps(fps),
    (r.videoKbps ?? 0) * PEAK);
  const video = `avc1.4d40${idc.toString(16).padStart(2, "0")}`;
  return audio ? `${video},mp4a.40.2` : video;
}

export interface Rung {
  name: string; width: number; height: number;
  videoKbps: number; audioKbps: number;
}
export interface RungOut extends Rung {
  /** What the rung needs of a player, as in the master playlist. */
  codecs: string;
  playlist: string; bandwidth: number; averageBandwidth: number;
  segments: number;
}
export interface HlsManifest {
  master: string; poster: string; seconds: number; fps: number;
  segmentSeconds: number; audio: boolean; codecs: string;
  rungs: RungOut[];
}
export type PackResult =
  | { ok: true; manifest: HlsManifest; dir: string }
  | { ok: false; reason: string };
export interface Seg { uri: string; duration: number }
export interface Playlist { map: string | null; segments: Seg[] }

const even = (n: number) => Math.max(2, Math.round(n / 2) * 2);

/** The frame rate of every rung: whole frames, at most 30. */
export const packFps = (fps: number) =>
  Math.max(1, Math.min(Math.round(fps) || 25, MAX_FPS));

/** Frames in one segment; every rung uses it as its GOP. */
export const gopFrames = (fps: number, seconds = SEGMENT_SECONDS) =>
  packFps(fps) * seconds;

/** Three rungs at half, three quarters and all of the top size (the
 * short side, at most 720). Never larger than the source. Null when
 * the source is too small to ladder. */
export function ladderFor(w: number, h: number, fps: number,
  audio: boolean): Rung[] | null {
  const short = Math.min(w, h);
  if (!(short >= MIN_SHORT_SIDE)) return null;
  const top = Math.min(short, TOP_SHORT_SIDE), f = packFps(fps);
  return [0.5, 0.75, 1].map((k) => {
    const s = even(top * k), width = even(w * s / short);
    const height = even(h * s / short);
    return { name: `r${s}`, width, height, audioKbps: audio ? AUDIO_KBPS : 0,
      videoKbps: Math.round(width * height * f * BITS_PER_PIXEL / 1000) };
  });
}

/** FFmpeg arguments for one rung, written under `dir`. */
export function rungArgs(input: string, r: Rung, fps: number,
  audio: boolean, dir: string): string[] {
  const f = packFps(fps), g = String(gopFrames(f));
  const level = levelName(levelFor(r.width, r.height, f,
    r.videoKbps * PEAK));
  // the source's own frames are kept (24 stays 24); only a source above
  // the ceiling is thinned, which never repeats one
  const thin = fps > MAX_FPS ? `fps=${f},` : "";
  const vf = `scale=${r.width}:${r.height}:flags=lanczos,${thin}` +
    "format=yuv420p";
  const rate = `${r.videoKbps}k`;
  return ["-i", input, "-vf", chain(vf, END_709), "-c:v", "libx264",
    "-profile:v", "main",
    "-level", level, "-preset", "veryfast", "-b:v", rate, "-maxrate",
    `${Math.round(r.videoKbps * PEAK)}k`, "-bufsize",
    `${r.videoKbps * 2}k`, "-g", g, "-keyint_min", g, "-sc_threshold",
    "0", "-force_key_frames", `expr:gte(t,n_forced*${SEGMENT_SECONDS})`,
    ...(audio ? ["-c:a", "aac", "-b:a", `${r.audioKbps}k`, "-ac", "2"]
      : ["-an"]),
    "-f", "hls", "-hls_time", String(SEGMENT_SECONDS), "-hls_playlist_type",
    "vod", "-hls_segment_type", "fmp4", "-hls_flags", "independent_segments",
    "-hls_fmp4_init_filename", "init.mp4", "-hls_segment_filename",
    path.join(dir, "seg%03d.m4s"), path.join(dir, "index.m3u8")];
}

/** Reads a media playlist: its init file and its segments. */
export function parsePlaylist(text: string): Playlist {
  const segments: Seg[] = [];
  let map: string | null = null, next = 0;
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.trim();
    const m = /^#EXT-X-MAP:.*URI="([^"]+)"/.exec(line);
    if (m) map = m[1]!;
    const d = /^#EXTINF:([\d.]+)/.exec(line);
    if (d) next = Number(d[1]);
    else if (line && !line.startsWith("#")) {
      segments.push({ uri: line, duration: next });
    }
  }
  return { map, segments };
}

/** Whether every rung cuts at the same marks: the same count, and
 * each edge within one frame of the others. */
export function compareGops(lists: Playlist[], fps: number):
  { ok: true } | { ok: false; reason: string } {
  const first = lists[0];
  if (!first) return { ok: false, reason: "no rungs to compare" };
  const tol = 1 / packFps(fps);
  for (const [i, l] of lists.entries()) {
    if (l.segments.length !== first.segments.length) {
      return { ok: false, reason: `rung ${i} has ${l.segments.length} ` +
        `segments, rung 0 has ${first.segments.length}` };
    }
    let a = 0, b = 0;
    for (const [k, s] of l.segments.entries()) {
      a += s.duration; b += first.segments[k]!.duration;
      if (Math.abs(a - b) > tol) {
        return { ok: false, reason: `rung ${i} edge ${k} is at ` +
          `${a.toFixed(3)} s, rung 0 at ${b.toFixed(3)} s` };
      }
    }
  }
  return { ok: true };
}

/** The master playlist, lowest rung first: a player that takes the
 * first entry starts small. */
export function masterPlaylist(rungs: RungOut[], fps: number,
  audio: boolean): string {
  const rows = [...rungs].sort((a, b) => a.bandwidth - b.bandwidth)
    .flatMap((r) => [`#EXT-X-STREAM-INF:BANDWIDTH=${r.bandwidth},` +
      `AVERAGE-BANDWIDTH=${r.averageBandwidth},RESOLUTION=${r.width}x` +
      `${r.height},FRAME-RATE=${packFps(fps).toFixed(3)},` +
      `CODECS="${codecsFor(r, fps, audio)}"`,
      r.playlist]);
  return ["#EXTM3U", "#EXT-X-VERSION:7", "#EXT-X-INDEPENDENT-SEGMENTS",
    ...rows, ""].join("\n");
}

/** Peak and mean bits a second, from the segment files on disk. */
export function measureRung(dir: string, p: Playlist) {
  const init = p.map ? fs.statSync(path.join(dir, p.map)).size : 0;
  let total = 0, secs = 0, peak = 0;
  for (const s of p.segments) {
    const bytes = fs.statSync(path.join(dir, s.uri)).size;
    total += bytes; secs += s.duration;
    peak = Math.max(peak, bytes * 8 / Math.max(s.duration, 0.001));
  }
  return { bandwidth: Math.round(peak), averageBandwidth:
    Math.round((total + init) * 8 / Math.max(secs, 0.001)) };
}

interface Film { w: number; h: number; fps: number; seconds: number;
  audio: boolean }

type Stream = Record<string, unknown> & { side_data_list?:
  Record<string, unknown>[]; tags?: Record<string, unknown> };

/** Quarter turns a film is marked with: a phone held upright stores a
 * sideways picture and a turn; ffmpeg shows it turned, so the ladder
 * must be sized for the turned picture. */
function turned(v: Stream): boolean {
  const marks = [...(v.side_data_list ?? []).map((d) => d["rotation"]),
    v.tags?.["rotate"]].map(Number).filter(Number.isFinite);
  return marks.some((deg) => Math.abs(deg) % 180 === 90);
}

async function probeFilm(file: string): Promise<Film | null> {
  let r;
  try {
    r = await ff("ffprobe", ["-v", "error", "-show_format",
      "-show_streams", "-of", "json", path.resolve(file)]);
  } catch { return null; }
  const j = JSON.parse(r.out) as { format?: { duration?: string };
    streams?: Stream[] };
  const v = j.streams?.find((s) => s["codec_type"] === "video");
  if (!v) return null;
  const fps = ratio(v["avg_frame_rate"] as string | undefined)
    || ratio(v["r_frame_rate"] as string | undefined);
  const [w, h] = [Number(v["width"]), Number(v["height"])];
  return { w: turned(v) ? h : w, h: turned(v) ? w : h, fps,
    seconds: Number(j.format?.duration ?? 0),
    audio: !!j.streams?.some((s) => s["codec_type"] === "audio") };
}

async function writePoster(input: string, out: string, seconds: number) {
  await ffmpeg(["-ss", String(Math.min(1, seconds / 2)), "-i", input,
    "-frames:v", "1", "-vf", "scale='min(960,iw)':-2", "-q:v", "4", out]);
}

async function packRung(input: string, r: Rung, film: Film,
  outDir: string): Promise<{ out: RungOut; list: Playlist }> {
  const dir = path.join(outDir, r.name);
  // segments of an earlier, longer film in this folder are not ours
  fs.rmSync(dir, { recursive: true, force: true });
  fs.mkdirSync(dir, { recursive: true });
  await ffmpeg(rungArgs(input, r, film.fps, film.audio, dir));
  const list = parsePlaylist(fs.readFileSync(path.join(dir, "index.m3u8"),
    "utf8"));
  return { list, out: { ...r, codecs: codecsFor(r, film.fps, film.audio),
    playlist: `${r.name}/index.m3u8`,
    segments: list.segments.length, ...measureRung(dir, list) } };
}

function writeOut(outDir: string, film: Film, outs: RungOut[]) {
  const top = outs.reduce((a, b) => (b.height > a.height ? b : a));
  const codecs = top.codecs;
  const manifest: HlsManifest = { master: "master.m3u8",
    poster: "poster.jpg", seconds: film.seconds, fps: packFps(film.fps),
    segmentSeconds: SEGMENT_SECONDS, audio: film.audio, codecs,
    rungs: [...outs].sort((a, b) => a.bandwidth - b.bandwidth) };
  fs.writeFileSync(path.join(outDir, "master.m3u8"),
    masterPlaylist(outs, film.fps, film.audio));
  fs.writeFileSync(path.join(outDir, "hls.json"),
    JSON.stringify(manifest, null, 2));
  return manifest;
}

/** What a failed run must not leave: its rung folders, the playlist,
 * the manifest and the poster. Other files in the folder stay. */
function removeOwn(outDir: string, ladder: Rung[], made: boolean) {
  for (const r of ladder) {
    fs.rmSync(path.join(outDir, r.name), { recursive: true, force: true });
  }
  for (const f of ["master.m3u8", "hls.json", "poster.jpg"]) {
    fs.rmSync(path.join(outDir, f), { force: true });
  }
  if (!made) return;
  try { fs.rmdirSync(outDir); } catch { /* other files are in it */ }
}

async function packLadder(input: string, outDir: string, film: Film,
  ladder: Rung[]): Promise<PackResult> {
  const packed = [];
  for (const r of ladder) packed.push(await packRung(input, r, film, outDir));
  const same = compareGops(packed.map((p) => p.list), film.fps);
  if (!same.ok) return { ok: false, reason: same.reason };
  const manifest = writeOut(outDir, film, packed.map((p) => p.out));
  await writePoster(input, path.join(outDir, "poster.jpg"), film.seconds);
  return { ok: true, manifest, dir: outDir };
}

/** Packs `input` into `outDir`: master.m3u8, one folder a rung,
 * poster.jpg and hls.json. A source that cannot be laddered is
 * refused with the reason. A run that fails, or is refused after the
 * rungs were made, takes its own files away again. */
export async function packHls(input: string, outDir: string):
  Promise<PackResult> {
  const film = await probeFilm(input);
  if (!film) {
    return { ok: false, reason: "the file cannot be read as a film, or "
      + "has no picture" };
  }
  const ladder = ladderFor(film.w, film.h, film.fps, film.audio);
  if (!ladder) {
    return { ok: false, reason: `the short side is under ${MIN_SHORT_SIDE}` +
      " pixels, too small for a ladder" };
  }
  const made = !fs.existsSync(outDir);
  try {
    const done = await packLadder(input, outDir, film, ladder);
    if (!done.ok) removeOwn(outDir, ladder, made);
    return done;
  } catch (e) {
    removeOwn(outDir, ladder, made);
    throw e;
  }
}
