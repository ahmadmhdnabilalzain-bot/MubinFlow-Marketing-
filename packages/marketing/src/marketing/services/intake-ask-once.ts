// A word guard may ask again, it may never lock (LEDGER 5dq): what it
// sends back once is kept when the client says it again, or says yes to
// it where the record shows our message asked that line back.
import type { MarketingIntakeChatState } from "@payroll/contract";
import { marketingBareNo, marketingBareYes, marketingSaidWords,
  marketingSaidAlone, marketingVetoed } from "./intake-words";
import { marketingIntakeKnown } from "./intake-chat-sets";

type State = MarketingIntakeChatState;
type SentBack = NonNullable<State["sentBack"]>;

/** Where the client's latest run of messages and our run before it
 * start. */
function lastRun(st: State) {
  let start = st.turns.length;
  while (start > 0 && st.turns[start - 1]!.from === "client") start -= 1;
  let ours = start;
  while (ours > 0 && st.turns[ours - 1]!.from !== "client") ours -= 1;
  return { start, ours };
}

/** The value to keep when this answers what was sent back: the words
 * sent back, when the client gives them again, or when the seat records
 * their yes to the line our message asked. */
export function marketingSentAgain(st: State, field: string,
  value: string): string | undefined {
  const held = st.sentBack?.[field];
  if (!held) return undefined;
  const { start, ours } = lastRun(st);
  const said = st.turns.slice(Math.max(start, held.turn + 1))
    .map((t) => t.text).filter((t) => !t.startsWith("["));
  if (said.length === 0) return undefined;
  const plain = marketingSaidWords(held.value);
  const same = marketingSaidWords(value) === plain;
  if (same && marketingSaidAlone(said.join(" ")) === plain) {
    return held.value;
  }
  const asked = st.askedBack?.field === field && st.askedBack.turn === ours;
  return asked && (same || marketingBareYes(value))
    && !marketingVetoed(said.join("\n")) ? held.value : undefined;
}

/** What was sent back, with this one. */
export const marketingSent = (held: SentBack, st: State, field: string,
  value: string): SentBack => ({ ...held, [field]: { value,
  turn: st.turns.length - 1,
  times: (held[field]?.times ?? 0) + 1 } });

/** What the seat is told to do with an answer just sent back. */
export const marketingAskBack = (held: SentBack[string]) =>
  " Tell them plainly what you understood and ask if that is their "
  + "answer, about one line to a message, and name it in `asksBack`; if "
  + "they say it again or confirm it, record it."
  + ((held.times ?? 0) > 1 ? " You have asked before: ask it another way, "
    + "with an example, and say they may simply tell us it is theirs."
    : "");

/** Which held line our coming message asks back. A live one stays, so a
 * retry can still confirm it; else the first newly sent back. */
export function marketingAsking(st: State, held: SentBack | undefined,
  named: string | undefined): State["askedBack"] {
  const turn = st.turns.length;
  if (named && held?.[named]) return { field: named, turn };
  const was = st.askedBack;
  if (was && held?.[was.field]
    && (was.turn === turn || was.turn === lastRun(st).ours)) return was;
  const fresh = marketingIntakeKnown(st.service)
    .find((f) => held?.[f]?.turn === turn - 1);
  return fresh ? { field: fresh, turn } : undefined;
}

/** A question already put twice in these words is put another way. */
export function marketingSaidTwice(st: State, say: string): string[] {
  const words = marketingSaidWords(say);
  const before = st.turns.filter((t) => t.from === "agent"
    && marketingSaidWords(t.text) === words).length;
  return st.sentBack && words && before > 1 ? ["you have put this twice "
    + "in the same words: ask it another way, with an example"] : [];
}
