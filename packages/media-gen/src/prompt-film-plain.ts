// Film prompts for the families whose maker guides this pack has not
// read (Kling, Veo, Wan): one shot, the plain form every film model
// reads, framing first, one move, one action, light, sound. The family
// rules that are known (clip lengths, ratios, reference counts, modes)
// come from the catalogue; the wording is ours and is marked unverified
// until an own test says otherwise.
import { clause } from "./prompt-assemble";
import { checkFilm, checkShot } from "./prompt-film-check";
import { finish } from "./prompt-finish";
import { bindAll, checkRefs } from "./prompt-refs";
import { shotText } from "./prompt-shot-text";
import {
  issue, refuse, type BuildResult, type FilmSpec,
} from "./prompt-types";
import { ENDINGS } from "./prompt-vocab";

function sound(s: FilmSpec): string {
  if (s.sound.mode === "off") return "";
  const bits = [...(s.sound.ambience ?? []), ...(s.sound.effects ?? [])];
  if (s.sound.music !== undefined) bits.push(`music: ${s.sound.music}`);
  return bits.length === 0 ? "" : `Audio: ${bits.join(", ")}.`;
}

/** A one-shot prompt for kling, veo or wan, or the refusals. */
export function buildPlainFilm(spec: FilmSpec): BuildResult {
  const { w, r } = checkFilm(spec);
  const c = spec.shots[0] === undefined ? undefined
    : checkShot(spec.shots[0], 0, w, r);
  checkRefs(spec.family, spec.mode, spec.refs ?? [], w, r);
  if (r.length > 0 || c === undefined) return refuse(...r);
  w.push(issue("family-unverified", `no maker guide for ${spec.family} `
    + "was read: this is the plain form; test it on one asset first"));
  const keep = (spec.keep ?? []).length === 0 ? "" : `Keep unchanged: `
    + `${spec.keep!.join("; ")}.`;
  const cs = [
    ...bindAll(spec.refs ?? []).map((t, i) => clause(t, 1, `ref ${i}`)),
    clause(shotText(spec.shots[0]!, c, 1, 1), 2, "shot"),
    clause(keep, 2, "keep"), clause(ENDINGS[spec.ending]!, 3, "ending", false),
    clause(sound(spec), 5, "sound"),
    clause(spec.style === undefined ? "" : `Look: ${spec.style}.`, 6,
      "style"),
    clause("No subtitles, no on-screen text.", 3, "no text", false),
  ];
  return finish(spec.family, cs, w, r, { mode: spec.mode,
    aspect_ratio: spec.aspect, duration: spec.seconds,
    generate_audio: spec.sound.mode === "set" });
}
