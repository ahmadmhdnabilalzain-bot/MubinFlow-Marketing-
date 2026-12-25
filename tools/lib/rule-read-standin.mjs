// The rule reader's stand-in for tests and scenarios (no model, no
// spend): nothing found, every note from code answered "no breach".
import { isRuleSystem } from "./rule-reader.mjs";

export const isRuleRead = (c) => isRuleSystem(c?.system);

const answered = (block) => [...block.split("\n--- your earlier")[0]
  .matchAll(/^(\d+)\. "/gm)].map((m) => ({ index: Number(m[1]),
  breaks: false, why: "read in context: it breaks no rule" }));

const row = (part) => ({ findings: [], setAside: null,
  notes: answered(part.split("--- notes from code")[1] ?? "") });

/** The reader asked whether a draft it now reads clean stands. */
const CONFIRMING = 'Your reading of the draft now found no fault.';

export function ruleAnswer(task) {
  if (String(task).startsWith(CONFIRMING)) {
    return JSON.stringify({ settled: true, words: 'It stands now.' });
  }
  const parts = String(task).split(/^--- draft (.+) ---$/m);
  if (parts.length < 3) return JSON.stringify(row(String(task)));
  const drafts = [];
  for (let i = 1; i < parts.length; i += 2) {
    drafts.push({ id: parts[i], ...row(parts[i + 1]) });
  }
  return JSON.stringify({ drafts });
}
