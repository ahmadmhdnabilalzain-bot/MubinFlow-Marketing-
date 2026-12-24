// The rule reader's stand-in for tests and scenarios (no model, no
// spend): nothing found, every note from code answered "no breach".
import { SYSTEM } from "./rule-reader.mjs";

export const isRuleRead = (c) => c?.system === SYSTEM;

export function ruleAnswer(task) {
  const block = String(task).split("--- notes from code")[1] ?? "";
  const notes = [...block.split("\n--- your earlier")[0]
    .matchAll(/^(\d+)\. "/gm)].map((m) => ({ index: Number(m[1]),
    breaks: false, why: "read in context: it breaks no rule" }));
  return JSON.stringify({ findings: [], notes, setAside: null });
}
