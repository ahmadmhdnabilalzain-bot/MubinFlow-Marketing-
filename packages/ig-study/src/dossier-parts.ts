// Pieces of a dossier that need no describer: fingerprints, stills at
// the fixed marks, results against the account's median, hashtags.
import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { frameAt } from "./ff";
import type { FileRef, Ratio, Still } from "./dossier-types";
import type { Post } from "./types";

export const MARKS = [0, 0.5, 1, 2];

export const sha256 = (bytes: Uint8Array | string) =>
  createHash("sha256").update(bytes).digest("hex");

export function fileRef(file: string): FileRef {
  return { path: file, sha256: sha256(readFileSync(file)),
    bytes: statSync(file).size };
}

/** One fingerprint for a piece: the hash of its files' hashes. */
export const fingerprint = (files: FileRef[]) =>
  files.length === 1 ? files[0]!.sha256
    : sha256(files.map((f) => f.sha256).join(":"));

/** First frame, each shot, and the 0.5 s, 1 s and 2 s marks. */
export async function videoStills(file: string, shotFrames: string[],
  starts: number[], durationS: number, dir: string): Promise<Still[]> {
  mkdirSync(dir, { recursive: true });
  const out: Still[] = shotFrames.map((p, i) =>
    ({ path: p, t: starts[i] ?? 0, label: `shot ${i + 1}` }));
  const last = Math.max(0, durationS - 0.1);
  for (const t of MARKS) {
    const dest = path.join(dir, `mark-${t}.png`);
    await frameAt(file, Math.min(last, t), dest);
    out.push({ path: dest, t, label: t === 0 ? "first frame" : `${t} s` });
  }
  return out;
}

export function imageStills(files: string[]): Still[] {
  return files.map((p, i) => ({ path: p, t: 0,
    label: i === 0 ? "first frame" : `slide ${i + 1}` }));
}

export function median(xs: number[]): number | null {
  if (xs.length === 0) return null;
  const s = [...xs].sort((a, b) => a - b);
  const h = s.length >> 1;
  return s.length % 2 ? s[h]! : (s[h - 1]! + s[h]!) / 2;
}

export interface Medians { likes: number | null; comments: number | null;
  views: number | null }

const known = (xs: (number | null)[]) =>
  xs.filter((x): x is number => x !== null);

export function accountMedians(posts: Post[]): Medians {
  return { likes: median(known(posts.map((p) => p.likes))),
    comments: median(known(posts.map((p) => p.comments))),
    views: median(known(posts.map((p) => p.views))) };
}

export function ratio(v: number | null, med: number | null): Ratio {
  return { value: v, vsMedian: v === null || med === null || med === 0
    ? null : Math.round(v / med * 100) / 100 };
}

const TAG = /#([\p{L}\p{N}_]+)/gu;
export const hashtagsOf = (caption: string) =>
  [...caption.matchAll(TAG)].map((m) => m[1]!);
