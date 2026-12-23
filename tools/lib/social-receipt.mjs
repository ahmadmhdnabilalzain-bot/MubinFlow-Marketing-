// The receipt of a social piece or a website document (LEDGER 4zl,
// 4zt): which calls made and judged it, the guides each opened and those
// the seat says it followed, read off the job's usage lines and kept with
// the work. A making or judging call that opened none means the work is
// not shown.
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

/** The steps of a website document: its own name, or its row. */
const stepsOf = (artifact, table) => {
  const own = table.artifacts[artifact];
  return new RegExp(own ? [own.join ?? own].flat().join("")
    : `^(answers-)?${artifact}(-|$)`);
};

/** Keeps the receipt beside the work and says why it may not be shown;
 * [] when every call that counts opened a guide. `piece`: a social
 * piece; `artifact`: a website document, by its steps. */
export function receiptFaults({ dir, keepIn, piece, artifact }) {
  const table = stepTable();
  const steps = artifact && stepsOf(artifact, table);
  const lines = readUsage(dir).filter((l) => !steps || steps.test(l.step));
  const got = receiptOf(lines, piece ?? artifact, table);
  if (got.calls.length) {
    fs.mkdirSync(keepIn, { recursive: true });
    fs.writeFileSync(path.join(keepIn, `${piece ?? artifact}-receipt.json`),
      `${JSON.stringify(got, null, 1)}\n`);
  }
  return got.unguided.map((s) => `made without its guides at ${s}: make `
    + "it again from them");
}
