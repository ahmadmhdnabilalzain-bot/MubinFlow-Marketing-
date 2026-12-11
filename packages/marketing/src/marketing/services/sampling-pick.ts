// Reviewer sampling: which pieces a reviewer checks in bulk. Pieces
// of high risk are always checked; the rest are drawn at random at a
// stated rate, with a seed so a draw can be repeated. Own rule of the
// lead's brief (code-build-6, CB51); no outside source.

/** What is known of a piece before a reviewer looks at it. */
export type SamplingPiece = {
  id: string;
  /** The piece carries Arabic text. */
  arabic?: boolean;
  /** The piece makes a claim a regulator or the law cares about. */
  claim?: boolean;
  /** The piece is paid media or is posted under a brand. */
  public?: boolean;
  /** Attempts made so far; more than one means a redo. */
  attempts?: number;
  /** The viewer found a problem with a file of the piece. */
  problemSeen?: boolean;
  /** The client or the agent is new to us. */
  firstOfKind?: boolean;
};

export type SamplingLevel = "high" | "medium" | "low";

export type SamplingChoice = {
  id: string; level: SamplingLevel; score: number;
  why: string[]; reason: "risk" | "random";
};

export type SamplingPlan = {
  /** Share of the non-high pieces drawn at random, 0 to 1. */
  rate: number;
  /** Fewest random draws, when any piece is left to draw from. */
  floor: number;
  seed: number;
};

export const SAMPLING_DEFAULT: SamplingPlan =
  { rate: 0.1, floor: 1, seed: 1 };

const WEIGHTS: ReadonlyArray<readonly [keyof SamplingPiece, number,
  string]> = [
  ["claim", 3, "makes a claim"], ["arabic", 2, "carries Arabic"],
  ["problemSeen", 3, "the viewer saw a problem"],
  ["public", 1, "goes out under a brand"],
  ["firstOfKind", 1, "first of its kind"],
];

/** The risk of one piece: a score, a level and the reasons. */
export function samplingRisk(p: SamplingPiece):
  { score: number; level: SamplingLevel; why: string[] } {
  let score = 0;
  const why: string[] = [];
  for (const [k, w, text] of WEIGHTS) {
    if (p[k]) { score += w; why.push(text); }
  }
  if ((p.attempts ?? 1) > 1) { score += 2; why.push("was redone"); }
  const level = score >= 4 ? "high" : score >= 2 ? "medium" : "low";
  return { score, level, why };
}

/** A small seeded generator (mulberry32): same seed, same draw. */
export function samplingRandom(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function clampPlan(plan: SamplingPlan): SamplingPlan {
  const rate = Number.isFinite(plan.rate)
    ? Math.min(1, Math.max(0, plan.rate)) : 0;
  const floor = Math.max(0, Math.floor(plan.floor) || 0);
  return { rate, floor, seed: plan.seed };
}

/** The pieces to check: every high-risk piece, then a seeded random
 * draw from the rest (at least `floor`, about `rate` of them). A piece
 * is named once; the order is high risk first, then the draw order. */
export function samplingPick(pieces: readonly SamplingPiece[],
  plan: SamplingPlan = SAMPLING_DEFAULT): SamplingChoice[] {
  const p = clampPlan(plan);
  const seen = new Set<string>();
  const scored = pieces.filter((x) => !seen.has(x.id) && seen.add(x.id))
    .map((x) => ({ id: x.id, ...samplingRisk(x) }));
  const high = scored.filter((s) => s.level === "high")
    .sort((a, b) => b.score - a.score || a.id.localeCompare(b.id))
    .map((s) => ({ ...s, reason: "risk" as const }));
  const rest = scored.filter((s) => s.level !== "high")
    .sort((a, b) => a.id.localeCompare(b.id));
  const want = rest.length === 0 ? 0
    : Math.min(rest.length, Math.max(p.floor, Math.ceil(rest.length * p.rate)));
  const next = samplingRandom(p.seed);
  const pool = [...rest];
  const drawn: SamplingChoice[] = [];
  while (drawn.length < want) {
    const [s] = pool.splice(Math.floor(next() * pool.length), 1);
    drawn.push({ ...s!, reason: "random" });
  }
  return [...high, ...drawn];
}
