// A voice bound to a character. Each speaking shot of a storyboard
// names who speaks; the continuity sheet holds that character's one
// voice, so the same person sounds the same in every shot. The plan
// is made before anything is spent: a line whose speaker has no voice,
// is unknown, or is in a language the voice does not speak is refused
// with the shot named, and nothing is asked of the provider. A request
// sheet carries the words and the voice only: no character name, no
// client name. A Gulf form of Arabic is by the voice chosen, never by
// a setting, and is not claimed.
import type { Character, ContinuitySheet } from "./continuity";
import type { Sheet } from "./sheet";
import type { Shot } from "./storyboard-shots";

export type VoiceJob = {
  shot: string; who: string; voiceId: string; language: "en" | "ar";
  /** The request sheet for the voice adapter. */
  sheet: Sheet;
};
export type VoicePlan =
  | { ok: true; jobs: VoiceJob[] }
  | { ok: false; message: string; problems: string[] };

// Arabic blocks, with the presentation forms that text copied from a
// PDF or a design file often arrives in.
const ARABIC = new RegExp("[\\u0600-\\u06FF\\u0750-\\u077F\\u08A0-\\u08FF"
  + "\\uFB50-\\uFDFF\\uFE70-\\uFEFF]");
const slug = (s: string) => s.toLowerCase().trim()
  .replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
/** A name for comparing, in any script: letters and digits only, so
 * two names in Arabic do not both read as empty. */
const key = (s: string) => s.normalize("NFKC").toLowerCase()
  .replace(/[^\p{L}\p{N}]+/gu, "");

/** The language a line is written in, by the share of Arabic letters
 * among all its letters: more than half means `ar`, so an English line
 * with one Arabic word stays `en` (and the reverse). */
export function lineLanguage(text: string): "en" | "ar" {
  const letters = [...text].filter((c) => /\p{L}/u.test(c));
  const arabic = letters.filter((c) => ARABIC.test(c)).length;
  return arabic * 2 > letters.length ? "ar" : "en";
}

/** Finds the character who speaks: by id, or by the name's first
 * words ("Mariam" finds "Mariam (AI character)"). */
export function findSpeaker(c: ContinuitySheet, who: string):
Character | undefined {
  const id = slug(who);
  const name = key(who);
  if (!id && !name) return undefined;
  return (id ? c.characters.find((k) => k.id === id) : undefined)
    ?? c.characters.find((k) =>
      key(k.name.replace(/\(.*\)/, "")) === name);
}

function check(c: ContinuitySheet, s: Shot): string | VoiceJob {
  const line = s.line;
  if (!line) return "";
  if (!line.text.trim()) return `shot ${s.id}: the line of `
    + `${line.who.trim() || "the speaker"} has no words`;
  const k = findSpeaker(c, line.who);
  if (!k) return `shot ${s.id}: ${line.who} is not a character of the `
    + "continuity sheet";
  if (!k.voice) return `shot ${s.id}: ${line.who} has no voice set`;
  const lang = lineLanguage(line.text);
  if (lang !== k.voice.language) return `shot ${s.id}: the line is `
    + `${lang === "ar" ? "Arabic" : "English"} and the voice of `
    + `${line.who} speaks ${k.voice.language}`;
  return { shot: s.id, who: line.who, voiceId: k.voice.id,
    language: lang, sheet: { sheet: 1, kind: "voice",
      purpose: "finished", prompt: line.text,
      voice: { id: k.voice.id, language: lang } } };
}

/** Plans one voice job for every speaking shot, all or none. */
export function planVoices(c: ContinuitySheet, shots: Shot[]): VoicePlan {
  const jobs: VoiceJob[] = []; const problems: string[] = [];
  for (const s of shots) {
    const r = check(c, s);
    if (typeof r === "string") { if (r) problems.push(r); } else jobs.push(r);
  }
  if (problems.length) return { ok: false, problems, message:
    `no voice was asked for: ${problems.join("; ")}` };
  return { ok: true, jobs };
}
