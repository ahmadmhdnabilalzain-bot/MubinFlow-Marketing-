// The MubinFlow palette as cursor colours: main, accent, detail.
export const INK = "#10151c";
export const BLUE = "#2b3fff";
export const SKY = "#7d8cff";
export const MARK = "#f7c948";
export const PAPER = "#f4f6f8";
export const CREAM = "#f6efe0";
export const CORAL = "#ff6b4a";
export const LILAC = "#b9a6ff";
export const MINT = "#4fd1a5";

export type Trio = readonly [string, string, string];
export const ON_LIGHT: Trio = [INK, BLUE, MARK];
export const ON_DARK: Trio = [PAPER, MARK, SKY];
export const WARM: Trio = [CREAM, CORAL, MARK];
export const COOL: Trio = [PAPER, SKY, LILAC];
export const GREEN: Trio = [PAPER, MINT, MARK];
/** Smoke: cream, amber, grey. */
export const SMOKE: Trio = ["#f6f3ee", "#ffb547", "#b4b8bf"];
/** Ghost: paper, glow gold, warm streak. */
export const GHOSTLY: Trio = [PAPER, CORAL, MARK];
/** Silk: cream, amber, deep amber. */
export const SILK: Trio = [CREAM, "#f2a23a", "#c4691f"];
/** ASCII: dim grey glyphs, hot coral, paper-white core. */
export const ASCII: Trio = ["#9aa3b2", CORAL, PAPER];
