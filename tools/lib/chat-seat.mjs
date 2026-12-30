// The words of a chat reply's seats: what the maker is told and answers
// with, and the owner-terms gate on what is said.
import { clientTextFaults } from "./owner-terms-gate.mjs";
import { madeJson } from "./gen-loop-record.mjs";

export const carried = (segs) => segs
  .map((s) => `## segment ${s.id}\n${s.text}`).join("\n\n");
export const NOTE = "\n\nAdjust your reply as told, say it again whole "
  + "(a reply given by a tool: call it again, the whole reply in `say`), "
  + "and end with a fenced block ```outcomes holding {\"outcomes\":[{\"index\","
  + '"status":"applied|refused","reason"}]}.';
export const OUT = /```outcomes\s*([\s\S]*?)```/;
/** The outcomes of a reply; [] when the block cannot be read. */
export const outcomesOf = (block) => {
  try { return [].concat(madeJson(block, "the outcomes").outcomes ?? []); }
  catch { return []; }
};

/** The words of the maker's outcomes: its status and its reason. */
export const told = (rows) => rows.map((r) =>
  [r.outcome, r.reason].filter(Boolean).join(": ")).join("; ");

/** The owner-terms gate at the chat's exit: a fault per line. */
export const ownerTerms = (services) => (t) => clientTextFaults(t,
  `reply:${services.join(",")}`).map((f) =>
  `${f.id}: the term "${f.term}" (line ${f.line})`);
