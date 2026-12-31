// A word guard may ask again, it may never lock (LEDGER 5dq): what it
// sends back once is kept when the client says it again, or says yes to
// it where the record shows our message asked that line back.
import type { MarketingIntakeChatState } from "@payroll/contract";
import { marketingBareYes, marketingConfirms, marketingSaidAlone,
  marketingSaidWords } from "./intake-words";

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

/** Their words since an answer was sent back, and ours before them. */
export function marketingExchange(st: State, field: string) {
  const held = st.sentBack?.[field];
  if (!held) return undefined;
  const { start, ours } = lastRun(st);
  const text = (from: number, to: number) => st.turns.slice(from, to)
    .map((t) => t.text).filter((t) => !t.startsWith("[")).join("\n");
  const reply = text(Math.max(start, held.turn + 1), st.turns.length);
  return reply ? { held: held.value, reply: reply.slice(0, 600),
    question: text(ours, start).slice(0, 600),
    asked: st.askedBack?.field === field && st.askedBack.turn === ours }
    : undefined;
}

/** What answers a value sent back: kept at once when the client gives
 * the same words or a plain yes to our asking; any other reply to our
 * asking is for the closing read to decide. */
export function marketingSentAgain(st: State, field: string,
  value: string): { keep: string }
  | { read: { question: string; reply: string }; held: string }
  | undefined {
  const x = marketingExchange(st, field);
  if (!x) return undefined;
  const plain = marketingSaidWords(x.held);
  const same = marketingSaidWords(value) === plain;
  // the same words asked back as a question confirm nothing
  if (same && !/[?؟]/u.test(x.reply)
    && marketingSaidAlone(x.reply) === plain) return { keep: x.held };
  if (!x.asked || !(same || marketingBareYes(value))) return undefined;
  return marketingConfirms(x.reply) ? { keep: x.held }
    : { read: { question: x.question, reply: x.reply }, held: x.held };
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

/** Which held line our coming message asks back: the one the seat
 * names, and no other. A retry keeps the one it answers. */
export function marketingAsking(st: State, held: SentBack | undefined,
  named: string | undefined): State["askedBack"] {
  if (named && held?.[named]) return { field: named, turn: st.turns.length };
  const was = st.askedBack;
  return was && held?.[was.field]
    && (was.turn === st.turns.length || was.turn === lastRun(st).ours)
    ? was : undefined;
}

/** An answer just sent back and no line named: the seat is told. */
export const marketingUnnamed = (st: State, next: State) =>
  Object.values(next.sentBack ?? {})
    .some((h) => h.turn === st.turns.length - 1)
  && next.askedBack?.turn !== st.turns.length
    ? "you asked about a line sent back: name it in `asksBack`" : undefined;

/** A question already put twice in these words is put another way. */
export function marketingSaidTwice(st: State, say: string): string[] {
  const words = marketingSaidWords(say);
  const before = st.turns.filter((t) => t.from === "agent"
    && marketingSaidWords(t.text) === words).length;
  return st.sentBack && words && before > 1 ? ["you have put this twice "
    + "in the same words: ask it another way, with an example"] : [];
}
