// Words in a chat (LEDGER 4za): a record holds one turn of at most
// MARKETING_TURN_MAX characters, so a longer message is kept whole as
// several turns. Nothing is ever cut away.

import { MARKETING_RUNAWAY_CHARS } from "@payroll/contract";

/** What one turn of a chat holds (the contract's ceiling). */
export const MARKETING_TURN_MAX = 4000;

/** Text made safe for a record: no control or direction marks, one
 * line, every word kept. */
export function marketingWords(s: string): string {
  return s.replace(/[\u0000-\u001f\u007f-\u009f\u202a-\u202e\u2066-\u2069]+/g,
    " ").replace(/\s+/g, " ").trim();
}

/** Where a part of at most `max` ends: at a space if one is near
 * enough, else at `max`, never inside a surrogate pair. */
function endOfPart(s: string, max: number): number {
  const space = s.lastIndexOf(" ", max);
  if (space > max / 2) return space;
  const code = s.charCodeAt(max - 1);
  return code >= 0xd800 && code <= 0xdbff ? max - 1 : max;
}

/** The text as parts a turn can hold, in order. Empty for no words. */
export function marketingWordParts(text: string,
  max = MARKETING_TURN_MAX): string[] {
  const parts: string[] = [];
  let rest = marketingWords(text);
  while (rest.length > max) {
    const end = endOfPart(rest, max);
    parts.push(rest.slice(0, end).trimEnd());
    rest = rest.slice(end).trimStart();
  }
  if (rest !== "") parts.push(rest);
  return parts;
}

/** Whole notes, packed into as few turns as they fit; a note longer
 * than a turn is split. */
export function marketingPackNotes(notes: readonly string[],
  max = MARKETING_TURN_MAX): string[] {
  const out: string[] = [];
  for (const n of notes.flatMap((x) => marketingWordParts(x, max))) {
    const last = out.at(-1);
    if (last !== undefined && last.length + 1 + n.length <= max) {
      out[out.length - 1] = `${last} ${n}`;
    } else out.push(n);
  }
  return out;
}

/** Room left in a turn for the number of its part. */
const MARK_ROOM = 40;

/** One speaker's words as turns. Past the runaway guard the parts are
 * numbered, so whoever reads them knows they are one message and how
 * much of it is still to come. */
export function marketingWordTurns<F extends string>(from: F,
  text: string, at: string): { from: F; text: string; at: string }[] {
  if (marketingWords(text).length <= MARKETING_RUNAWAY_CHARS) {
    return marketingWordParts(text).map((t) => ({ from, text: t, at }));
  }
  const parts = marketingWordParts(text, MARKETING_TURN_MAX - MARK_ROOM);
  return parts.map((t, i) => ({ from, at,
    text: `[part ${i + 1} of ${parts.length}] ${t}` }));
}

const MORE = " [the whole message is in the chat]";

/** The words a filing record keeps as "what the client said". The chat
 * record holds every word; a filing that cannot says where they are. */
export function marketingSaidFor(text: string): string {
  const [first = "", ...rest] = marketingWordParts(text,
    MARKETING_TURN_MAX - MORE.length);
  return rest.length === 0 ? first : `${first}${MORE}`;
}
