// A cut-out product loop for a web page: from matte output (frames
// that carry alpha, or colour frames plus a grey matte) make a VP9
// alpha .webm, an HEVC alpha .mov only where the encoder exists, and a
// small image sequence with alpha as the last rung. The webm is decoded
// again and its alpha compared with the matte; a loop whose edges drift
// is refused, never shipped.
import { rgbTo709 } from "../../../tools/lib/rec709.mjs";
import { execFile } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { promisify } from "node:util";
import { ff, ffmpeg } from "./ff";
import { ffLimit } from "../../../tools/lib/ff-limit.mjs";

const run = promisify(execFile);

export type WebAlphaSource = {
  /** Folder of frames numbered by `pattern`. */
  dir: string;
  /** printf name of a frame; default 0001.png, 0002.png and so on. */
  pattern?: string;
  /** Grey matte frames with the same names. Without it the frames
   * must carry their own alpha. */
  matteDir?: string;
};
export type WebAlphaOptions = {
  source: WebAlphaSource; fps: number; outDir: string; name: string;
  maxWidth?: number; crf?: number; maxSequence?: number;
  /** Text of `ffmpeg -encoders`, to decide the HEVC rung. */
  encoders?: string;
};
/** What the page needs; the shape of the picker's sources. */
export type WebAlphaManifest = {
  webm: string; mov: string | null; poster: string; width: number;
  height: number; fps: number; frames: number;
  sequence: { pattern: string; count: number };
};
export type WebAlphaResult = {
  webm: string; mov: string | null; movReason: string | null;
  sequence: { dir: string; pattern: string; count: number; step: number };
  manifest: WebAlphaManifest; manifestFile: string; width: number;
  height: number; frames: number; checks: AlphaChecks;
};

const ALPHA = /^(rgba|bgra|argb|abgr|ya8|ya16|gbrap|yuva)/;
const CHECK_WIDTH = 480, CHECK_FRAMES = 12;
const refuse = (why: string): never => {
  throw new Error(`web alpha refused: ${why}`);
};

/** The encoder name when this ffmpeg can write HEVC with alpha. */
export function hevcAlphaEncoder(listing: string): string | null {
  return /\bhevc_videotoolbox\b/.test(listing) ? "hevc_videotoolbox"
    : null;
}

type Frames = { count: number; start: number; pattern: string };

const escaped = (t: string) => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

function listFrames(s: WebAlphaSource, dir = s.dir): Frames {
  const pattern = s.pattern ?? "%04d.png";
  const hole = /%0?(\d*)d/.exec(pattern);
  if (!hole) return refuse(`pattern ${pattern} has no frame number`);
  const [head, tail] = pattern.split(hole[0]) as [string, string];
  const num = new RegExp(`^${escaped(head)}(\\d+)${escaped(tail)}$`);
  const nums = fs.readdirSync(dir).map((n) => num.exec(n)?.[1])
    .filter((n): n is string => n !== undefined).map(Number)
    .sort((a, b) => a - b);
  if (!nums.length) return refuse(`no frames match ${pattern} in ${dir}`);
  const start = nums[0] as number;
  if (nums.some((n, i) => n !== start + i)) {
    return refuse("frame numbers have a gap");
  }
  return { count: nums.length, start, pattern };
}

const even = (v: string) => `trunc(${v}/2)*2`;
const scaleTo = (w: number) => `scale=${even(`min(${w}\\,iw)`)}:-2`;

/** ffmpeg input arguments and the head of a filter graph that ends in
 * one RGBA stream, whatever the source kind. */
function input(o: WebAlphaOptions, f: Frames) {
  const at = (dir: string) => ["-framerate", String(o.fps),
    "-start_number", String(f.start), "-i", path.join(dir, f.pattern)];
  const s = o.source;
  if (!s.matteDir) return { args: at(s.dir), head: "[0:v]" };
  return { args: [...at(s.dir), ...at(s.matteDir)],
    head: "[1:v]format=gray[m];[0:v]format=rgb24[c];[c][m]alphamerge," };
}

function nameOf(pattern: string, n: number): string {
  return pattern.replace(/%0?(\d*)d/, (_m, w: string) =>
    String(n).padStart(Number(w) || 0, "0"));
}

async function needAlpha(o: WebAlphaOptions, f: Frames) {
  if (o.source.matteDir) return;
  const first = path.join(o.source.dir, nameOf(f.pattern, f.start));
  const r = await ff("ffprobe", ["-v", "error", "-select_streams", "v:0",
    "-show_entries", "stream=pix_fmt", "-of", "csv=p=0", path.resolve(first)]);
  if (!ALPHA.test(r.out.trim())) {
    refuse(`${first} is ${r.out.trim()}, with no alpha and no matte`);
  }
}

const graph = (head: string, w: number, tail: string) =>
  `${head}${scaleTo(w)},${tail}[v]`;

async function encodeWebm(o: WebAlphaOptions, f: Frames, out: string) {
  const i = input(o, f), w = o.maxWidth ?? 1280;
  await ffmpeg([...i.args, "-filter_complex",
    graph(i.head, w, rgbTo709("yuva420p")), "-map", "[v]", "-c:v",
    "libvpx-vp9", "-pix_fmt", "yuva420p", "-auto-alt-ref", "0", "-b:v",
    "0", "-crf", String(o.crf ?? 30), "-g", String(o.fps * 2),
    "-row-mt", "1", "-an", out]);
}

async function encodeMov(o: WebAlphaOptions, f: Frames, out: string,
  enc: string) {
  const i = input(o, f);
  await ffmpeg([...i.args, "-filter_complex",
    graph(i.head, o.maxWidth ?? 1280, "format=bgra"), "-map", "[v]",
    "-c:v", enc, "-allow_sw", "1", "-alpha_quality", "0.75", "-tag:v",
    "hvc1", "-an", out]);
}

async function encodeSequence(o: WebAlphaOptions, f: Frames, dir: string,
  step: number) {
  const i = input(o, f);
  fs.rmSync(dir, { recursive: true, force: true });
  fs.mkdirSync(dir, { recursive: true });
  await ffmpeg([...i.args, "-filter_complex", graph(i.head,
    o.maxWidth ?? 1280, `select='not(mod(n\\,${step}))',format=yuva420p`),
    "-map", "[v]", "-fps_mode", "passthrough", "-c:v", "libwebp",
    "-quality", "80", "-start_number", "1", path.join(dir, "%04d.webp")]);
}

async function size(file: string) {
  const r = await ff("ffprobe", ["-v", "error", "-select_streams", "v:0",
    "-show_entries", "stream=width,height", "-of", "csv=p=0",
    path.resolve(file)]);
  const [w, h] = r.out.trim().split(",").map(Number) as [number, number];
  return { w, h };
}

/** Alpha planes of up to CHECK_FRAMES frames, at a fixed size. */
async function planes(args: string[], vf: string, w: number, h: number) {
  const all = ["-v", "error", ...args, "-filter_complex", vf, "-map",
    "[v]", "-an", "-fps_mode", "passthrough", "-f", "rawvideo", "-"];
  const r = await run("ffmpeg", all, { encoding: "buffer",
    maxBuffer: 1 << 29, ...ffLimit("ffmpeg", all) });
  const buf = r.stdout, per = w * h * 4, n = Math.floor(buf.length / per);
  return Array.from({ length: n }, (_, k) => {
    const a = new Uint8Array(w * h);
    for (let p = 0; p < a.length; p++) {
      a[p] = buf[k * per + p * 4 + 3] as number;
    }
    return a;
  });
}

async function check(o: WebAlphaOptions, f: Frames, webm: string,
  w: number, h: number): Promise<AlphaChecks> {
  const cw = Math.min(CHECK_WIDTH, w) & ~1;
  const ch = Math.round(h * cw / w) & ~1;
  const k = Math.max(1, Math.floor(f.count / CHECK_FRAMES));
  const tail = `select='not(mod(n\\,${k}))',scale=${cw}:${ch},format=rgba`;
  const i = input(o, f);
  const src = await planes(i.args,
    `${i.head}${scaleTo(o.maxWidth ?? 1280)},${tail}[v]`, cw, ch);
  const dec = await planes(["-c:v", "libvpx-vp9", "-i", webm],
    `[0:v]${tail}[v]`, cw, ch);
  if (src.length !== dec.length || !src.length) {
    refuse(`the check read ${src.length} matte and ${dec.length} loop frames`);
  }
  return compareAlpha(src, dec, cw, ch);
}

function whole(v: number | undefined, lo: number, hi: number) {
  return v === undefined || (Number.isInteger(v) && v >= lo && v <= hi);
}

/** Options that cannot work, refused before any file is touched. */
function checkOptions(o: WebAlphaOptions): void {
  if (!(o.fps > 0) || !Number.isFinite(o.fps)) {
    refuse("fps must be above zero");
  }
  if (!/^[A-Za-z0-9][A-Za-z0-9._-]*$/.test(o.name)) {
    refuse("the name must be letters, digits, dot, dash or underscore, "
      + "starting with a letter or digit");
  }
  if (!whole(o.maxWidth, 2, 16384)) {
    refuse("maxWidth must be a whole number from 2 to 16384");
  }
  if (!whole(o.crf, 0, 63)) refuse("crf must be a whole number from 0 to 63");
  if (!whole(o.maxSequence, 1, 10000)) {
    refuse("the sequence cap (maxSequence) must be a whole number of 1 or "
      + "more");
  }
}

/** The matte must have the colour frames' numbers, none fewer. */
function checkMatte(o: WebAlphaOptions, f: Frames): void {
  if (!o.source.matteDir) return;
  const m = listFrames(o.source, o.source.matteDir);
  if (m.count !== f.count || m.start !== f.start) {
    refuse(`the matte has ${m.count} frames numbered from ${m.start}; `
      + `the colour frames have ${f.count} from ${f.start}: they must `
      + "match");
  }
}

/** What one run writes, so a refused or failed run leaves none of it
 * and an earlier run's files are never taken for this one's. */
function clear(o: WebAlphaOptions): void {
  for (const n of [`${o.name}.webm`, `${o.name}.mov`,
    `${o.name}.alpha.json`, `${o.name}-seq`]) {
    fs.rmSync(path.join(o.outDir, n), { recursive: true, force: true });
  }
}

/** Makes the web forms of one cut-out loop and proves its edges. */
export async function packWebAlpha(o: WebAlphaOptions):
  Promise<WebAlphaResult> {
  checkOptions(o);
  const f = listFrames(o.source);
  checkMatte(o, f);
  await needAlpha(o, f);
  fs.mkdirSync(o.outDir, { recursive: true });
  clear(o);
  try {
    return await pack(o, f);
  } catch (e) {
    clear(o);
    throw e;
  }
}

async function pack(o: WebAlphaOptions, f: Frames):
  Promise<WebAlphaResult> {
  const webm = path.join(o.outDir, `${o.name}.webm`);
  await encodeWebm(o, f, webm);
  const { w, h } = await size(webm);
  const checks = await check(o, f, webm, w, h);
  const listing = o.encoders ?? (await ff("ffmpeg",
    ["-hide_banner", "-encoders"])).out;
  const enc = hevcAlphaEncoder(listing);
  const movFile = path.join(o.outDir, `${o.name}.mov`);
  if (enc) await encodeMov(o, f, movFile, enc);
  const step = Math.max(1, Math.ceil(f.count / (o.maxSequence ?? 48)));
  const dir = path.join(o.outDir, `${o.name}-seq`);
  await encodeSequence(o, f, dir, step);
  const count = Math.ceil(f.count / step);
  const manifest: WebAlphaManifest = { webm: `${o.name}.webm`,
    mov: enc ? `${o.name}.mov` : null, poster: `${o.name}-seq/0001.webp`,
    width: w, height: h, fps: o.fps, frames: f.count,
    sequence: { pattern: `${o.name}-seq/%04d.webp`, count } };
  const manifestFile = path.join(o.outDir, `${o.name}.alpha.json`);
  fs.writeFileSync(manifestFile, JSON.stringify(manifest, null, 2) + "\n");
  return { webm, mov: enc ? movFile : null, movReason: enc ? null
    : "no HEVC alpha encoder (hevc_videotoolbox) in this ffmpeg",
  sequence: { dir, pattern: "%04d.webp", count, step }, manifest,
  manifestFile, width: w, height: h, frames: f.count, checks };
}

// Edge checks: the alpha read back from the made file against the
// alpha of the matte it came from. Pure numbers, so each limit is
// proved on made-up planes as well as on real files.
export const ALPHA_TOLERANCE = {
  /** Share of solid pixels that fall below 240 once decoded. */
  coreLow: 0.005,
  /** Share of empty pixels that rise above 16 (a halo). */
  outsideHigh: 0.005,
  /** Mean alpha difference (0-255) on pixels at or by an edge. */
  edgeMean: 24,
  /** Difference in covered area, as a share of the matte's area. */
  area: 0.03,
};

export type AlphaChecks = {
  frames: number; core: number; edge: number; outside: number;
  coreLowShare: number; outsideHighShare: number; edgeMeanDiff: number;
  areaDiff: number; tolerance: typeof ALPHA_TOLERANCE;
};

type Plane = Uint8Array;

/** Smallest and largest alpha in the 3 x 3 around a pixel. */
function around(a: Plane, w: number, h: number, x: number, y: number) {
  let lo = 255, hi = 0;
  for (let j = Math.max(0, y - 1); j <= Math.min(h - 1, y + 1); j++) {
    for (let i = Math.max(0, x - 1); i <= Math.min(w - 1, x + 1); i++) {
      const v = a[j * w + i] as number;
      if (v < lo) lo = v;
      if (v > hi) hi = v;
    }
  }
  return { lo, hi };
}

/** Compares matte planes with decoded planes, frame for frame; throws
 * when a limit is passed or when nothing was cut out at all. */
export function compareAlpha(src: Plane[], dec: Plane[], w: number,
  h: number): AlphaChecks {
  const n = { core: 0, edge: 0, outside: 0, coreLow: 0, outHigh: 0 };
  let edgeSum = 0, areaSrc = 0, areaDec = 0, cut = false;
  src.forEach((s, f) => {
    const d = dec[f] as Plane;
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const v = s[y * w + x] as number, u = d[y * w + x] as number;
        const { lo, hi } = around(s, w, h, x, y);
        areaSrc += v; areaDec += u;
        if (v < 255) cut = true;
        if (lo === 255) { n.core++; if (u < 240) n.coreLow++; }
        else if (hi === 0) { n.outside++; if (u > 16) n.outHigh++; }
        else { n.edge++; edgeSum += Math.abs(v - u); }
      }
    }
  });
  if (!cut || areaSrc === 0) {
    refuse("the matte is fully solid or fully empty: nothing was cut out");
  }
  const r: AlphaChecks = { frames: src.length, core: n.core, edge: n.edge,
    outside: n.outside, coreLowShare: n.coreLow / Math.max(1, n.core),
    outsideHighShare: n.outHigh / Math.max(1, n.outside),
    edgeMeanDiff: edgeSum / Math.max(1, n.edge),
    areaDiff: Math.abs(areaDec - areaSrc) / areaSrc,
    tolerance: ALPHA_TOLERANCE };
  return judge(r);
}

function judge(r: AlphaChecks): AlphaChecks {
  const t = ALPHA_TOLERANCE;
  const bad = [
    r.coreLowShare > t.coreLow && `solid pixels went thin (${r.coreLowShare})`,
    r.outsideHighShare > t.outsideHigh && `a halo of ${r.outsideHighShare}`,
    r.edgeMeanDiff > t.edgeMean && `edges moved by ${r.edgeMeanDiff}`,
    r.areaDiff > t.area && `the cut-out area changed by ${r.areaDiff}`,
  ].filter(Boolean);
  if (bad.length) refuse(`edges do not match the matte: ${bad.join("; ")}`);
  return r;
}
