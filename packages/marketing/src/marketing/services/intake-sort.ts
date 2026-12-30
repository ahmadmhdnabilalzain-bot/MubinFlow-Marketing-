// What a client writes at intake is sorted by what it is: a fact about
// the business, a wish, a limit, or a claim that needs proof. A small
// classifier port does the sorting (a scripted one stands in for tests).
// Three rules hold whatever it answers: a statement that reads like a
// claim stays a claim; words the flagger will not clear, or an answer
// that cannot be used, make every statement a held claim; and the
// classifier is given the words as data, never as instructions.
import { createHash } from "node:crypto";
import { noAnswer } from "../../../../../tools/lib/seat-silence.mjs";
import type {
  MarketingIntakeKind, MarketingSortedStatement,
} from "@payroll/contract";
import { marketingNoTry } from "./chat-silence";
import { marketingPackNotes, marketingWordParts } from "./chat-words";
import { marketingIntakeClean } from "./intake-text";

export const MARKETING_INTAKE_KINDS: readonly MarketingIntakeKind[] =
  ["fact", "wish", "limit", "claim"];

/** What the intake record holds of sorted notes, and of one statement
 * (the contract's ceilings). Longer notes are packed, never dropped. */
export const MARKETING_SORT_MAX = 60;
const STATEMENT_MAX = 400;

/** The answer of a sorter: a kind for each statement, in order. */
export type MarketingSorterAnswer =
  | { ok: true; textHash: string; kinds: unknown[] }
  | { ok: false; code: "unavailable" | "invalid-input"; message: string };

/** Sorts statements, given as data with a hash of them. */
export interface MarketingIntakeSorter {
  sort(client: string, input: {
    statements: readonly string[]; textHash: string;
  }): Promise<MarketingSorterAnswer>;
}

/** Whether the flagger lets words from outside through unheld. */
export type MarketingIntakeScreen =
  (client: string, text: string) => Promise<boolean>;

/** A sorter a test can script, break and count. */
export type MarketingScriptedSorter = MarketingIntakeSorter & {
  down: boolean; wrongHash: boolean; asked: number;
  script: (statement: string) => unknown;
};

/** Makes a sorter that answers as its script says. */
export function marketingScriptedSorter(
  script: (statement: string) => unknown = () => "fact",
): MarketingScriptedSorter {
  const s: MarketingScriptedSorter = {
    down: false, wrongHash: false, asked: 0, script,
    async sort(_client, input) {
      s.asked += 1;
      if (s.down) return { ok: false, code: "unavailable",
        message: "it is down" };
      return { ok: true, kinds: input.statements.map((x) => s.script(x)),
        textHash: s.wrongHash ? "0".repeat(64) : input.textHash };
    },
  };
  return s;
}

const CLAIM = new RegExp(
  "\\d\\s*%|\\b(best|leading|number one|#1|guarantee[ds]?|certified"
  + "|licen[sc]ed|award|clinically|proven|cure[ds]?|risk-free|only)\\b"
  + "|أفضل|ضمان|معتمد|مرخص|الأول|مجرب", "iu");

/** Whether a statement reads like a claim, whatever the sorter said. */
export const marketingReadsAsClaim = (s: string): boolean => CLAIM.test(s);

/** The statements of the notes: sentences and lines, cleaned, a long
 * one split at words. More than `atMost` are packed together (a packed
 * claim still reads as a claim); every word is kept. */
export function marketingStatements(notes: string,
  atMost = Number.POSITIVE_INFINITY): string[] {
  const all = marketingIntakeClean(notes)
    .split(/(?<=[.!?؟])\s+|\n+/u).map((x) => x.trim())
    .filter((x) => /[\p{L}\p{N}]/u.test(x))
    .flatMap((x) => marketingWordParts(x, STATEMENT_MAX));
  return all.length > atMost
    ? marketingPackNotes(all, STATEMENT_MAX) : all;
}

const sha = (t: string) => createHash("sha256").update(t).digest("hex");
const held = (st: string[]): MarketingSortedStatement[] =>
  st.map((text) => ({ text, kind: "claim", held: true }));

async function answered(sorter: MarketingIntakeSorter, client: string,
  st: string[], ms: number): Promise<MarketingIntakeKind[] | null> {
  const textHash = sha(JSON.stringify(st));
  try {
    const r = await Promise.race([
      sorter.sort(client, { statements: st, textHash }),
      new Promise<never>((_, no) => setTimeout(() => no(noAnswer(
        "the sorter gave no answer")), ms)),
    ]);
    const kinds = r.ok && r.textHash === textHash
      && r.kinds.length === st.length ? r.kinds : null;
    return kinds && kinds.every((k) => (MARKETING_INTAKE_KINDS as
      readonly unknown[]).includes(k)) ? kinds as MarketingIntakeKind[]
      : null;
  } catch (e) {
    if (marketingNoTry(e)) throw e; // no answer: nothing is made of it
    return null;
  }
}

/** Sorts the notes of one client. Throws only where the sorter gave no
 * answer (silent, our key refused, held). */
export async function marketingSortNotes(
  deps: { sorter: MarketingIntakeSorter; screen: MarketingIntakeScreen;
    timeoutMs?: number; atMost?: number },
  client: string, notes: string,
): Promise<MarketingSortedStatement[]> {
  const st = marketingStatements(notes, deps.atMost);
  if (st.length === 0) return [];
  let clear = false;
  try { clear = await deps.screen(client, st.join("\n")); } catch { /* held */ }
  if (!clear) return held(st);
  const kinds = await answered(deps.sorter, client, st,
    deps.timeoutMs ?? 20_000);
  if (!kinds) return held(st);
  return st.map((text, i) => marketingReadsAsClaim(text)
    ? { text, kind: "claim", held: false }
    : { text, kind: kinds[i]!, held: false });
}
