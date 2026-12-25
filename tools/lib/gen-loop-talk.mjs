// The loop-review channel (org/talk-channels.json), the worked pattern of
// a tools talk. The reviewer asked for changes; after the maker's
// answer the same reviewer reads the result and says it is settled, or
// what is still open. The words are the seat's own each time.
import { jsonOf } from './gen-loop-record.mjs';
import { readAnswer } from './gen-loop-answer.mjs';
import { LoopRefusal } from './gen-loop-config.mjs';
import { settle } from './talks.mjs';

export const TALK_FORM = {
  confirm: 'Confirm or not. You raised these points; read what was done. '
    + 'Answer one JSON object: {"settled":true|false,"words":"one line: '
    + 'what you now accept, or what is still open"}.',
  rule: 'Rule on this talk: the reviewer and the maker did not agree. '
    + 'Answer with your decision in a few lines.',
  have: 'Say in one line that you have this ruling and what you now do.',
};
TALK_FORM.ack = TALK_FORM.have;

function verdict(text) {
  const j = jsonOf(text, 'the confirmation');
  if (typeof j.settled !== 'boolean' || typeof j.words !== 'string'
    || !j.words.trim()) {
    throw new LoopRefusal('the confirmation says neither settled nor open');
  }
  return j;
}

/** The talk about one review's points. `tools.ask` and `tools.applied`
 * are the loop's own; returns the text the talk ended on. */
export async function reviewTalk(ctx, review, first, tools) {
  const { ask, applied, handed } = tools;
  let text = first;
  const points = JSON.stringify(review.adjustments);
  const shown = () => `--- your points ---\n${points}\n\n--- outcomes ---\n${
    JSON.stringify(ctx.record.adjustments)}\n\n--- draft ---\n${text}`;
  const mend = async (what) => {
    const a = await applied(ctx, text, [{ what, where: 'the draft',
      rule: 'the review talk' }]);
    ctx.record.adjustments.push(...a.rows);
    text = a.text;
    return `${a.rows[0].outcome}: ${a.rows[0].reason || what}`;
  };
  // the reviewer confirms with the craft pages it reviewed with (4zi)
  const say = (step, model, task) => ask(ctx, step, model,
    handed(ctx, 'judge', task));
  await settle(ctx.record.talks ??= [], {
    id: `${ctx.job.id}/review`, channel: 'loop-review', about: points,
    opener: 'reviewer', answerer: ctx.job.madeBy ?? 'maker',
    answer: JSON.stringify(ctx.record.adjustments),
    read: () => readAnswer((t) => say('confirm', ctx.models.review, t),
      shown(), verdict),
    again: mend,
    rule: async () => {
      const words = await say('rule', ctx.models.review, shown());
      await mend(words);
      return words;
    },
    have: (who, t) => say(who === 'reviewer' ? 'have' : 'ack',
      who === 'reviewer' ? ctx.models.review : ctx.models.draft,
      `--- the ruling ---\n${t.answer}`),
  });
  return text;
}
