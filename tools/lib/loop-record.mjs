// The loop's prompts on record (LEDGER 5bq): the generation loop has the
// write, the second reading and the adjustments in hand, so it files the
// record the gateway asks for before each render it pays.
import { jobCraft } from './craft-handover.mjs';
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
  ? `\n\nThe prompt ends with these words exactly: ${fixed.join(' ')}` : '');

/** The fixed words a plan lacks. */
export const missingWords = (plan, fixed = []) => fixed.filter((f) =>
  !String(plan).includes(f.trim()));

/** Files the record of `plan` for the render about to be paid. A job of
 * no maker (words only) files none. */
export function recordPlan(ctx, plan) {
  const files = ['write', 'judge'].flatMap((v) =>
    jobCraft(ctx.job, v)?.files ?? []);
  if (!files.length) return;
  const { writer, review, followed } = ctx.prompt;
  const model = ctx.job.model ?? ctx.job.maker;
  if (!model) return;
  fileRecord(buildRecord({ prompt: plan, model, seat: ctx.job.seat,
    writerModel: ctx.models.draft, writerCallId: writer,
    reviewCallId: review, followed, guides: files,
    adjustments: ctx.record.adjustments }), { draws: ctx.job.draws ?? 1 });
}
