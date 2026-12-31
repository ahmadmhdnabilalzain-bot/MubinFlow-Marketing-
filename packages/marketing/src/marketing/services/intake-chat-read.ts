// The closing read before payment: each line with what it must hold, the
// client's own words whole and what was saved, judged whole or not by
// the reviewer. A line not whole opens again; a line already read whole
// is not read again until it changes.
import { createHash } from "node:crypto";
import type { MarketingIntakeChatState } from "@payroll/contract";
import { marketingNamesRefusal } from "./intake-canon";
import { marketingListed } from "./intake-guards";
import { marketingIntakeLine } from "./intake-lines";
import { marketingSaidBare } from "./intake-words";

type State = MarketingIntakeChatState;

/** One line as the reader gets it. */
export type MarketingClosingAnswer = { field: string; whole: boolean;
  missing?: string | undefined;
  /** The answer the reply gives in place of the saved one. */
  value?: string | undefined };
export type MarketingClosingLine = { field: string; holds: string;
  said: string[]; saved: string;
  /** Our question and their reply, where no plain yes followed. */
  asked?: string; reply?: string };

type Held = State["floor"][string];
const mark = (field: string, at: Held) => `${field}:${createHash("sha256")
  .update(JSON.stringify([at.value, at.said ?? "",
    ...(at.toRead ? [at.toRead.reply] : [])])).digest("hex")}`;

/** The client's messages a line was taken from, in full. */
const words = (st: State, said: string | undefined) => (said ?? "")
  .split(",").filter(Boolean).map((n) => st.turns[Number(n)])
  .filter((t) => t?.from === "client").map((t) => t!.text);

/** The lines still to be read: in hand, and changed since a whole one. */
export function marketingReadLines(st: State): MarketingClosingLine[] {
  const whole = new Set(st.review?.whole ?? []);
  return Object.entries(st.floor).flatMap(([field, at]) => {
    const q = marketingIntakeLine(st.service, field);
    // our team's ruling is not the reader's to take back
    if (!q || whole.has(mark(field, at)) || st.musts?.[field]?.ruling) {
      return [];
    }
    const names = q.oneOf?.join(", ") ?? (q.ruled
      ? marketingNamesRefusal(field, "?") : undefined);
    return [{ field, holds: `${q.what} In hand: ${q.inHand}${
      names ? `. Only: ${names}` : ""}`,
      said: words(st, at.said), saved: at.value,
      ...(at.toRead ? { asked: at.toRead.question,
        reply: at.toRead.reply } : {}) }];
  });
}

/** The reader's answers laid on the record. Every line sent wants an
 * answer, and a line that is not whole says what it lacks. */
export function marketingReadApply(st: State,
  answers: readonly MarketingClosingAnswer[] = []):
  { error: string }
  | { state: State; short: string[]; whole: string[] } {
  const sent = marketingReadLines(st);
  const by = new Map(answers.map((a) => [a.field, a]));
  // a list's line is whole only with one of its names
  for (const l of sent) {
    const a = by.get(l.field);
    const q = marketingIntakeLine(st.service, l.field)!;
    const final = a?.value?.trim() || l.saved;
    const why = a?.whole
      ? marketingListed(q, marketingSaidBare(final), final) : undefined;
    if (why) by.set(l.field, { field: l.field, whole: false, missing: why });
  }
  const bad = sent.filter((l) => {
    const a = by.get(l.field);
    return !a || (!a.whole && !a.missing?.trim());
  }).map((l) => l.field);
  if (bad.length > 0) {
    return { error: "the closing read did not answer every line: "
      + bad.join(", ") };
  }
  const floor = { ...st.floor };
  const whole = Object.entries(st.floor).map(([f, at]) => mark(f, at))
    .filter((m) => st.review?.whole?.includes(m));
  const short: string[] = [];
  for (const l of sent) {
    const a = by.get(l.field)!;
    if (a.whole) {
      const { toRead, ...was } = floor[l.field]!;
      // decided: the question and reply have served
      if (toRead) floor[l.field] = a.value?.trim()
        && a.value.trim().length <= 600
        ? { ...was, value: a.value.trim() } : was;
      whole.push(mark(l.field, floor[l.field]!));
      continue;
    }
    short.push(`${l.field}: missing ${a.missing!.trim()} (you had saved: ${
      l.saved})`);
    delete floor[l.field];
  }
  return { state: { ...st, floor }, short, whole };
}
