// A tool's pictures, from file references to images the runner shows:
// each is read from the client's files, kept within the limits, written
// once into the run folder and listed as `{path, mediaType}`. What is
// not shown is told, by reference and with the reason: nothing is
// dropped without a word.
import { mkdir, stat, writeFile } from "node:fs/promises";
import { basename, join } from "node:path";
import type { MarketingFiles } from "@payroll/marketing/marketing";
import { typeOf, type Source } from "./collect";
import { sizeOf } from "./dims";
import { LIMITS, type Limits } from "./limits";
import { ffmpegScaler, type Scaler } from "./scale";

export type Image = { path: string; mediaType: string };
export type Left = { ref: string; reason: string };
export type Report = { shown: number; byReference: Left[];
  problems: Left[]; limits: { maxImages: number; maxLongEdge: number } };
export type Options = { limits?: Partial<Limits>; scale?: Scaler };

const safe = (s: string) => s.replace(/[^A-Za-z0-9._-]/g, "_");

type Ctx = { files: MarketingFiles; dir: string; client: string;
  lim: Limits; scale: Scaler };

/** One picture, shrunk to the long edge if need be; the bytes written
 * to `path`, or why it cannot be shown. */
async function prepare(c: Ctx, s: Source, type: string, path: string):
  Promise<{ ok: true; bytes: number } | { ok: false; reason: string }> {
  const got = await c.files.read(c.client, s.ref);
  if (!got.ok) return { ok: false, reason: "the file is missing: "
    + got.message };
  await writeFile(path, got.bytes);
  const size = sizeOf(got.bytes);
  const big = size && Math.max(size.width, size.height) > c.lim.maxLongEdge;
  if (big && !(await c.scale(path, c.lim.maxLongEdge))) {
    return { ok: false, reason: "the picture could not be scaled down" };
  }
  const bytes = (await stat(path)).size;
  return bytes > c.lim.maxBytes ? { ok: false, reason: `the picture is `
    + `${bytes} bytes, over the ${c.lim.maxBytes} allowed` }
    : { ok: true, bytes };
}

/** The images of a list of sources, and the report of what was left. */
export async function convert(files: MarketingFiles, folder: string,
  client: string, sources: Source[], o: Options = {}):
  Promise<{ images: Image[]; report: Report }> {
  const lim: Limits = { ...LIMITS, ...o.limits };
  const dir = join(folder, "pictures", safe(client));
  await mkdir(dir, { recursive: true });
  const c: Ctx = { files, dir, client, lim, scale: o.scale ?? ffmpegScaler };
  const images: Image[] = [], byReference: Left[] = [], problems: Left[] = [];
  let total = 0;
  for (const s of sources) {
    const type = typeOf(s.name ?? s.ref);
    if (!type) {
      if (s.strict) problems.push({ ref: s.ref, reason: "not a picture "
        + "type the model can see" });
      continue;
    }
    if (images.length >= lim.maxImages) {
      byReference.push({ ref: s.ref, reason: `over the ${lim.maxImages} `
        + "pictures one call shows" });
      continue;
    }
    const path = join(dir, safe(basename(s.ref)));
    const r = await prepare(c, s, type, path);
    if (!r.ok) { problems.push({ ref: s.ref, reason: r.reason }); continue; }
    if (total + r.bytes > lim.maxTotalBytes) {
      byReference.push({ ref: s.ref, reason: "over the bytes one call "
        + "shows" });
      continue;
    }
    total += r.bytes;
    images.push({ path, mediaType: type });
  }
  return { images, report: { shown: images.length, byReference, problems,
    limits: { maxImages: lim.maxImages, maxLongEdge: lim.maxLongEdge } } };
}
