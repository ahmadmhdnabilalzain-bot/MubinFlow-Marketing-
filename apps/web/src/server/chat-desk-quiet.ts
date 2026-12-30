// A seat that is silent, holds or refuses our key is no try of a turn:
// the words stay open and are asked again on the clock the orders keep
// (10 min, 1 h, 6 h, then every 6 h), for as long as the talk is open.
// The chat itself files the team's one row and closes it.
import { quieted } from "@payroll/marketing-worker-service";
import { noTry } from "../../../../tools/lib/seat-silence.mjs";
import { addLine, pending, type Talk } from "./chat-desk-state";

const CODES = new Set(["agent-silent", "agent-account"]);

export const silent = (code: string | undefined) => CODES.has(code ?? "");

/** The code of a thrown fault that is no try; null for any other. */
export const silentCode = (e: unknown) => !noTry(e) ? null
  : (e as { account?: unknown }).account ? "agent-account"
    : "agent-silent";

/** The talk waiting on the quiet clock. An early asking, woken by new
 * words, moves no clock. `held`: the record already answered the client
 * that its words are in. */
export function quiets(t: Talk, ids: Set<string>, now: number,
  held: boolean): Talk {
  const quiet = t.quiet && now < Date.parse(t.quiet.next) ? t.quiet
    : quieted(t.quiet, "chat", new Date(now).toISOString());
  // words that came while this try ran are asked at once
  const news = pending(t).some((m) => !ids.has(m.id)
    && m.state === "waiting");
  const out = { ...t, quiet, lease: null, run: null,
    nextTry: news ? 0 : Date.parse(quiet.next),
    said: t.said.map((m) => ids.has(m.id)
      ? { ...m, unanswered: true } : m) };
  return held || t.quiet ? out : addLine(out, now, "still-working");
}
