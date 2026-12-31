// How sound is written, shared by the dialects: marks for effects and
// music (a maker guide's), or plain words after a label.
import type { FilmSpec } from "./prompt-types";

/** Plain words after a label: "Audio: oven fan, music: soft oud." */
export function soundPlain(s: FilmSpec, label = "Audio"): string {
  if (s.sound.mode === "off") return "";
  const bits = [...(s.sound.ambience ?? []), ...(s.sound.effects ?? [])];
  if (s.sound.music !== undefined) bits.push(`music: ${s.sound.music}`);
  return bits.length === 0 ? "" : `${label}: ${bits.join(", ")}.`;
}
