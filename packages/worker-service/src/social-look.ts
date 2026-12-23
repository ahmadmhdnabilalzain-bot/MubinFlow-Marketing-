// The picture pipe of a social order (LEDGER 4vy, unit
// cm-ss-picture-pipe): two ports, both off unless the order's ports carry
// them. `people` keeps one AI character across a set (tools/lib/
// social-people.mjs makes it); `look` applies a named image-effects look
// to each made picture before the layout. Nothing here reads a file: the
// door hands the bytes in and takes them back, and a stand-in picture is
// never given a look (it must stay a labelled stand-in).
import { execFileSync } from "node:child_process";
import {
  MARKETING_PRESETS, marketingFromRgba8, marketingPng, marketingRender,
  type MarketingRaster,
} from "../../image-effects/src/index";
import type { SocialPiece } from "./social-order-types";

/** The pipe: each port takes the set's pieces and returns them. */
export type PicturePipe = {
  people?: (pieces: SocialPiece[]) => Promise<SocialPiece[]>;
  look?: (pieces: SocialPiece[]) => Promise<SocialPiece[]>;
};

/** The edge a look is run at: the long side, in pixels. */
export const LOOK_EDGE = 1080;

export const isLook = (slug: string): boolean =>
  Object.prototype.hasOwnProperty.call(MARKETING_PRESETS, slug);

export type LookAnswer = { ok: true; raster: MarketingRaster; ms: number }
  | { ok: false; message: string };

/** A named look on a picture, or the reason it was not applied. */
export function applyLook(src: MarketingRaster, slug: string): LookAnswer {
  if (!isLook(slug)) return { ok: false,
    message: `no look called "${slug}" in the image-effects set` };
  const t0 = performance.now();
  try {
    const out = marketingRender(slug, src, {}, 0);
    return { ok: true, raster: out.raster, ms: performance.now() - t0 };
  } catch (e) {
    return { ok: false, message: String((e as Error).message) };
  }
}

/** PNG bytes as a raster no longer than `edge` on its long side. */
export function readPng(png: Uint8Array, edge = LOOK_EDGE):
  MarketingRaster {
  const probe = execFileSync("ffprobe", ["-v", "error", "-select_streams",
    "v:0", "-show_entries", "stream=width,height", "-of", "csv=p=0:s=x",
    "-i", "pipe:0"], { input: png, maxBuffer: 1 << 20 }).toString();
  const [w, h] = probe.trim().split("x").map(Number) as [number, number];
  if (!(w > 0 && h > 0)) throw new Error("social-look: not a picture");
  const k = Math.min(1, edge / Math.max(w, h));
  const tw = Math.max(1, Math.round(w * k));
  const th = Math.max(1, Math.round(h * k));
  const raw = execFileSync("ffmpeg", ["-v", "error", "-i", "pipe:0", "-vf",
    `scale=${tw}:${th}:flags=lanczos,format=rgba`, "-frames:v", "1", "-f",
    "rawvideo", "-pix_fmt", "rgba", "-"], { input: png,
    maxBuffer: 1 << 29 });
  return marketingFromRgba8(tw, th, raw);
}

/** A look on PNG bytes: the PNG back, or the reason it was not made. */
export function lookOnPng(png: Uint8Array, slug: string, edge = LOOK_EDGE):
{ ok: true; png: Uint8Array } | { ok: false; message: string } {
  const a = applyLook(readPng(png, edge), slug);
  return a.ok ? { ok: true, png: marketingPng(a.raster) } : a;
}

/** Where the pictures' bytes are kept: the order's door. */
export type PictureIo = {
  read(file: string): Promise<Uint8Array>;
  write(file: string, bytes: Uint8Array): Promise<void>;
};

/** The look port for one named look: every made picture of the set is
 * given the look and written back under its own name. A picture that
 * cannot take the look is left as it was; the order never stops. */
export function lookPort(slug: string, io: PictureIo, edge = LOOK_EDGE):
PicturePipe["look"] {
  if (!isLook(slug)) {
    throw new Error(`social-look: no look called "${slug}" in the set`);
  }
  return async (pieces) => {
    for (const p of pieces) {
      if (p.standIn) continue;
      for (const f of p.files) {
        try {
          const r = lookOnPng(await io.read(f), slug, edge);
          if (r.ok) await io.write(f, r.png);
        } catch { /* the picture stays as it was */ }
      }
    }
    return pieces;
  };
}
