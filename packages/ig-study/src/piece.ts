// Study one post: download, watch, and fill PieceMeasures.
import { mkdirSync } from "node:fs";
import path from "node:path";
import { grey, probe } from "./ff";
import { ahash, laplacianVariance, sharpness } from "./pixels";
import { loudness, look, shotSpans, stills } from "./watch";
import type {
  Dimension, PieceKind, PieceMeasures, Post, Seams, ShotSpan,
} from "./types";

const DIMENSIONS: Dimension[] = ["visual", "transitions", "voice",
  "effects", "animation", "hook", "cover"];
const ARABIC = /[؀-ۿ]/;
export const BLUR_BELOW = 0.12;
export const CLIP_PEAK_DB = -0.1;

export interface PieceStudy {
  post: Post;
  files: string[];
  measures: PieceMeasures;
  /** Stills for the contact sheet, in order. */
  frames: string[];
  hashes: string[];
  shots: { span: ShotSpan; description: string }[];
  text: string;
  faults: string[];
}

/** A folder name for a post id: lower case, so it is a valid file
 * reference for viewer-av. */
export const dirName = (id: string) =>
  id.toLowerCase().replace(/[^a-z0-9_-]/g, "_");

const unjudged = (): Record<Dimension, number> =>
  Object.fromEntries(DIMENSIONS.map((d) => [d, 0])) as
    Record<Dimension, number>;

async function download(post: Post, seams: Seams, dir: string):
Promise<string[]> {
  mkdirSync(dir, { recursive: true });
  const files: string[] = [];
  for (const [i, m] of post.media.entries()) {
    const dest = path.join(dir, `m${i}.${m.type === "video" ? "mp4" : "jpg"}`);
    await seams.fetcher.fetch(m.url, dest);
    files.push(dest);
  }
  return files;
}

async function readText(frames: string[], seams: Seams) {
  const lines: string[] = [];
  let cutOff = false;
  for (const f of frames) {
    const r = await seams.ocr.read(f);
    if (r.text.trim()) lines.push(r.text.trim());
    cutOff = cutOff || r.cutOff;
  }
  return { text: [...new Set(lines)].join(" | "), cutOff };
}

async function stillSet(post: Post, files: string[], seams: Seams):
Promise<PieceStudy> {
  const hashes: string[] = [];
  let sharp = 0;
  for (const f of files) {
    const g = await grey(f, "null", 320, 180, 1);
    if (g[0]) {
      hashes.push(ahash((await grey(f, "null", 8, 8, 1))[0]!));
      sharp += sharpness(laplacianVariance(g[0], 320, 180)) / files.length;
    }
  }
  const p = await probe(files[0]!);
  const ocr = await readText(files, seams);
  const kind: PieceKind = post.kind === "carousel" ? "carousel" : "picture";
  const faults = [sharp < BLUR_BELOW ? "blur" : "",
    ocr.cutOff ? "text cut off" : ""].filter(Boolean);
  return { post, files, frames: files, hashes, text: ocr.text, faults,
    shots: files.map((_, i) => ({ span: { index: i, startS: 0, endS: 0 },
      description: "" })),
    measures: { kind, durationS: null, width: p.width, height: p.height,
      shots: files.length, cutsPerMin: null, transitionKinds: [],
      voice: "none", music: false, lufs: null,
      textOnScreen: ocr.text !== "", arabicText: ARABIC.test(ocr.text),
      hookChangeBy2s: false, sharpness: sharp, motion: 0, effects: [],
      judged: unjudged() } };
}

async function videoPiece(post: Post, file: string, seams: Seams,
  dir: string): Promise<PieceStudy> {
  const p = await probe(file);
  const dur = p.durationS ?? 0;
  const shots = await shotSpans(file, dur);
  const fr = await stills(file, shots, dur, dir);
  const lk = await look(file, shots);
  const snd = p.hasAudio ? await loudness(file) : { lufs: null,
    peakDb: null };
  const aud = p.hasAudio ? await seams.audio.read(file)
    : { voice: "none" as const, music: false, changeBy2s: false };
  const ocr = await readText([...fr.shot, ...fr.hook], seams);
  const said = await seams.describer.describe(file, shots, fr.shot);
  const kind: PieceKind = aud.voice === "none" && ocr.text !== ""
    ? "motion" : "reel";
  const faults = [lk.sharpness < BLUR_BELOW ? "blur" : "",
    (snd.peakDb ?? -99) >= CLIP_PEAK_DB ? "clipped audio" : "",
    ocr.cutOff ? "text cut off" : ""].filter(Boolean);
  return { post, files: [file], frames: fr.shot, hashes: fr.hashes,
    text: ocr.text, faults,
    shots: shots.map((s, i) => ({ span: s, description: said[i] ?? "" })),
    measures: { kind, durationS: dur, width: p.width, height: p.height,
      shots: shots.length,
      cutsPerMin: dur > 0 ? ((shots.length - 1) / dur) * 60 : null,
      transitionKinds: shots.length > 1 ? ["cut"] : [],
      voice: aud.voice, music: aud.music, lufs: snd.lufs,
      textOnScreen: ocr.text !== "", arabicText: ARABIC.test(ocr.text),
      hookChangeBy2s: lk.hookChanged || aud.changeBy2s,
      sharpness: lk.sharpness, motion: lk.motion, effects: [],
      judged: unjudged() } };
}

export async function studyPiece(post: Post, seams: Seams, dir: string):
Promise<PieceStudy> {
  const files = await download(post, seams, path.join(dir, "media"));
  if (files.length === 0) throw new Error(`post ${post.id} has no media`);
  return post.kind === "video"
    ? videoPiece(post, files[0]!, seams, path.join(dir, "frames"))
    : stillSet(post, files, seams);
}
