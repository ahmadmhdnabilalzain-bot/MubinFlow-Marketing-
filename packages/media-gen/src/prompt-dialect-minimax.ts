// MiniMax H3 (Hailuo). Sources, read 2026-12-11: MiniMax API guide
// (platform.minimax.io/docs/guides/video-generation) and Hailuo AI
// Studio's own notes, "Every good AI video prompt is the same six
// sentences" and "camera movement cheat sheet" (both 21 Jul 2026).
// From them: 4 to 15 whole seconds, 480P, 768P or 2K by model (client
// work does not use 480P, 4db), prompt at most 7000 characters, audio
// on by default; six blocks (subject, one action,
// setting, camera, lighting, style), subject and action before
// decoration; one camera move per clip, said once; pin what must not
// change ("the lighting stays constant"); positive wording beats
// negation; no scripted dialogue in a six-second clip; plain language
// for the camera is read as well as the bracket commands, and one
// grammar should be used per prompt. From the create reference (see
// makers-video-kling-minimax.md): a first or last frame and subject
// references cannot be mixed in one request; prompt-refs.ts refuses
// the mix. Not found: shot windows, a
// "Palette lock" label, hard cuts, a multi-shot form: dropped. The
// bracket camera form ([Push in]) needs the camera word at the move;
// the dialect type cannot place it, so plain language is used. The
// flat-look warning is from our samples, not the maker.
import type { FilmDialect } from "./prompt-dialect-types";
import { plain } from "./prompt-dialect-plain";
import { soundPlain } from "./prompt-grammar-sound";
import type { FilmSpec, Issue } from "./prompt-types";

const FLAT = /\b(paper|cut-?out|flat|2d|ink|shadow)\b/i;

/** A flat look with no material rule slips into 3D (our samples). */
function material(s: FilmSpec): Issue[] {
  const flat = FLAT.test(s.style ?? "");
  const rule = /\b(nothing is rendered|no 3d|not 3d|flat)\b/i
    .test(s.style ?? "");
  return flat && !rule ? [{ code: "fault-material", message: "a flat "
    + "or paper look slips into 3D without a material rule (our "
    + "samples): say that nothing is rendered in 3D" }] : [];
}

const SPOKEN = (s: FilmSpec) => s.shots
  .some((x) => (x.lines ?? []).length > 0);

/** The maker's advice: one move per clip, no dialogue in a short one. */
function faults(s: FilmSpec): Issue[] {
  const out = material(s);
  if (s.shots.length > 1) out.push({ code: "fault-multishot",
    message: "Hailuo's notes give one camera move and one idea per "
      + "clip; a several-shot clip is not documented for H3: make "
      + "one clip per shot" });
  if (SPOKEN(s) && s.seconds <= 6) out.push({ code: "fault-dialogue",
    message: "Hailuo advises no scripted dialogue in a six-second "
      + "clip: add the voice in the edit" });
  return out;
}

/** Pin the light so it does not drift, the guide's own phrase. */
const pin = (s: FilmSpec) => s.shots.some((x) => x.light !== undefined)
  ? "The lighting stays constant." : "";

export const minimax: FilmDialect = {
  ...plain("minimax", faults), unverified: false,
  head: (n: number) => `Shot ${n}. `,
  styleLabel: "Style", extra: pin,
  noText: "The frame stays free of subtitles and on-screen text.",
  sound: (s: FilmSpec) => soundPlain(s, "Sound"),
};
