// Which glyph effects a line may take. Arabic letters join and change
// shape by their neighbours, so a joined script is never split into
// glyph layers or outlined stroke by stroke: it takes the sheen (a
// gradient across the whole run) and a plain fill only.
import { isCursive } from "../../split-text";

export type GlyphEffect = "glitch" | "draw-on" | "sheen" | "fill";
const ALL: GlyphEffect[] = ["glitch", "draw-on", "sheen", "fill"];
const JOINED: GlyphEffect[] = ["sheen", "fill"];

export type GlyphPlan =
  | { ok: true; effect: GlyphEffect; joined: boolean }
  | { ok: false; reason: string };

export const allowedEffects = (text: string): GlyphEffect[] =>
  isCursive(text) ? JOINED : ALL;

export function planGlyph(text: string, want: GlyphEffect): GlyphPlan {
  const joined = isCursive(text);
  if (!allowedEffects(text).includes(want)) {
    return { ok: false, reason: `${want} would split joined letters: ` +
      "Arabic takes sheen and fill only" };
  }
  return { ok: true, effect: want, joined };
}
