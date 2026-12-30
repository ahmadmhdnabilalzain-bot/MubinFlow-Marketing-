// Lines of the list the agent filled from what it read (LEDGER 5dq):
// kept with where and on which day, marked `read`, shown to the client
// and closed only on their yes. Two places that differ fill nothing.
import type { MarketingIntakeChatState } from "@payroll/contract";
import type { MarketingIntakeAgentTurn } from "./intake-chat-apply";
import { marketingIntakeLine, marketingLineRefusal }
  from "./intake-lines";
import { marketingWords } from "./chat-words";

type State = MarketingIntakeChatState;
const flat = (s: string) => marketingWords(s).toLowerCase()
  .replace(/\s+/g, " ");

function fault(st: State, f: { field: string; from: string[] },
  value: string, say: string): string | undefined {
  const q = marketingIntakeLine(st.service, f.field);
  if (q === undefined) return `"${f.field}" is not a line of the list`;
  if ((q.readFrom ?? []).length === 0) {
    return `"${f.field}": only the client knows it: ask them`;
  }
  if (f.from.length === 0) return `"${f.field}": say where it was read`;
  const no = marketingLineRefusal(q, value);
  if (no) return no;
  return flat(say).includes(flat(value)) ? undefined
    : `"${f.field}": show the client in \`say\`, in the same words, what `
      + "you found, with where, and ask if it is right";
}

/** The floor with what this turn says was read, and why not. */
export function marketingFoundTaken(st: State,
  t: MarketingIntakeAgentTurn, floor: State["floor"], at: string) {
  const out = { ...floor };
  const prefilled = { ...st.prefilled };
  const readFrom = { ...st.readFrom };
  const problems: string[] = [];
  const found = t.found ?? [];
  for (const f of found) {
    const v = marketingWords(f.value);
    if (found.some((x) => x.field === f.field
      && flat(x.value) !== flat(v))) {
      problems.push(`"${f.field}": two places differ: put neither in `
        + "`found`, show both and ask which is right");
      continue;
    }
    // what the client has said stands
    if (out[f.field]?.said !== undefined) continue;
    const why = v === "" || v.length > 600 ? `"${f.field}" needs a value `
      + "of 600 characters at most" : fault(st, f, v, t.say);
    if (why) { problems.push(why); continue; }
    out[f.field] = { value: v, at };
    prefilled[f.field] = "read";
    readFrom[f.field] = { from: f.from.slice(0, 6), day: at.slice(0, 10) };
  }
  return { floor: out, prefilled, readFrom, problems };
}
