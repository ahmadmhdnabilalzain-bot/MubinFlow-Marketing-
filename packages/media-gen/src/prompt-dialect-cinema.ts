// Cinema Studio 4.0: the controls (era, camera body, lens, aperture,
// pacing, genre, light rig, palette) carry the look, so the prompt
// carries only what the controls cannot: an opening frame, the action
// by second in shot windows, the references and the sound. The light
// and the look go to fields, never into the prompt.
import type { Canon } from "./prompt-film-check";
import type { FilmDialect } from "./prompt-dialect-types";
import { plain } from "./prompt-dialect-plain";
import { soundPlain } from "./prompt-grammar-sound";
import type { FilmSpec, Issue, Ref } from "./prompt-types";

const MODE: Record<string, string> = { text: "t2v",
  references: "omni_reference", edit: "video_edit",
  extend: "video_extension" };

const bind = (x: Ref): string => x.role === "first-frame"
  ? `Opening frame: as in ${x.tag}.`
  : `${x.tag}: use exactly like the reference, ${x.use}.`;

/** A prop that moves between close-ups is this family's known fault. */
function props(s: FilmSpec, cs: Canon[]): Issue[] {
  const tight = cs.filter((c) => c.size.includes("close")
    || c.size === "macro").length;
  const out: Issue[] = [{ code: "controls-unset", message: "choose "
    + "the era, lens, light and palette controls to match the shots: "
    + "the prompt does not carry them" }];
  if (s.shots.length > 1 && tight > 1) out.push({
    code: "fault-prop-shift", message: "a prop shifts position between "
      + "close-ups: keep each prop's position in the line" });
  return out;
}

const secs = (n: number) => Number.isInteger(n) ? `${n}` : n.toFixed(1);

export const cinema: FilmDialect = {
  ...plain("cinema-studio"), bind, faults: props, windows: true,
  head: (n, _t, [a, b]) => `Shot ${n} (${secs(a)} to ${secs(b)} s): `,
  lightInText: false, styleLabel: undefined,
  sound: (s) => soundPlain(s, "Sound"),
  fields: (s) => {
    const f: Record<string, string | number | boolean> = {
      mode: MODE[s.mode] ?? s.mode, aspect_ratio: s.aspect,
      duration: s.seconds, generate_audio: s.sound.mode === "set" };
    const light = s.shots[0]?.light;
    if (light !== undefined) f.light = light;
    if (s.style !== undefined) f.style_note = s.style;
    return f;
  },
};
