// Which glyph effects a line may take. Arabic letters join and change
// shape by their neighbours, so a joined script is never split into
// layers or outlined stroke by stroke: it takes the plain fill only.
// There is no sheen: gradient text is banned (4se C).
import { isCursive } from "../../split-text";

export type GlyphEffect = "split" | "outline-fill" | "fill";
const ALL: GlyphEffect[] = ["split", "outline-fill", "fill"];
const JOINED: GlyphEffect[] = ["fill"];

export type GlyphPlan =
  | { ok: true; effect: GlyphEffect; joined: boolean }
  | { ok: false; reason: string };

export const allowedEffects = (text: string): GlyphEffect[] =>
  isCursive(text) ? JOINED : ALL;

export function planGlyph(text: string, want: GlyphEffect): GlyphPlan {
  const joined = isCursive(text);
  if (!allowedEffects(text).includes(want)) {
    return { ok: false, reason: `${want} would split joined letters: ` +
      "Arabic takes the plain fill only" };
  }
  return { ok: true, effect: want, joined };
}
