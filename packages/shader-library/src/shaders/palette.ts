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
/** Dune: umber ink, sand, amber, pale gold, bone. */
export const DUNE = ["#14100c", "#3b2a1d", "#a8743c", "#e0b872",
  "#f4ede0"] as const;
/** Lagoon: deep teal ink, teal, sea green, foam, paper. */
export const LAGOON = ["#06141c", "#0f3a4a", "#2a7f86", "#8fcfc4",
  "#eef7f3"] as const;
/** Rose: aubergine ink, plum, dusk rose, apricot, paper. */
export const ROSE = ["#17101a", "#3d1f3a", "#9a4a63", "#e3a38f",
  "#f7efe9"] as const;
