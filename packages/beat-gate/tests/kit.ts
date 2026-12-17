import type { Comparison, Dimension, Judge, Piece, PieceKind,
  PieceMeasures, Sample } from "../src";

const DIMS: Dimension[] = ["visual", "transitions", "voice", "effects",
  "animation", "hook", "cover"];

export function measures(kind: PieceKind, score: number,
  over: Partial<PieceMeasures> = {}): PieceMeasures {
  const judged = Object.fromEntries(DIMS.map((d) => [d, score])) as
    Record<Dimension, number>;
  const still = kind === "carousel" || kind === "picture"
    || kind === "story";
  return { kind, durationS: still ? null : 30, width: 1080,
    height: 1920, shots: 5, cutsPerMin: still ? null : 20,
    transitionKinds: ["cut"], voice: still ? "none" : "synthetic",
    music: !still, lufs: still ? null : -12, textOnScreen: true,
    arabicText: false, hookChangeBy2s: true, sharpness: 0.5,
    motion: 0.5, effects: [], judged, ...over };
}

/** Evidence is named by the piece, so a recording can key on it. */
export const piece = (id: string, m: PieceMeasures): Piece =>
  ({ measures: m, evidence: { files: [`${id}.mp4`],
    stills: [`${id}-1.jpg`, `${id}-2.jpg`] } });

/** Our piece, as the gate takes it. */
export const ours = (kind: PieceKind, score: number,
  over: Partial<PieceMeasures> = {}): Piece =>
  piece("ours", measures(kind, score, over));

export const sample = (id: string, owner: string, kind: PieceKind,
  score: number, over: Partial<PieceMeasures> = {}): Sample =>
  ({ id, owner, ...piece(id, measures(kind, score, over)) });

/** Client scores 5; five rivals score 6 to 8 (top piece 8). */
export function field(kind: PieceKind): Comparison {
  const rivals = [6, 7, 8, 6, 7].map((s, i) => ({ name: `r${i}`,
    pieces: [sample(`r${i}-a`, `r${i}`, kind, s),
      sample(`r${i}-b`, `r${i}`, kind, s - 1)] }));
  return { client: [sample("c1", "client", kind, 5),
    sample("c2", "client", kind, 4)], rivals };
}

/** A judge that prefers the higher score in the given dimension. */
export const byScore: Judge = {
  compare: async (a, b, d) => a.measures.judged[d] > b.measures.judged[d]
    ? "first" : a.measures.judged[d] < b.measures.judged[d] ? "second"
      : "tie",
};
