// A word guard may ask again, it may never lock (LEDGER 5dq): what it
// sends back once is kept when the client says it again or confirms
// it, and the closing read judges it by meaning.
import type { MarketingIntakeChatState } from "@payroll/contract";
import { marketingBareNo, marketingBareYes, marketingConfirms,
  marketingSaidWords, marketingUnpolite } from "./intake-words";
import { marketingIntakeKnown } from "./intake-chat-sets";

type SentBack = NonNullable<MarketingIntakeChatState["sentBack"]>;

/** The client's latest run of words since a turn, as one message, and
 * the message of ours right before it. */
function lastRun(st: MarketingIntakeChatState, turn: number) {
  let start = st.turns.length;
  while (start > 0 && st.turns[start - 1]!.from === "client") start -= 1;
  let ours = start;
  while (ours > 0 && st.turns[ours - 1]!.from !== "client") ours -= 1;
  const text = (a: number, b: number) => st.turns.slice(a, b)
    .map((t) => t.text).filter((t) => !t.startsWith("[")).join(" ");
  return { theirs: text(Math.max(start, turn + 1), st.turns.length),
    ours: text(ours, start) };
}

/** The one line our message asked back about: the one whose words it
 * quotes. Quoting two different answers asks about neither; the same
 * words on two lines go to the first of them in the questions. */
function askedLine(st: MarketingIntakeChatState, ours: string) {
  const message = ` ${marketingSaidWords(ours)} `;
  const order = marketingIntakeKnown(st.service);
  const quoted = Object.entries(st.sentBack ?? {})
    .map(([field, h]) => ({ field, words: marketingSaidWords(h.value) }))
    .filter((h) => message.includes(` ${h.words} `));
  // words quoted only as part of a longer answer are not quoted
  const whole = quoted.filter((h) => !quoted.some((o) =>
    o.words !== h.words && ` ${o.words} `.includes(` ${h.words} `)));
  if (new Set(whole.map((h) => h.words)).size !== 1) return undefined;
  return whole.sort((a, b) =>
    order.indexOf(a.field) - order.indexOf(b.field))[0]!.field;
}

/** The value to keep when this answers what was sent back: the words
 * sent back, when the client's whole message gives them again, or only
 * says they are so to the question about that line. */
export function marketingSentAgain(st: MarketingIntakeChatState,
  field: string, value: string): string | undefined {
  const held = st.sentBack?.[field];
  if (!held) return undefined;
  const { theirs, ours } = lastRun(st, held.turn);
  if (!theirs) return undefined;
  const same = marketingSaidWords(value) === marketingSaidWords(held.value);
  if (marketingConfirms(theirs)) {
    const yes = marketingBareYes(value) || marketingConfirms(value);
    return (yes || same) && askedLine(st, ours) === field
      ? held.value : undefined;
  }
  // a bare yes or no is never the fact itself
  if (marketingBareYes(value) || marketingBareNo(value)) return undefined;
  return same && marketingUnpolite(theirs)
    === marketingSaidWords(held.value) ? held.value : undefined;
}

/** What was sent back, with this one. */
export const marketingSent = (held: SentBack, st:
MarketingIntakeChatState, field: string, value: string): SentBack =>
  ({ ...held, [field]: { value, turn: st.turns.length - 1 } });
