// Checks on prompt text, used by every builder and open to a reviewer
// who holds a prompt written by hand. A refusal means the text asks
// for what the agency never asks a model for; a warning is a review
// flag. Words are matched whole, in lower case.
import {
  BOOSTERS, CUES, LABELS, SCREEN_TEXT,
} from "./prompt-vocab";
import { issue, type Issue } from "./prompt-types";

const has = (t: string, w: string): boolean =>
  new RegExp(`(^|[^\\p{L}\\p{N}])${w.replace(/[.*+?^${}()|[\]\\]/g,
    "\\$&")}($|[^\\p{L}\\p{N}])`, "iu").test(t);

/** Text with spoken lines (inside quotes or braces) taken out: what a
 * person says is not a request for words on screen. */
export function withoutSpeech(t: string): string {
  return t.replace(/"[^"]*"|“[^”]*”|\{[^}]*\}/g, " ");
}

/** Known characters and studio property: never made for a client
 * without the right to them (4as). Matched whole, in lower case. */
export const PROPERTY = ["spider-man", "spiderman", "iron man",
  "captain america", "black panther", "avengers", "batman", "superman",
  "wonder woman", "the hulk", "the joker", "darth vader", "star wars",
  "mickey mouse", "minnie mouse", "pikachu", "pokemon", "pokémon",
  "harry potter", "hogwarts", "shrek", "minions", "simpsons",
  "marvel studios", "marvel comics", "marvel cinematic", "dc comics",
  "disney", "pixar", "dreamworks", "lucasfilm", "warner bros",
  "universal pictures", "paramount pictures", "sony pictures"];

/** Refusals: text on screen asked for, or planning labels leaked,
 * or a known character or studio property named. */
export function refusals(t: string): Issue[] {
  const out: Issue[] = [];
  const body = withoutSpeech(t);
  for (const w of SCREEN_TEXT) {
    if (has(body, w)) out.push(issue("screen-text",
      `asks for words on screen ("${w}"); the renderer lays words on`));
  }
  for (const w of LABELS) {
    if (has(body, w)) out.push(issue("internal-label",
      `planning word "${w}" must not reach a model`));
  }
  for (const w of PROPERTY) {
    if (has(body, w)) out.push(issue("known-property",
      `names "${w}": a known character or studio property is never `
      + "made for a client without the right to it"));
  }
  return out;
}

/** Warnings: hollow boosters and words a classifier reacts to. */
export function warnings(t: string): Issue[] {
  const out: Issue[] = [];
  const body = withoutSpeech(t);
  for (const w of BOOSTERS) {
    if (has(body, w)) out.push(issue("booster",
      `"${w}" is a keyword, not a fact: say what is seen instead`));
  }
  for (const [cls, words] of Object.entries(CUES)) {
    for (const w of words) {
      if (has(body, w)) out.push(issue(`cue-${cls}`,
        `"${w}" may make a platform refuse the prompt: review it`));
    }
  }
  return out;
}

/** Both, for a prompt held as text. */
export function lintPrompt(t: string):
{ refusals: Issue[]; warnings: Issue[] } {
  return { refusals: refusals(t), warnings: warnings(t) };
}
