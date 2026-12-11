import type { Span, Word } from "./schema";

export type CutOptions = {
  /** Silence kept before speech starts (seconds). */
  lead?: number;
  /** Silence kept after a word ends, so no ending is clipped. */
  tail?: number;
  /** Silence shorter than this is left alone. */
  minGap?: number;
};

export type CutPlan = {
  keep: Span[];
  removed: number;
  kept: number;
};

/** Which parts of a clip to keep. A speech span from the voice detector
 * is widened to take in every word that touches it, then given a lead
 * and a tail, so a cut never lands inside a word or on its ending. */
export function planCuts(
  spans: Span[], words: Word[], duration: number, opts: CutOptions = {},
): CutPlan {
  const lead = opts.lead ?? 0.12;
  const tail = opts.tail ?? 0.25;
  const minGap = opts.minGap ?? 0.6;
  const merged = widen(spans, words)
    .map((s) => ({
      start: Math.max(0, s.start - lead),
      end: Math.min(duration, s.end + tail),
    }))
    .sort((a, b) => a.start - b.start);
  const keep: Span[] = [];
  for (const s of merged) {
    const prev = keep[keep.length - 1];
    if (prev && s.start - prev.end < minGap) {
      prev.end = Math.max(prev.end, s.end);
    } else keep.push({ ...s });
  }
  const kept = keep.reduce((n, s) => n + (s.end - s.start), 0);
  return { keep, kept: round(kept), removed: round(duration - kept) };
}

function widen(spans: Span[], words: Word[]): Span[] {
  const out = spans.map((s) => ({ ...s }));
  for (const w of words) {
    const hit = out.find((s) => w.start < s.end && w.end > s.start);
    if (hit) {
      hit.start = Math.min(hit.start, w.start);
      hit.end = Math.max(hit.end, w.end);
    } else if (w.end > w.start) out.push({ start: w.start, end: w.end });
  }
  return out;
}

function round(n: number): number {
  return Math.round(n * 1000) / 1000;
}
