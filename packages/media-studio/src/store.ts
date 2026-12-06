// Frames, the contact sheet and the file are stored through Files and
// returned by reference, never as bytes.
import fs from "node:fs";
import path from "node:path";
import {
  MARKETING_RENDER_LIMITS, type MarketingRenderOutput,
} from "@payroll/contract";
import {
  marketingOk, marketingRefuse, marketingFileLimit,
  type MarketingFiles, type MarketingFilePurposeId,
} from "@payroll/marketing/marketing";
import { frameAt, sheet } from "./ff";

type Put = { purpose: MarketingFilePurposeId; extension: string };

/** Stores one file from disk, if it is no larger than `max`. */
export async function putFile(files: MarketingFiles, client: string,
  file: string, how: Put, max: number) {
  const size = fs.statSync(file).size;
  const most = Math.min(max, marketingFileLimit(how.purpose));
  if (size > most) {
    return marketingRefuse("render-refused", `the file is ${size} bytes; `
      + `the store takes at most ${most}`);
  }
  const read = fs.readFileSync(file);
  // A view over the buffer read: a film's bytes are not copied again.
  const r = await files.put(client, { ...how,
    bytes: new Uint8Array(read.buffer, read.byteOffset, read.length) });
  return r.ok ? marketingOk({ ref: r.ref })
    : marketingRefuse("render-refused", `the file was not kept: ${r.message}`);
}

/** Times to look at in a film: the first, the last and those between,
 * at most `n`. */
export function sampleTimes(seconds: number, n: number,
  fps: number): number[] {
  const k = Math.max(1, Math.min(n, MARKETING_RENDER_LIMITS.maxStills));
  const end = Math.max(0, seconds - 1.5 / Math.max(1, fps));
  return k === 1 ? [0] : Array.from({ length: k }, (_, j) =>
    Math.round(end * j / (k - 1) * 1000) / 1000);
}

/** Pulls frames out of a film into the folder, with their times. */
export async function framesOfFilm(film: string, seconds: number,
  fps: number, n: number, dir: string) {
  fs.mkdirSync(dir, { recursive: true });
  const out: { path: string; atMs: number }[] = [];
  for (const t of sampleTimes(seconds, n, fps)) {
    const f = path.join(dir, `f-${String(out.length).padStart(2, "0")}.png`);
    fs.writeFileSync(f, await frameAt(film, t));
    out.push({ path: f, atMs: Math.round(t * 1000) });
  }
  return out;
}

/** Stores frames, a contact sheet and a film; the output record. */
export async function storeAll(files: MarketingFiles, client: string,
  made: { frames: { path: string; atMs: number }[]; film?: string },
  work: string, max: number) {
  const frames: MarketingRenderOutput["frames"] = [];
  for (const f of made.frames) {
    const r = await putFile(files, client, f.path,
      { purpose: "media", extension: "png" }, max);
    if (!r.ok) return r;
    frames.push({ ref: r.ref, atMs: f.atMs });
  }
  const out: Omit<MarketingRenderOutput, "measures"> = { frames };
  if (made.frames.length > 0) {
    const s = path.join(work, "contact.jpg");
    await sheet(made.frames.map((f) => f.path), s);
    const r = await putFile(files, client, s,
      { purpose: "media", extension: "jpg" }, max);
    if (!r.ok) return r;
    out.contactSheet = r.ref;
  }
  if (made.film) {
    const r = await putFile(files, client, made.film,
      { purpose: "media", extension: "mp4" }, max);
    if (!r.ok) return r;
    out.file = r.ref;
  }
  return marketingOk({ stored: out });
}
