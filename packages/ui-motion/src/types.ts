// Types of the motion UI pieces: plain HTML and CSS, no script.
export type PieceId =
  | "loader-dots" | "loader-bar" | "loader-ring" | "thinking"
  | "assistant-pill" | "orb" | "glow-card" | "chart-bars";

export type Lang = "en" | "ar";

export interface PieceOptions {
  lang?: Lang;
  /** Replaces the default words of the piece (already in `lang`). */
  label?: string;
  /** A CSS colour for the accent; default is a calm blue. */
  accent?: string;
  /** Bar heights for chart-bars, 0 to 100 each. */
  values?: number[];
  /** Bar names for chart-bars, one per value. */
  names?: string[];
  /** Forces the end state (as the reduced-motion setting does). */
  still?: boolean;
}

export interface Piece {
  id: PieceId;
  lang: Lang;
  /** The markup: one root element with the class `mfu`. */
  html: string;
  /** The styles of this piece alone (shared base included). */
  css: string;
  /** CSS properties its keyframes animate (transform and opacity only). */
  animates: string[];
}

export interface CatalogueRow {
  id: PieceId;
  group: "loaders" | "thinking" | "assistant" | "orbs" | "cards" | "charts";
  title: Record<Lang, string>;
}
