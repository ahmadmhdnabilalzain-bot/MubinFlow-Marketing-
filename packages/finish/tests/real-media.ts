// A scripted Media whose files are real: a picture, clips and a
// music bed made by FFmpeg from the request (its size, its length,
// its seed, the still it starts from). No model runs and nothing is
// bought. A film made from a still opens on that still.
import { execFile } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { promisify } from "node:util";
import {
  marketingOk, marketingRefuse, type MarketingFiles, type MarketingMedia,
  type MarketingMediaRequest,
} from "@payroll/marketing/marketing";

const run = promisify(execFile);
const PRICES: Record<string, number> = { image: 40_000, video: 600_000,
  voice: 20_000, music: 100_000, sound: 15_000 };
const EXT: Record<string, string> = { image: "png", video: "mp4",
  voice: "mp3", music: "mp3", sound: "mp3" };

const hex = (n: number) => n.toString(16).padStart(2, "0");
/** Two colours from a seed: the same seed, the same pair. */
function pair(seed: number): [string, string] {
  const a = seed % 360;
  const rgb = (h: number, l: number) => {
    const f = (n: number) => {
      const k = (n + h / 30) % 12;
      return Math.round(255 * (l - 0.35 * Math.max(-1, Math.min(
        k - 3, 9 - k, 1))));
    };
    return `0x${hex(f(0))}${hex(f(8))}${hex(f(4))}`;
  };
  return [rgb(a, 0.6), rgb((a + 140) % 360, 0.35)];
}

async function ff(args: string[]) {
  await run("ffmpeg", ["-v", "error", "-y", ...args]);
}

/** The picture: a gradient with a bar, so it has structure. */
async function picture(out: string, w: number, h: number, seed: number) {
  const [c0, c1] = pair(seed);
  await ff(["-f", "lavfi", "-i", `gradients=s=${w}x${h}:d=1:c0=${c0}:`
    + `c1=${c1}:x0=0:y0=0:x1=${w}:y1=${h}:seed=${seed}`, "-vf",
  `drawbox=x=${Math.round(w * 0.1)}:y=${Math.round(h * 0.62)}:`
    + `w=${Math.round(w * 0.8)}:h=${Math.round(h * 0.12)}:`
    + "color=white@0.85:t=fill", "-frames:v", "1", out]);
}

/** A clip from a still: it moves in slowly; or from words: a gradient
 * with a bar crossing it. */
async function clip(out: string, o: { w: number; h: number; sec: number;
  seed: number; still?: string }) {
  const { w, h, sec } = o;
  const fps = 30;
  if (o.still) {
    await ff(["-loop", "1", "-i", o.still, "-t", String(sec), "-vf",
      `scale=${w * 2}:${h * 2},zoompan=z='1+0.12*on/${sec * fps}':`
      + `d=${sec * fps}:s=${w}x${h}:fps=${fps},format=yuv420p`,
    "-c:v", "libx264", "-r", String(fps), out]);
    return;
  }
  const [c0, c1] = pair(o.seed);
  const bw = Math.round(w * 0.3);
  const bh = Math.round(h * 0.14);
  await ff(["-f", "lavfi", "-i", `gradients=s=${w}x${h}:r=${fps}:`
    + `d=${sec}:c0=${c0}:c1=${c1}:speed=0.02:seed=${o.seed}`, "-f",
  "lavfi", "-i", `color=c=white@0.85:s=${bw}x${bh}:r=${fps}:d=${sec},`
    + "format=rgba", "-filter_complex", `[0:v][1:v]overlay=x='(t/${sec})`
    + `*${Math.round(w * 0.7)}':y=${Math.round(h * 0.6)},format=yuv420p`,
  "-c:v", "libx264", "-r", String(fps), out]);
}

async function sound(out: string, sec: number, hz: number, vol: number) {
  await ff(["-f", "lavfi", "-i", `sine=f=${hz}:d=${sec}:r=48000`,
    "-af", `volume=${vol},aformat=channel_layouts=stereo`, "-b:a",
    "192k", out]);
}

/** A shot as the film flow hands it to finishing: a real clip, filed. */
export async function filmShot(files: MarketingFiles, client: string,
  seed: number): Promise<string> {
  const out = path.join(fs.mkdtempSync(path.join(os.tmpdir(), "shot-")),
    "shot.mp4");
  await clip(out, { w: 1080, h: 1920, sec: 2, seed });
  const put = await files.put(client, { purpose: "other",
    extension: "mp4", bytes: fs.readFileSync(out) });
  if (!put.ok) throw new Error(put.message);
  return put.ref;
}

export type RealMedia = { media: MarketingMedia;
  log: { client: string; request: MarketingMediaRequest }[] };

/** The scripted Media with real files, through the Files port. */
export function realMedia(files: MarketingFiles): RealMedia {
  const log: RealMedia["log"] = [];
  const none = () => marketingRefuse("not-connected", "off");
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "real-media-"));
  const media: MarketingMedia = {
    analyse: async () => none(), render: async () => none(),
    renderPiece: async () => none(),
    estimate: async (_c, r) => marketingOk({
      estimate: PRICES[r.kind] ?? 0 }),
    async generate(client, r) {
      log.push({ client, request: r });
      const sheet = await files.read(client, r.requestSheet);
      if (!sheet.ok) return marketingRefuse("not-found", sheet.message);
      const s = JSON.parse(new TextDecoder().decode(sheet.bytes)) as {
        seed: number; references?: { file: string; role?: string }[] };
      const out = path.join(dir, `m-${log.length}.${EXT[r.kind]}`);
      await make(files, client, r, s, out, dir);
      const put = await files.put(client, { purpose: "media",
        extension: EXT[r.kind] ?? "bin",
        bytes: new Uint8Array(fs.readFileSync(out)) });
      return put.ok ? marketingOk({ result: put.ref,
        actualCost: PRICES[r.kind] ?? 0 })
        : marketingRefuse("render-refused", put.message);
    },
  };
  return { media, log };
}

async function make(files: MarketingFiles, client: string,
  r: MarketingMediaRequest, s: { seed: number;
    references?: { file: string; role?: string }[] }, out: string,
  dir: string) {
  const w = r.asked.width ?? 1080;
  const h = r.asked.height ?? 1920;
  const sec = r.asked.lengthSeconds ?? 2;
  if (r.kind === "image") return picture(out, w, h, s.seed);
  if (r.kind === "video") {
    const first = s.references?.find((x) => x.role === "first-frame");
    let still: string | undefined;
    if (first) {
      const b = await files.read(client, first.file);
      if (b.ok) {
        still = path.join(dir, `still-${s.seed}.png`);
        fs.writeFileSync(still, b.bytes);
      }
    }
    return clip(out, { w, h, sec, seed: s.seed,
      ...(still ? { still } : {}) });
  }
  return sound(out, sec, 220 + (s.seed % 7) * 11, 5.6);
}
