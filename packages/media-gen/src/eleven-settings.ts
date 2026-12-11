// Voice settings, passed through as the speech page names them and
// checked against the ranges the pages give. Read on 2026-12-10 from
// https://elevenlabs.io/docs/api-reference/text-to-speech/convert.md
// (`voice_settings`: stability, similarity_boost, style, speed,
// use_speaker_boost, clone_strength "0-1") and
// /docs/overview/capabilities/text-to-speech/best-practices.md ("speed
// ... to a minimum of 0.7 ... to a maximum of 1.2"). The pages give
// stability, similarity_boost and style no stated range: 0 to 1 is
// what the sliders and `clone_strength` use, and a value outside it is
// refused here and not sent.
import { refuse } from "./answer";
import type { Failure } from "./types";

export type VoiceSettings = {
  stability?: number; similarityBoost?: number; style?: number;
  speakerBoost?: boolean; speed?: number; cloneStrength?: number;
};

const RANGES: Record<string, [number, number]> = {
  stability: [0, 1], similarityBoost: [0, 1], style: [0, 1],
  speed: [0.7, 1.2], cloneStrength: [0, 1],
};
const WIRE: Record<string, string> = { stability: "stability",
  similarityBoost: "similarity_boost", style: "style", speed: "speed",
  cloneStrength: "clone_strength" };

/** The wire body for the settings, or the refusal. Unset stays unset
 * so the voice's own stored settings apply. */
export function voiceSettingsBody(s: VoiceSettings):
{ ok: true; body: Record<string, number | boolean> } | Failure {
  const body: Record<string, number | boolean> = {};
  for (const [k, v] of Object.entries(s)) {
    if (v === undefined) continue;
    if (k === "speakerBoost") {
      if (typeof v !== "boolean") return refuse(
        "speakerBoost is true or false");
      body.use_speaker_boost = v;
      continue;
    }
    const range = RANGES[k];
    if (!range) return refuse(`voice setting ${k} is not one the speech `
      + "page names");
    if (typeof v !== "number" || !Number.isFinite(v)
      || v < range[0] || v > range[1]) return refuse(`${k} is between `
      + `${range[0]} and ${range[1]}, as the pages give`);
    body[WIRE[k]!] = v;
  }
  return { ok: true, body };
}
