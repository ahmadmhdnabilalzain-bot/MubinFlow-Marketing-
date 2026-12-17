// A recorded judge and recorded reference dossiers for the beat gate:
// no model judges anything. The judge prefers the higher score; our
// piece's scores are set by the test (or by the recorded run).
import type { Comparison, Dimension, PieceKind, PieceMeasures, Sample }
  from "@payroll/marketing-beat-gate";
import type { GateJudge } from "./types";

const DIMS: Dimension[] = ["visual", "transitions", "voice", "effects",
  "animation", "hook", "cover"];

const scores = (n: number) => Object.fromEntries(DIMS.map((d) =>
  [d, n])) as Record<Dimension, number>;

export function recordedJudge(ours: number | Partial<Record<Dimension,
  number>>): GateJudge {
  const mine = typeof ours === "number" ? scores(ours)
    : { ...scores(0), ...ours };
  return {
    compare: async (a, b, d) => {
      const x = a.measures.judged[d], y = b.measures.judged[d];
      return x > y ? "first" : x < y ? "second" : "tie";
    },
    score: () => mine,
  };
}

function sample(id: string, owner: string, kind: PieceKind, score: number,
  w: number, h: number): Sample {
  const still = kind === "carousel" || kind === "picture"
    || kind === "story";
  const m: PieceMeasures = { kind, durationS: still ? null : 30, width: w,
    height: h, shots: 5, cutsPerMin: still ? null : 20,
    transitionKinds: ["cut"], voice: still ? "none" : "synthetic",
    music: !still, lufs: still ? null : -12, textOnScreen: true,
    arabicText: false, hookChangeBy2s: true, sharpness: 5, motion: 0.5,
    effects: [], judged: scores(score) };
  return { id, owner, measures: m, evidence: { files: [], stills: [] } };
}

/** Recorded dossiers: the client scores 4 to 5, five rivals 6 to 8. */
export function recordedRefs(kind: PieceKind, w: number, h: number):
Comparison {
  const rivals = [6, 7, 8, 6, 7].map((s, i) => ({ name: `rival-${i + 1}`,
    pieces: [sample(`r${i}-a`, `rival-${i + 1}`, kind, s, w, h),
      sample(`r${i}-b`, `rival-${i + 1}`, kind, s - 1, w, h)] }));
  return { client: [sample("c1", "client", kind, 5, w, h),
    sample("c2", "client", kind, 4, w, h)], rivals };
}
