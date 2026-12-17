import type { Dimension, PieceMeasures, PieceKind } from "./types";

const BASE: Dimension[] = ["visual", "hook", "cover"];

/** Dimensions that count for this piece; a still has no voice. */
export function applies(kind: PieceKind, ours: PieceMeasures)
  : Dimension[] {
  switch (kind) {
    case "reel":
      return [...BASE, "transitions", "voice", "effects", "animation"];
    case "motion": {
      const d: Dimension[] = [...BASE, "transitions", "effects",
        "animation"];
      return ours.voice === "none" ? d : [...d, "voice"];
    }
    case "carousel":
    case "picture":
    case "story":
      return BASE;
  }
}

/** Kinds that carry sound, so loudness is checked. */
export function hasSound(kind: PieceKind, m: PieceMeasures): boolean {
  return (kind === "reel" || kind === "motion")
    && (m.voice !== "none" || m.music);
}
