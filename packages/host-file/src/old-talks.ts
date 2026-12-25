// A consult kept before talks had a channel and turns. Replayed as what
// it was: the question asked, and the answer if one came, never a
// confirmation, so it holds the work until both sides confirm it. Only a
// journal is read this way; a new record without them is refused.
import type { Op } from "./store-ops";

type Old = {
  asker: string; to: string; question: string; askedAt: string;
  answer?: string; answeredAt?: string; channel?: unknown;
  turns?: unknown;
};

const old = (r: unknown): r is Old => typeof r === "object" && r !== null
  && !("channel" in r) && !("turns" in r)
  && "asker" in r && "question" in r && "askedAt" in r;

function asTalk(r: Old) {
  const ask = { by: r.asker, kind: "ask", text: r.question, at: r.askedAt };
  const answer = r.answer === undefined ? []
    : [{ by: r.to, kind: "answer", text: r.answer, at: r.answeredAt }];
  return { ...r, channel: "consult", turns: [ask, ...answer] };
}

/** An operation of a journal, its old talk read as a talk. */
export function readOldTalk(o: Op): Op {
  const [collection, record, ...rest] = o.args;
  return collection === "consult" && old(record)
    ? { ...o, args: [collection, asTalk(record), ...rest] } : o;
}
