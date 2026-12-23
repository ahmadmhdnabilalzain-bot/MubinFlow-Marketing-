// The receipt of a social piece (LEDGER 4zl, 4zt): which calls made and
// judged it, the guides each opened and those the seat says it followed,
// read off the job's usage lines and kept with the piece. A making or
// judging call that opened none means the piece is not shown.
import fs from "node:fs";
import path from "node:path";
import { rowOf, stepTable } from "./action-steps.mjs";
import { readUsage } from "./usage.mjs";

// the research and audit calls make nothing of a piece
const OUTSIDE = new Set(["guide-gap", "guide-audit"]);

const callOf = (l) => {
  const g = l.pool.guides ?? {};
  return { step: l.step, piece: g.piece ?? null,
    judged: !!g.actions?.length
      && g.actions.every((a) => a.startsWith("judge:")),
    actions: g.actions ?? [],
    opened: [...new Set((g.opened ?? []).map((x) => x.file))],
    followed: g.followed ?? null };
};

/** { piece, calls, unguided } of a piece: its own calls and those of
 * the whole set. Only the latest making of each artefact and the latest
 * reading of each step count: a piece made again is judged anew. */
export function receiptOf(lines, piece, table = stepTable()) {
  const calls = lines.filter((l) => l.pool && l.outcome === "ok"
    && !OUTSIDE.has(l.step)).map(callOf)
    .filter((c) => !c.piece || c.piece === piece);
  const last = new Map();
  for (const c of calls) {
    last.set(c.judged ? `read ${c.step}`
      : `made ${rowOf(c.step, table)?.artefact ?? c.step}`, c);
  }
  return { piece, calls, unguided: [...new Set([...last.values()]
    .filter((c) => !c.opened.length).map((c) => c.step))] };
}

/** Keeps the receipt beside the piece and says why it may not be shown;
 * [] when every call that counts opened a guide. */
export function receiptFaults({ dir, keepIn, piece }) {
  const got = receiptOf(readUsage(dir), piece);
  if (got.calls.length) {
    fs.mkdirSync(keepIn, { recursive: true });
    fs.writeFileSync(path.join(keepIn, `${piece}-receipt.json`),
      `${JSON.stringify(got, null, 1)}\n`);
  }
  return got.unguided.map((s) => `made without its guides at ${s}: make `
    + "it again from them");
}
