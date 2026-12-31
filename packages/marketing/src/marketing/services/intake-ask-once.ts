// A word guard may ask again, it may never lock (LEDGER 5dq): what it
// sends back once is kept when the client says it again or confirms
// it, and the closing read judges it by meaning.
import type { MarketingIntakeChatState } from "@payroll/contract";
import { marketingBareNo, marketingBareYes, marketingConfirms,
  marketingSaidBare } from "./intake-words";

type SentBack = NonNullable<MarketingIntakeChatState["sentBack"]>;

/** The client's words since a turn, the latest run of them only. */
function since(st: MarketingIntakeChatState, turn: number) {
  const after = st.turns.map((x) => x.from !== "client").lastIndexOf(true);
  return st.turns.slice(Math.max(after, turn) + 1)
    .filter((t) => t.from === "client").map((t) => t.text);
}

/** The value to keep when this answers what was sent back: the words
 * sent back, when the client only says they are so. */
export function marketingSentAgain(st: MarketingIntakeChatState,
  field: string, value: string): string | undefined {
  const held = st.sentBack?.[field];
  const said = held ? since(st, held.turn) : [];
  if (!held || said.length === 0) return undefined;
  const plain = marketingSaidBare(held.value);
  const confirms = said.some(marketingConfirms);
  if (confirms && (marketingBareYes(value) || marketingConfirms(value))) {
    return held.value;
  }
  // a bare yes or no is never the fact itself
  if (marketingBareYes(value) || marketingBareNo(value)) return undefined;
  const same = marketingSaidBare(value) === plain;
  return same && (confirms
    || said.some((t) => marketingSaidBare(t).includes(plain)))
    ? held.value : undefined;
}

/** What was sent back, with this one. */
export const marketingSent = (held: SentBack, st:
MarketingIntakeChatState, field: string, value: string): SentBack =>
  ({ ...held, [field]: { value, turn: st.turns.length - 1 } });
