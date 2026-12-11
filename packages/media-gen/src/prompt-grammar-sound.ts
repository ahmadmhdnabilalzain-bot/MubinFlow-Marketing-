// How sound is written, shared by the dialects: marks for effects and
// music (the Seedance guide's), or plain words after a label.
import type { FilmSpec } from "./prompt-types";

/** Ambience, <effects> and (music), after "Sound:". */
export function soundMarked(s: FilmSpec): string {
  if (s.sound.mode === "off") return "";
  const bits = [...(s.sound.ambience ?? []),
    ...(s.sound.effects ?? []).map((e) => `<${e}>`)];
  if (s.sound.music !== undefined) bits.push(`(${s.sound.music})`);
  return bits.length === 0 ? "" : `Sound: ${bits.join(", ")}.`;
}

/** Plain words after a label: "Audio: oven fan, music: soft oud." */
export function soundPlain(s: FilmSpec, label = "Audio"): string {
  if (s.sound.mode === "off") return "";
  const bits = [...(s.sound.ambience ?? []), ...(s.sound.effects ?? [])];
  if (s.sound.music !== undefined) bits.push(`music: ${s.sound.music}`);
  return bits.length === 0 ? "" : `${label}: ${bits.join(", ")}.`;
}
