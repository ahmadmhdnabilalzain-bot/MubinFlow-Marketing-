// What the account does: rhythm, mix, repetition, dull posts, faults
// and gaps. Pure functions of the studied pieces.
import { hamming } from "./pixels";
import type { PieceStudy } from "./piece";
import type { PieceKind } from "./types";

const KINDS: PieceKind[] = ["reel", "motion", "carousel", "picture"];
export const OVERUSE_SHARE = 1 / 3;
export const DULL_MOTION = 0.05;
export const NEAR_HASH_BITS = 6;
export const NEAR_CAPTION = 0.7;

export interface Rhythm {
  posts: number; spanDays: number; perWeek: number;
  meanGapDays: number; longestGapDays: number; last90Days: number;
  byWeekday: number[];
}
export interface Repeat { a: string; b: string; why: "frames" | "caption";
  score: number }
export interface Findings {
  rhythm: Rhythm;
  mix: Record<PieceKind, { count: number; share: number }>;
  overused: PieceKind[];
  repeats: Repeat[];
  dull: string[];
  faults: { id: string; faults: string[] }[];
  gaps: { kinds: PieceKind[]; topics: string[]; other: string[] };
}

const DAY = 86_400_000;

export function rhythm(ps: PieceStudy[], now: Date): Rhythm {
  const t = ps.map((p) => Date.parse(p.post.takenAt)).sort((a, b) => a - b);
  const byWeekday = [0, 0, 0, 0, 0, 0, 0];
  for (const x of t) byWeekday[new Date(x).getUTCDay()]! += 1;
  const last90Days = t.filter((x) => now.getTime() - x <= 90 * DAY).length;
  if (t.length < 2) return { posts: t.length, spanDays: 0, perWeek: 0,
    meanGapDays: 0, longestGapDays: 0, byWeekday, last90Days };
  const gaps = t.slice(1).map((x, i) => (x - t[i]!) / DAY);
  const span = (t[t.length - 1]! - t[0]!) / DAY;
  return { posts: t.length, spanDays: span,
    perWeek: span > 0 ? (t.length / span) * 7 : 0,
    meanGapDays: gaps.reduce((a, b) => a + b, 0) / gaps.length,
    longestGapDays: Math.max(...gaps), byWeekday, last90Days };
}

export function mix(ps: PieceStudy[]) {
  const out = {} as Findings["mix"];
  for (const k of KINDS) {
    const count = ps.filter((p) => p.measures.kind === k).length;
    out[k] = { count, share: ps.length ? count / ps.length : 0 };
  }
  return out;
}

const words = (s: string) => new Set(s.toLowerCase()
  .replace(/[^\p{L}\p{N}\s]/gu, " ").split(/\s+/).filter((w) => w.length > 2));

export function captionSimilarity(a: string, b: string): number {
  const x = words(a);
  const y = words(b);
  if (x.size === 0 || y.size === 0) return 0;
  let both = 0;
  for (const w of x) if (y.has(w)) both += 1;
  return both / (x.size + y.size - both);
}

function sameFrames(a: string[], b: string[]): number {
  if (a.length === 0 || b.length === 0) return 0;
  const [s, l] = a.length <= b.length ? [a, b] : [b, a];
  const hit = s.filter((h) => l.some((o) => hamming(h, o) <= NEAR_HASH_BITS));
  return hit.length / s.length;
}

export function repeats(ps: PieceStudy[]): Repeat[] {
  const out: Repeat[] = [];
  for (let i = 0; i < ps.length; i++) {
    for (let j = i + 1; j < ps.length; j++) {
      const a = ps[i]!;
      const b = ps[j]!;
      const f = sameFrames(a.hashes, b.hashes);
      const c = captionSimilarity(a.post.caption, b.post.caption);
      if (f >= 0.8) out.push({ a: a.post.id, b: b.post.id, why: "frames",
        score: f });
      else if (c >= NEAR_CAPTION) out.push({ a: a.post.id, b: b.post.id,
        why: "caption", score: c });
    }
  }
  return out;
}

export function isDull(p: PieceStudy): boolean {
  const m = p.measures;
  return (m.kind === "reel" || m.kind === "motion")
    && m.motion < DULL_MOTION && !m.hookChangeBy2s && m.voice === "none"
    && !m.textOnScreen;
}

export function gaps(ps: PieceStudy[], topics: string[]) {
  const m = mix(ps);
  const caps = ps.map((p) => p.post.caption.toLowerCase()).join("\n");
  const other: string[] = [];
  if (!ps.some((p) => p.measures.voice === "human")) other.push("no voice");
  if (!ps.some((p) => p.measures.arabicText)) other.push("no Arabic text");
  if (!ps.some((p) => p.measures.music)) other.push("no music");
  return { kinds: KINDS.filter((k) => m[k].count === 0),
    topics: topics.filter((t) => !caps.includes(t.toLowerCase())), other };
}

export function findings(ps: PieceStudy[], topics: string[], now: Date):
Findings {
  const m = mix(ps);
  return { rhythm: rhythm(ps, now), mix: m,
    overused: KINDS.filter((k) => m[k].share > OVERUSE_SHARE),
    repeats: repeats(ps),
    dull: ps.filter(isDull).map((p) => p.post.id),
    faults: ps.filter((p) => p.faults.length > 0)
      .map((p) => ({ id: p.post.id, faults: p.faults })),
    gaps: gaps(ps, topics) };
}
