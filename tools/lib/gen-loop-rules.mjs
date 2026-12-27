// The rule read of the generation loop (LEDGER 5br): the shared reader
// (rule-reader.mjs) reads the adjusted draft against the service's whole
// rule sections, the writer mends what it finds, the same reader reads
// again. A finding still open, or a draft it cannot correct, stops the
// piece: it is refused with the reader's record, never dropped silently.
import { LoopRefusal } from "./gen-loop-config.mjs";
import { mendRules } from "./rule-reader.mjs";
import { wordNotes } from "./word-notes.mjs";

export class PieceBlocked extends LoopRefusal {
  constructor(job, record) {
    const why = record.status === "set-aside" ? record.reason
      : record.findings.map((f) => `${f.file}:${f.line} "${f.words}"`
        + ` (${f.why})`).join("; ");
    super(`piece ${job} is ${record.status}: ${why}`);
    this.record = record;
  }
}

/** The reader runs on the real pool; a test with a stubbed pool gives
 * its own sections through `ports.sections`. */
export const readsRules = (cfg, ports) => !cfg.stubPool || !!ports.sections;

/** The findings as the adjustments the writer applies. */
const asAdjustments = (findings) => findings.map((f) => ({
  what: f.fix ?? f.answer, where: f.words ?? f.word,
  rule: f.file ? `${f.file}:${f.line}` : "a note the reader upheld" }));

/** `apply(draft, adjustments)` is the loop's own adjust step. Returns
 * the draft the reader passed, and records the read on the piece. */
export async function ruleStep(ctx, draft, apply) {
  const { job, ports, models, record } = ctx;
  const ask = async (r) => {
    const a = await ports.model({ channel: "rule-read",
      step: "review", model: models.review,
      system: r.system, task: r.task, files: r.files,
      segments: ctx.pool.segments, job, read: r.read });
    record.calls.push({ step: "rules", model: a.model ?? models.review,
      segments: ctx.pool.segments.map((s) => s.sha) });
    return { text: a.text, model: a.model ?? models.review };
  };
  const out = await mendRules({ draft, ask, services: ctx.pool.services,
    sections: ports.sections?.(job), role: job.madeBy,
    notes: [...job.notes ?? [], ...wordNotes(draft, ctx.pool.services)],
    talks: record.rules?.talks,
    // filed beside the piece: a held round run again pays for nothing twice
    kept: ctx.part?.kept, rows: ctx.part?.rows, job: ctx.part?.job,
    write: async (d, f) => (await apply(ctx, d, asAdjustments(f))).text });
  record.rules = out.record;
  if (out.record.status !== "clear") {
    throw new PieceBlocked(job.id, out.record);
  }
  return out.draft;
}
