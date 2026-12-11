// The plain film dialects: Veo and Wan, one shot per clip, whose
// maker guides this pack has not read (Kling's guide is read, and its
// dialect says so). Only the field names are known (from the
// catalogue); the wording is the shared grammar's and is marked
// unverified until an own test says otherwise.
import type { FilmDialect } from "./prompt-dialect-types";
import { soundPlain } from "./prompt-grammar-sound";
import type { FilmFamily, FilmSpec } from "./prompt-types";

const MANY_LIMBS = /\b(octopus|tentacles?|many[- ]armed|centipede)\b/i;

/** Wan: limbs in great number fail in a long pass (Happy Wan page). */
export function limbFault(s: FilmSpec) {
  const hit = s.shots.some((x) => MANY_LIMBS.test(x.subject
    + " " + x.action));
  return hit ? [{ code: "fault-limbs", message: "many-limbed "
    + "subjects move unnaturally in Wan: avoid them or keep the shot "
    + "short" }] : [];
}

export const plain = (family: FilmFamily, faults?: FilmDialect["faults"])
: FilmDialect => ({
  kind: "film", family, unverified: true,
  head: () => "", cutTo: false, lock: false, windows: false,
  lightInText: true, styleLabel: "Look",
  noText: "No subtitles, no on-screen text.",
  sound: (s) => soundPlain(s),
  ...(faults === undefined ? {} : { faults }),
  fields: (s) => ({ mode: s.mode, aspect_ratio: s.aspect,
    duration: s.seconds, generate_audio: s.sound.mode === "set" }),
});
