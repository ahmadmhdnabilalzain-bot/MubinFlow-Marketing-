import type { CSSProperties } from "react";
import type { Kind } from "../bank/make";
import { BW } from "../bank/words";

/** A working indicator drawn in CSS: nine marks, each look uses a few. */
export const LOADER: Kind = {
  family: "loader-looks",
  props: ["label*|string|says what is loading",
    "size|string|small, medium or large"],
  tune: ["label", "size"],
  keyboard: ["Not interactive; read out as a status"],
  motion: "the mark loops; still, and shown whole, when motion is "
    + "reduced",
  render: (cls, l) => (
    <span role="status" className={`mfb-ld ${cls}`}>
      <span className="mfb-ld-art" aria-hidden="true">
        {Array.from({ length: 9 }, (_, i) => <i key={i} />)}
      </span>
      <span className="mf-sr">{BW[l]!.load}</span>
    </span>),
};

const WORDS: Record<string, string[]> = {
  en: ["Words", "that", "arrive", "with", "care"],
  ar: ["كلمات", "تصل", "بعناية", "وهدوء"],
};

/** A line of words with a motion look; words, never letters, so the
 * Arabic joins are kept. */
export const TEXT: Kind = {
  family: "word-motion",
  props: ["text*|string|the line", "once|boolean|play once on arrival"],
  tune: ["text"],
  keyboard: ["Not interactive; the words are plain text"],
  motion: "the words arrive on load; still when motion is reduced",
  render: (cls, l) => (
    <p className={`mfb-tx ${cls}`}>
      {WORDS[l]!.map((w, i) => (
        <span key={w} style={{ "--i": i } as CSSProperties}>{w}</span>))}
    </p>),
};
