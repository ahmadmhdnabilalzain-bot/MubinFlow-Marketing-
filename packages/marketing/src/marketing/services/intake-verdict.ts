// The one gate (5dq): payment opens only on a verdict that read all that
// stands now. The reader gets the whole record in time order; a print of
// it is kept with the verdict, and any change of it makes that void.
import { createHash } from "node:crypto";
import type { MarketingIntakeChatState } from "@payroll/contract";
import { marketingConfirms } from "./intake-words";

type State = MarketingIntakeChatState;

export type MarketingRecordLine = { who: "client" | "team" | "us";
  text: string; at: string;
  /** For our team's ruling: the client's words it was given on. */
  on?: string };

const rulings = (st: Pick<State, "musts">) => Object.entries(st.musts ?? {})
  .flatMap(([line, m]) => m.ruling ? [{ line, on: m.words,
    // the turn of the words it was given on
    after: Math.max(0, ...m.said.split(",").filter(Boolean).map(Number)),
    ...m.ruling }] : []);

/** Every message of the client in order, our own beside them as what they
 * answer, and each ruling of our team right after the words it was given
 * on: whatever the client said later comes after it. A file read late
 * stands where it was sent. */
export function marketingRecordOf(st: State): MarketingRecordLine[] {
  const ruled = rulings(st);
  const aged = st.turns.map((t, n) => ({ t, n, age: t.of === undefined
    ? n : t.of + 0.5 })).sort((a, b) => a.age - b.age || a.n - b.n);
  return aged.flatMap(({ t, n }) => [{ text: t.text,
    at: t.of === undefined ? t.at : st.turns[t.of]?.at ?? t.at,
    who: t.from === "client" ? "client" as const : "us" as const },
  ...ruled.filter((r) => r.after === n).map((r) => ({
    who: "team" as const, text: `${r.line}: ${r.value}`, on: r.on,
    at: st.floor[r.line]?.at ?? t.at }))]);
}

/** The print of what stands: the order, the client's words and files, our
 * team's rulings and the value on each line. */
export function marketingStandingPrint(st: State): string {
  return createHash("sha256").update(JSON.stringify([st.order,
    st.turns.filter((t) => t.from === "client").map((t) => [t.text, t.at]),
    (st.uploads ?? []).map((u) => [u.ref, u.name, u.summary]),
    rulings(st).map((r) => [r.line, r.row, r.value, r.on, r.after,
      st.floor[r.line]?.at ?? ""]),
    Object.keys(st.floor).sort().map((f) => {
      const at = st.floor[f]!;
      return [f, at.value, at.said ?? "", at.file ?? "",
        at.toRead?.reply ?? ""];
    })])).digest("hex");
}

/** Whether the verdict on file read all that stands now. */
export const marketingVerdictStands = (st: State) =>
  marketingUnreadYet(st).length === 0
  && st.review?.print === marketingStandingPrint(st);

/** The files on the record that nothing has read yet: no yes covers
 * them. */
export const marketingUnreadYet = (st: State) =>
  (st.uploads ?? []).filter((u) => u.reading || u.waiting)
    .map((u) => u.name);

/** What the client typed for a line, where it says more than yes; a row
 * quotes their own words, never the seat's value. */
export function marketingLineWords(st: State, said: string | undefined) {
  return (said ?? "").split(",").filter(Boolean)
    .map((n) => st.turns[Number(n)])
    .filter((t) => t?.from === "client" && !marketingConfirms(t.text))
    .map((t) => t!.text).join("\n");
}

/** The client's latest message that says more than yes, and its turn. */
export function marketingLatest(st: State) {
  const n = st.turns.map((t) => t.from === "client"
    && !t.text.startsWith("[the ") && !marketingConfirms(t.text))
    .lastIndexOf(true);
  return n < 0 ? undefined : { words: st.turns[n]!.text, said: String(n) };
}

/** A renewed row keeps what it quoted and adds the newer words; where
 * that is too long for a row, the newest end of it. */
export function marketingRenewed(was: string, newer: string): string {
  const all = `${was}\n${newer}`;
  return all.length <= 600 ? all : `…${all.slice(-598)}`;
}

export const marketingLatestWords = (st: State) =>
  marketingLatest(st)?.words ?? "";
