// A conversation and its judgement as a page a person can read.
import type { Record } from "./converse";
import type { Guesses, Reading } from "./judge";

export function writeUp(r: Record, service: string, score: number,
  pass: boolean, reading: Reading, stranger: Guesses): string {
  const talk = r.turns.map((t) => `**${t.n}. ${t.from}**${t.ms
    ? ` (${Math.round(t.ms / 1000)} s)` : ""}: ${t.text}`).join("\n\n");
  const marks = Object.entries(reading.marks)
    .map(([k, v]) => `${k} ${v}`).join(", ");
  return [`# ${r.clientId} (${service}): ${score} of 100, ${
    pass ? "PASS" : "FAIL"}, ${r.ending}`, "", "## Judgement", "",
  reading.verdict, "", `Marks: ${marks}.`, "",
  `Worst turn ${reading.worstTurn.turn}: ${reading.worstTurn.why}`, "",
  `Facts that matter and never came out: ${
    reading.missedFacts.join(", ") || "none"}.`, "", "## Failures", "",
  ...reading.failures.map((f) => `- turn ${f.turn}, ${f.cause}: ${
    f.what} Mend: ${f.mend}`), "", "## What a specialist would guess", "",
  ...stranger.guesses.map((g) => `- ${g.matters ? "MATTERS " : ""}${
    g.step}: ${g.what}`), "", "## The conversation", "", talk, ""]
    .join("\n");
}
