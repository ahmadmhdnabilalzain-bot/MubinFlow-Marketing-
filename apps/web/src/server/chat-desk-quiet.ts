// A seat that is silent, holds or refuses our key, or a call our own
// door refuses, is no try of a turn:
// the words stay open and are asked again on the clock the orders keep
// (10 min, 1 h, 6 h, then every 6 h), for as long as the talk is open.
// The chat itself files the team's one row and closes it.
import { chatNoTry } from "../../../../tools/lib/seat-silence.mjs";
import {
  addLine, nextTryAt, PARK_AFTER, pending, type Talk,
} from "./chat-desk-state";

const CODES = new Set(["agent-silent", "agent-account"]);

export const silent = (code: string | undefined) => CODES.has(code ?? "");

/** The code of a thrown fault that is no try; null for any other. */
export const silentCode = (e: unknown) => !chatNoTry(e) ? null
  : (e as { account?: unknown }).account
    || (e as { ours?: unknown }).ours ? "agent-account" : "agent-silent";

/** The talk waiting on the quiet clock, counted from the first silence.
 * An early asking, woken by new words, moves no clock. Words the client
 * has had no sign for get one; `answeredLast`: the record already ends
 * with our word to them.
 * `single`: each message has its own turn, so newer words wait. */
export function quiets(t: Talk, ids: Set<string>, now: number,
  answeredLast: boolean, single = false): Talk {
  const since = t.quiet?.since ?? now;
  const quiet = { since, next: nextTryAt(PARK_AFTER, since, now) };
  const owed = pending(t).filter((m) => !m.signed);
  // words that came while this try ran are asked at once
  const news = !single
    && owed.some((m) => !ids.has(m.id) && m.state === "waiting");
  const out = { ...t, quiet, lease: null, run: null,
    nextTry: news ? 0 : quiet.next,
    said: t.said.map((m) => m.state !== "waiting" && m.state !== "taken"
      ? m : { ...m, signed: true,
        ...(ids.has(m.id) ? { unanswered: true } : {}) }) };
  const covered = answeredLast && owed.every((m) => ids.has(m.id));
  return owed.length === 0 || covered ? out
    : addLine(out, now, "still-working");
}
