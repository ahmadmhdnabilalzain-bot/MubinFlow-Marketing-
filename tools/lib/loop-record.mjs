// The loop's prompts on record (LEDGER 5bq): the generation loop has the
// write, the second reading and the adjustments in hand, so it files the
// record the gateway asks for before each render it pays.
import { craftMap, jobCraft } from './craft-handover.mjs';
import { LoopRefusal } from './gen-loop-config.mjs';
import { MOST_FAILED } from './paid-call.mjs';
import { buildRecord, fileRecord } from './prompt-record.mjs';

/** What the second reading is asked for beside its adjustments. */
export const FOLLOWED = ' Add "followed": ["at least one line of the craft '
  + 'pages above that the draft follows, quoted word for word"].';

/** The guide lines a review answer quotes; [] when it quotes none. */
export function followedOf(text) {
  const found = /\{[\s\S]*\}/.exec(String(text));
  if (!found) return [];
  let got;
  try { got = JSON.parse(found[0]); } catch (e) {
    if (!(e instanceof SyntaxError)) throw e;
    return [];
  }
  return Array.isArray(got.followed)
    ? got.followed.filter((l) => typeof l === 'string') : [];
}

/** Fixed words a maker needs, told to the writer: the reviewed prompt
 * holds them, and code adds nothing after the review. */
export const fixedWords = (fixed = []) => (fixed.length
  ? '\n\nThe prompt holds these words exactly:\n'
    + fixed.map((f) => f.trim()).join('\n') : '');

/** Why a media prompt may not be sent; [] when it may. */
export const unsendable = (job, text) => [...(job.fixed ?? [])
  .filter((f) => !text.includes(f.trim()))
  .map((f) => `it lacks the words "${f.trim()}"`),
...(job.faults?.(text) ?? [])];

/** A media prompt as it may be sent: it holds the job's fixed words and
 * passes `job.faults`; else it goes back to the writer with why. */
export function sendable(job, text) {
  const why = unsendable(job, text);
  if (why.length) throw new LoopRefusal(`the prompt may not be sent: ${
    why.join('; ')}`);
  return text;
}

/** Files the record of `plan` for the render about to be paid. A job of
 * no maker (words only) files none. */
export function recordPlan(ctx, plan) {
  const files = ['write', 'judge'].flatMap((v) =>
    jobCraft(ctx.job, v)?.files ?? []);
  if (!files.length) return;
  const { writer, review, followed } = ctx.prompt;
  // the maker whose guide the writer was handed (jobCraft's own choice)
  const kind = ctx.job.makerKind ?? ctx.job.kind;
  const model = ctx.job.model ?? craftMap().defaultModel[
    kind === 'voice' ? 'sound' : kind];
  fileRecord(buildRecord({ prompt: plan, model,
    seat: ctx.job.seat ?? 'generation-loop',
    writerModel: ctx.models.draft, writerCallId: writer,
    reviewCallId: review, followed, guides: files,
    // each candidate may be sent as often as the paid door sends a take:
    // its second send of a failed one is the same reviewed prompt
    adjustments: ctx.record.adjustments }),
  { draws: (ctx.job.draws ?? 1) * MOST_FAILED });
}
