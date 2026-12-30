// The blind bench (LEDGER 4lk): the council's five and the owner's
// five are shown unlabelled, in an order chosen by chance, to each
// member in turn. A set that loses is refused. Both sets are written
// in the same plain form, so form does not give either away.
import type {
  MarketingCouncilBench, MarketingCouncilPick,
} from "@payroll/contract";
import { marketingSpoken } from "@payroll/contract";
import { z } from "zod";
import { aloneOf } from "../../../../../tools/lib/strict-answer.mjs";

/** The owner's numbered items, as plain lines. Fewer than five is an
 * error: the reference is not the owner's five. */
export function referenceItems(text: string): string[] {
  const items = text.split("\n").map((l) => /^\s*\d+\.\s+(.+)$/.exec(l)?.[1])
    .filter((x): x is string => x !== undefined)
    .map((x) => x.replace(/\*\*/g, "").replace(/\s+/g, " ").trim());
  if (items.length < 5) throw new Error("the bench reference holds fewer "
    + "than five numbered concepts");
  return items.slice(0, 5);
}

/** One of the council's concepts in the form of the owner's lines. */
export function councilItems(picks: MarketingCouncilPick[]): string[] {
  return picks.map(({ draft: d }) => `${d.headline}. ${d.centralIdea}. `
    + `${d.heroTreatment}. ${d.motion}. For: ${d.message}`);
}

const SYSTEM = [
  "You judge two sets of five landing-page concepts for a UAE business",
  "suite. You do not know who wrote either. Judge the sets, not the",
  "wording: boldness, how different the five are from each other, and",
  'fit for the business. Answer {"better": "X" | "Y" | "tie", "why":',
  "all your reasons, in full}.",
].join(" ");

const Verdict = z.object({ better: z.enum(["X", "Y", "tie"]),
  why: z.string() });

function prompt(x: string[], y: string[]): string {
  const set = (n: string, l: string[]) => `Set ${n}\n`
    + l.map((t, i) => `${i + 1}. ${t}`).join("\n");
  return `${set("X", x)}\n\n${set("Y", y)}`;
}

/** What a member is asked: the two sets, in the order its coin gave.
 * `flip` is true when the owner's set is shown first, as X. */
export function benchPrompt(ours: string[], theirs: string[],
  flip: boolean): string {
  return flip ? prompt(theirs, ours) : prompt(ours, theirs);
}

export const BENCH_SYSTEM = SYSTEM;

/** A member's verdict, mapped back to the sets: which one it chose. */
export function readVerdict(text: string, flip: boolean):
  { verdict: "council" | "reference" | "tie"; why: string } {
  const v = Verdict.parse(aloneOf(text));
  if (!marketingSpoken(v.why)) {
    throw new Error("the member gave no words for its verdict");
  }
  const council = flip ? "Y" : "X";
  return { why: v.why,
    verdict: v.better === "tie" ? "tie"
    : v.better === council ? "council" : "reference" };
}

/** The majority of the verdicts. No verdict at all is an error. */
export function benchResult(judges: MarketingCouncilBench["judges"]):
  MarketingCouncilBench {
  if (judges.length === 0) throw new Error("no member gave a verdict");
  const won = judges.filter((j) => j.verdict === "council").length;
  const lost = judges.filter((j) => j.verdict === "reference").length;
  return { judges, result: won > lost ? "won" : won < lost ? "lost"
    : "tied" };
}
