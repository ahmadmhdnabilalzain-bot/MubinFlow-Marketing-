// The MubinFlow palette as shader colours, dark to light. Each set is
// five stops; the ramp in glsl.ts runs through them in order.
export const INK = "#10151c";
export const INK2 = "#232b36";
export const BLUE = "#2b3fff";
export const SKY = "#7d8cff";
export const MARK = "#f7c948";
export const PAPER = "#f4f6f8";

/** Default: ink, blue, sky blue, mark, paper. */
export const COOL = [INK, BLUE, SKY, MARK, PAPER] as const;
/** Warm: ink, deep blue, mark, paper-warm, paper. */
export const WARM = [INK, "#3a2f6b", "#d9822b", MARK, PAPER] as const;
/** Night: ink, ink-2, blue, sky blue, paper. */
export const NIGHT = [INK, INK2, BLUE, SKY, PAPER] as const;
