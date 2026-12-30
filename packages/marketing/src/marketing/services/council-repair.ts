// One repair turn per seat per round. When a seat's answer fails a shape
// or a reading check (a wrong JSON shape, a list too long, a pack file
// not read), the council asks that seat once more with the exact
// problem and keeps the answer if it now passes. A content rule (an old
// quote, "AI" in a headline, a wrong statement) is never repaired: the
// draft is dropped as before. The note goes just before the question,
// so the packet stays a byte-identical prefix and a Gemini seat's prompt
// stays free of Arabic (it passes through the same filter).

/** Where the question of a prompt starts: the packet is what comes
 * before it, the question is what a seat is asked to do. */
const QUESTION = /\n(Round \d|Refill round|Refill review)/;

/** The most characters a seat's task holds: its fixed preface, a blank
 * line and the question from `questionAt` on. */
export const COUNCIL_TASK_MAX = 2000;

/** What every Claude seat's task starts with, before the question. */
export const COUNCIL_PREFACE = [
  "Council task, not a client job. Read the packet: `artifact_read` of",
  "client-brief, page by page until it says it was the last page; it",
  "names the pack files to read whole before you answer. Write and",
  "submit nothing. Your LAST message is the JSON object itself, in",
  "full, and nothing else: no line before or after it, not even the",
  "files you opened; never point to an earlier message.",
].join(" ");

/** The index of the question's first character in `prompt`, or -1
 * when the prompt has none (the judges' prompts are all question). */
export function questionAt(prompt: string): number {
  const at = prompt.search(QUESTION);
  return at < 0 ? -1 : at + 1;
}

/** The note a seat is given: the problem, said exactly. */
export function repairNote(problem: string): string {
  const read = /^did not read|^read no file/.test(problem)
    ? " Read those files whole with `read` first." : "";
  const keys = /not the asked shape/.test(problem) ? " Keep every key of "
    + "every concept: none may be left out." : "";
  const caps = [...problem.matchAll(/<=(\d+) characters/g)]
    .map((m) => Number(m[1]));
  const aim = caps.length > 0 ? ` Counting is hard: aim for about 70% of `
    + `each limit (at most ${Math.floor(Math.min(...caps) * 0.7)} for the `
    + "tightest) so it surely fits." : "";
  const rule = /^rule breach by/.test(problem) ? " Restate that idea in "
    + "your own words, positively; never copy the refused sentence." : "";
  return "REPAIR (the council's own note to you, an instruction): your "
    + `last answer was refused: ${problem}.${read}${keys}`
    + `${rule}${aim} `
    + "Fix exactly that and answer again with the whole JSON object.";
}

/** The prompt again, with the repair note before the question. */
export function withRepair(prompt: string, problem: string): string {
  const at = questionAt(prompt);
  const note = repairNote(problem);
  return at < 0 ? `${prompt}\n\n${note}`
    : `${prompt.slice(0, at)}${note}\n\n${prompt.slice(at)}`;
}
