// Shared shapes (round 63 brief): copied exactly; round 64 joins them.
export type PieceKind = "reel" | "motion" | "carousel" | "picture";

export type Dimension = "visual" | "transitions" | "voice" |
  "effects" | "animation" | "hook" | "cover";

/** What one post or reel is, measured. */
export interface PieceMeasures {
  kind: PieceKind;
  durationS: number | null;
  width: number; height: number;
  shots: number;
  cutsPerMin: number | null;
  transitionKinds: string[];
  voice: "human" | "synthetic" | "none";
  music: boolean;
  lufs: number | null;
  textOnScreen: boolean;
  arabicText: boolean;
  hookChangeBy2s: boolean;
  sharpness: number;
  motion: number;
  effects: string[];
  judged: Record<Dimension, number>;
}

/** A measured piece with an id and whose it is. */
export interface Sample {
  id: string;
  owner: string;
  measures: PieceMeasures;
}

export interface Comparison {
  client: Sample[];
  rivals: { name: string; pieces: Sample[] }[];
}

/** Blind: the judge never learns which piece is ours. */
export type Pick = "first" | "second" | "tie";

export interface Judge {
  compare(first: PieceMeasures, second: PieceMeasures,
    dimension: Dimension): Pick;
}

/** The network's best upload size, from delivery-profiles. */
export interface Size { w: number; h: number }

export interface GateOptions {
  /** Exactly this size passes; below fails; above is not rewarded. */
  deliver: Size;
  /** Rivals that must have data (default 5, step 2 of the workflow). */
  minRivals?: number;
}

export interface DimensionResult {
  dimension: Dimension;
  pass: boolean;
  bar: number;
  ours: number;
  setBy: string;
  /** Pairwise wins in each order, true when ours won. */
  wonFirst: boolean;
  wonSecond: boolean;
  fix: string | null;
}

export interface TechnicalResult {
  measure: "sharpness" | "loudness" | "size";
  pass: boolean;
  ours: number | null;
  needed: string;
  fix: string | null;
}

export interface GateResult {
  pass: boolean;
  kind: PieceKind;
  /** Why the gate could not run; set means pass is false. */
  cannotPass: string | null;
  dimensions: DimensionResult[];
  technical: TechnicalResult[];
}
