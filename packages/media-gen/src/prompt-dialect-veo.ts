// Veo 3.1, checked against the maker's own pages, read 2026-12-11:
//  - Video generation prompt guide (docs.cloud.google.com, gemini
//    platform, models/video/video-gen-prompt-guide): subject, action,
//    scene, camera, style, audio; audio in its own separate sentences;
//    unwanted things named as plain elements, not with "no" or "don't".
//  - Veo 3.1 model page (models/veo/3-1-generate, last updated
//    2026-12-10): lengths 4, 6 or 8 s; ratios 9:16 and 16:9; reference
//    images only at 8 s; 24 fps; English prompts.
// Not found on those pages: a prompt length cap, the number of
// reference images, the name of the negative-prompt request field,
// and whether audio can be switched off. The Gemini API page says the
// Veo 3.1 preview there was shut down on 2026-10-22, so this dialect
// is for the GA model through the host's own route.
// One gap the types cannot carry: the guide writes speech as `the man
// says: Where is the rabbit?`; the shot grammar writes `{name: "..."}`
// and a dialect cannot change that, so a warning is raised.
import type { FilmDialect } from "./prompt-dialect-types";
import type { FilmSpec } from "./prompt-types";

/** Audio in separate sentences, one thing each (the maker's rule). */
function sound(s: FilmSpec): string {
  if (s.sound.mode === "off") return "";
  const out = [
    ...(s.sound.ambience ?? []).map((x) => `Ambient sound: ${x}.`),
    ...(s.sound.effects ?? []).map((x) => `Sound effect: ${x}.`)];
  if (s.sound.music !== undefined) out.push(`Music: ${s.sound.music}.`);
  return out.join(" ");
}

const faults: NonNullable<FilmDialect["faults"]> = (s) => {
  const out = [];
  if (s.shots.some((x) => (x.lines ?? []).length > 0)) out.push({
    code: "fault-dialogue-form", message: "Veo's guide writes speech "
    + "as `the man says: ...`; this build writes it in braces, so "
    + "check the spoken lines on one asset first" });
  if (s.refs !== undefined && s.refs.length > 0 && s.seconds !== 8) {
    out.push({ code: "fault-ref-length", message: "Veo takes "
      + "reference images at 8 seconds only" });
  }
  return out;
};

export const veo: FilmDialect = {
  kind: "film", family: "veo", unverified: false,
  head: () => "", cutTo: false, lock: false, windows: false,
  lightInText: true, styleLabel: "Style",
  noText: "Unwanted in the film: subtitles, captions, on-screen text.",
  sound, faults,
  fields: (s) => ({ mode: s.mode, aspect_ratio: s.aspect,
    duration: s.seconds, generate_audio: s.sound.mode === "set" }),
};
