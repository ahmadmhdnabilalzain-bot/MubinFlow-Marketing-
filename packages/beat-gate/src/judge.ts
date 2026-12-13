// The judge: two pieces, blind, on one dimension. Two adapters. The
// recorded one answers from a table (tests); the live one asks the
// viewer to compare the files and the dossier stills, and is off
// unless the host switches it on and passes the provider seams.
import { askCompare, type CompareOptions, type PriceRecord, type Seams }
  from "@payroll/marketing-viewer-av";
import type { Dimension, Evidence, Judge, Pick, Piece } from "./types";

/** What each dimension means when the viewer is asked about it. */
export const FOCUS: Record<Dimension, string> = {
  visual: "the picture: composition, light, colour, polish and "
    + "sharpness of what is shown",
  transitions: "how it moves from one shot to the next: the craft "
    + "and variety of the cuts and transitions",
  voice: "the voice: how natural, clear and fitting it sounds, and "
    + "the delivery",
  effects: "the effects: how well the visual and sound effects are "
    + "made and how well they serve the piece",
  animation: "the animation: how smooth, purposeful and well made "
    + "the movement is",
  hook: "the hook: how strongly the first two seconds make a "
    + "viewer stay",
  cover: "the cover: how well the cover image makes a viewer stop "
    + "and open the post",
};

const name = (e: Evidence) => e.files[0] ?? e.stills[0] ?? "";

/** The key of a recorded answer: first file, second file, dimension. */
export const pairKey = (first: Evidence, second: Evidence,
  d: Dimension): string => `${name(first)}>${name(second)}:${d}`;

/** A judge that answers from a table, and keeps what it was asked. */
export function recordedJudge(table: Record<string, Pick>):
Judge & { asked: string[] } {
  const asked: string[] = [];
  return { asked, async compare(first: Piece, second: Piece,
    d: Dimension) {
    const k = pairKey(first.evidence, second.evidence, d);
    asked.push(k);
    const v = table[k];
    if (v === undefined) throw new Error(`no recording for ${k}`);
    return v;
  } };
}

export interface LiveJudgeConfig {
  /** Off unless true: the judge then refuses every call. */
  on: boolean;
  seams: Seams;
  options?: CompareOptions;
  /** Told the price of every call, for the account's cost record. */
  onPrice?: (p: PriceRecord, d: Dimension) => void;
}

/** The live judge. Off by default. First is shown as A, second as B. */
export function liveJudge(c: LiveJudgeConfig): Judge {
  return { async compare(first, second, d) {
    if (!c.on) throw new Error("the live judge is off");
    const r = await askCompare(first.evidence, second.evidence,
      FOCUS[d], c.seams, c.options);
    if (!r.ok) throw new Error(r.why);
    for (const p of r.prices) c.onPrice?.(p, d);
    return r.winner === "A" ? "first" : r.winner === "B" ? "second"
      : "tie";
  } };
}
