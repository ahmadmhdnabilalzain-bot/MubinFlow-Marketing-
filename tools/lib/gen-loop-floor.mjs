// The loop record of a floor-guidelines run (LEDGER 4ty): the run is
// already the five steps in its own form, a writer (Sonnet) drafts the
// parts, the checker (Opus) reviews them, a part sent back is written
// again, and an accepted run is the final. The pool segments reach both
// seats at the door (service "website"); this files the record.
import crypto from "node:crypto";
import fs from "node:fs";
import { poolBlock } from "./gen-loop-pool.mjs";
import { loopConfig } from "./gen-loop-config.mjs";

const hashOf = (files) => crypto.createHash("sha256").update(files.map(
  (f) => fs.readFileSync(f)).reduce((a, b) => Buffer.concat([a, b]),
  Buffer.alloc(0))).digest("hex");

/** `run`: what marketingFloorGuidelines returned; `models`: { writer,
 * checker }. The record, with the final hash of the written files. */
export function floorLoopRecord(job, run, models, cfg = loopConfig()) {
  const ok = run.status === "accepted";
  const rounds = run.guidelines?.rounds ?? 0;
  const step = (name, status) => ({ name, status });
  return { version: 1, job, kind: "text", service: "website",
    pool: { segments: poolBlock(["website"], cfg).segments },
    steps: [step("pool", "done"), step("draft", "done"),
      step("review", "done"), step("adjust", rounds > 0 ? "done"
        : "none-needed"), step("final", ok ? "done" : "held")],
    draftModel: models.writer, reviewModel: models.checker,
    // a review point is a guideline the checker refused: its talk says so.
    // A round sent back by a code gate alone holds no review point
    adjustments: (run.talks ?? []).map((t) => ({
      what: "write the refused guideline again", where: t.id,
      rule: "the checker's reasons", outcome: "applied" })),
    talks: run.talks ?? [],
    status: ok ? "final" : "held",
    ...(ok && run.files?.length ? { finalHash: hashOf(run.files) } : {}) };
}
