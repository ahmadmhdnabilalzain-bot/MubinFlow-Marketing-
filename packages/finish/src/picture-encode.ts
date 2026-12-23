// Writes one placement's file with ffmpeg: scaled with a Lanczos
// filter from a lossless picture of the same shape, encoded as the
// profile's own settings say, and tagged sRGB.
import { execFile } from "node:child_process";
import fs from "node:fs";
import { promisify } from "node:util";
import type { DeliveryProfile } from "@payroll/marketing-delivery-profiles";
import { SRGB_ICC_BASE64 } from "./picture-icc";
import type { EncodingFacts } from "./picture-types";
import { ffLimit } from "../../../tools/lib/ff-limit.mjs";

const exec = promisify(execFile);
const BIG = { maxBuffer: 1 << 28 };

/** How a profile's picture is encoded, and where that comes from. The
 * pages read for the profiles state no JPEG quality and no chroma
 * layout, so these are the product's judgement, marked so. */
export function encodingOf(p: DeliveryProfile): EncodingFacts {
  const format = p.formats.includes("jpg") ? "jpg" : "png";
  const args = p.encode?.image ?? [];
  const q = Number(args[args.indexOf("-q:v") + 1]);
  const fmt = String(args[args.indexOf("-pix_fmt") + 1] ?? "");
  return { format, quality: Number.isFinite(q) && q > 0 ? q : 2,
    chroma: fmt.includes("444") || fmt === "rgb24" ? "4:4:4" : "4:2:0",
    status: "judgement", basis: "the platform pages read for "
    + `${p.id} state no JPEG quality and no chroma layout; the profile's `
    + "own encoder setting is used (ffmpeg -q:v, 2 is about quality 95)" };
}

/** The scaling filter from a lossless file to a size. */
export const scaleTo = (w: number, h: number) =>
  `scale=${w}:${h}:flags=lanczos+accurate_rnd+full_chroma_int,setsar=1`;

/** The JPEG with the sRGB profile put in after its first segment. */
export function withSrgb(jpeg: Buffer): Buffer {
  const icc = Buffer.from(SRGB_ICC_BASE64, "base64");
  const tag = Buffer.from("ICC_PROFILE\0", "latin1");
  const len = 2 + tag.length + 2 + icc.length;
  const seg = Buffer.concat([Buffer.from([0xff, 0xe2, len >> 8, len & 255]),
    tag, Buffer.from([1, 1]), icc]);
  let at = 2; // after SOI; after a JFIF segment if there is one
  if (jpeg[2] === 0xff && jpeg[3] === 0xe0) at = 4 + jpeg.readUInt16BE(4);
  return Buffer.concat([jpeg.subarray(0, at), seg, jpeg.subarray(at)]);
}

/** Writes `to` from `from` at the size; the quality steps down until
 * the file fits the profile's byte limit. Returns the encoding used. */
export async function encodePicture(p: DeliveryProfile, from: string,
  w: number, h: number, to: string): Promise<EncodingFacts> {
  const e = encodingOf(p);
  const max = p.fileBytes?.max;
  for (let q = e.quality; ; q++) {
    const codec = e.format === "jpg" ? ["-c:v", "mjpeg", "-q:v", String(q),
      "-pix_fmt", e.chroma === "4:2:0" ? "yuvj420p" : "yuvj444p"]
      : ["-c:v", "png", "-pix_fmt", "rgb24"];
    const args = ["-v", "error", "-y", "-i", from, "-vf", scaleTo(w, h),
      "-frames:v", "1", ...codec, to];
    await exec("ffmpeg", args, { ...BIG, ...ffLimit("ffmpeg", args) });
    if (e.format === "jpg") fs.writeFileSync(to,
      withSrgb(fs.readFileSync(to)));
    if (!max || fs.statSync(to).size <= max || q >= 31 || e.format
      === "png") return { ...e, quality: q };
  }
}
