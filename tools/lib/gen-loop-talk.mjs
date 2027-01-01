// The loop-review channel (org/talk-channels.json), the worked pattern of
// a tools talk. The reviewer asked for changes; after the maker's
// answer the same reviewer reads the result and says it is settled, or
// what is still open. The words are the seat's own each time.
import { settledOf } from './strict-answer.mjs';
import { liftSeat } from './talk-seats.mjs';
import { rowsFor } from './gen-loop-part.mjs';
import { LoopRefusal } from './gen-loop-config.mjs';
import { answerOrFile, lastPoints, mendOrHold, quiet, readable }
  from './talk-quiet.mjs';
import { RULE_ASK, HAVE_ASK, LATER, onRoster, settle,
  talkProblems, unsettled } from './talks.mjs';
import { ruledText } from './talk-state.mjs';
import { onNewWork, Refused } from './talk-ruling.mjs';
import { askerCheck, checked } from './talk-seat.mjs';
import { unfinished } from './talk-unfinished.mjs';
import { usageContext, withUsage } from './usage.mjs';
import { roleWords } from './role-words.mjs';

export const TALK_FORM = {
  confirm: 'Confirm or not. You raised these points; read what was done. '
    + 'Answer one JSON object: {"settled":true|false,"words":"what you '
    + 'now accept, or what is still open"}.',
  rule: `Rule on this talk: the reviewer and the maker did not agree. ${
    RULE_ASK}`,
  have: `Say whether you have this ruling and what you now do. ${HAVE_ASK}`,
  // the two seats' list of faults is no ruling: the message asks for it
  lift: 'Answer what the message asks, with the one JSON object it names.',
};
TALK_FORM.ack = TALK_FORM.have;

/** A seat's own yes or no, or nothing. */
export function verdict(text) {
  const j = settledOf(text);
  if (!j) {
    throw new LoopRefusal('the confirmation says neither settled nor open');
  }
  return j;
}

/** The two seats of the talk: the job's maker and the reviewer. */
export function seatsOf(ctx) {
  const { reviewers, makers } = ctx.cfg.talk;
  const maker = [ctx.job.madeBy, usageContext().role].find(onRoster)
    ?? makers[ctx.job.kind];
  return { maker, reviewer: reviewers.find((r) => r !== maker) };
}

export const ruling = (id, body) => `--- you are ${id}, the manager above both `
  + `---\n${roleWords(id)}\n\n${body}`;

/** The talk `id` after the shared helper has filed its one held row, or
 * taken it away: in the job's folder, else on the record. */
export async function heldRowOf(ctx, id, seats) {
  try {
    await unfinished({ talks: ctx.record.talks, ...seats,
      ...rowsFor(ctx), matter: id, of: (t) => t.id === id });
  } catch (e) {
    if (e.name !== 'TalkHeld') throw e;
  }
  return ctx.record.talks.find((t) => t.id === id);
}

/** The talk about one review's points. `tools.ask` and `tools.applied`
 * are the loop's own; returns the text the talk ended on. */
export async function reviewTalk(ctx, review, first, tools) {
  const { ask, applied, handed, save } = tools;
  let text = first;
  const points = JSON.stringify(review.adjustments);
  const shown = () => `--- your points ---\n${points}\n\n--- outcomes ---\n${
    JSON.stringify(ctx.record.adjustments)}\n\n--- draft ---\n${text}`;
  const mend = async (what) => {
    const a = await applied(ctx, text, [{ what, where: 'the draft',
      rule: 'the review talk' }]);
    ctx.record.adjustments.push(...a.rows);
    text = a.text;
    return a.rows[0];
  };
  // the reviewer reads the ruled draft; on a no the earlier one stands. The
  // earlier one is kept on the record: the answer may come in a later run
  // a ruled draft on file and unread, as by a run that stopped, is what
  // the reviewer reads: never made again
  let made = false;
  const work = () => {
    if (!made) return ctx.record.unreadRuled ? ctx.record.beforeRuled : text;
    made = false;
    return text;
  };
  const unread = (t) => ctx.record.unreadRuled === ruledText(t);
  const remade = async (order, t) => {
    if (!unread(t)) {
      ctx.record.beforeRuled = text;
      if ((await mend(order)).outcome === 'refused') {
        // the maker's own "I cannot": an answer, so a try
        throw new Refused('the ruling was not applied');
      }
    }
    made = true;
  };
  const taken = async (t) => {
    // only new work gets here: filed as unread before anyone is asked
    ctx.record.unreadRuled = ruledText(t);
    const ok = await askerCheck(t, (task) => quiet(() => say(reviewer,
      'confirm', ctx.models.review, task)),
    { ruling: ruledText(t), draft: text },
    () => save?.(text));
    const no = !ok && t.turns.at(-1).kind === 'again';
    if (ok || no) delete ctx.record.unreadRuled;
    if (no) text = ctx.record.beforeRuled;
    return ok;
  };
  // read even where the run that made it used the last try
  const ruledDraft = () => Object.assign(checked(onNewWork(work, remade,
    { free: true }), taken), { unread });
  const { maker, reviewer } = seatsOf(ctx);
  // the reviewer confirms with the craft pages it reviewed with (4zi)
  const { service } = usageContext();
  const say = (seat, step, model, task) => withUsage({ role: seat,
    step: `loop-talk-${step}`, service },
  () => ask(ctx, step, model, handed(ctx, 'judge', task)));
  // a seat that says nothing, or whose call breaks, is filed and asked
  // again by the clock
  const rule = (t) => quiet(() => say(t.ruler, 'rule', ctx.models.review,
    ruling(t.ruler, shown())));
  const have = (who, t) => quiet(() => say(who, who === reviewer ? 'have'
    : 'ack', who === reviewer ? ctx.models.review : ctx.models.draft,
  `--- the ruling ---\n${t.answer}\n\n--- the text now ---\n${text}`));
  const lift = liftSeat((seat, task) => say(seat, 'lift', ctx.models.review,
    task));
  const id = `${ctx.job.id}/review`;
  const row = () => heldRowOf(ctx, id, { rule, have, lift,
    save: () => save?.(text) });
  await settle(ctx.record.talks, {
    id, channel: 'loop-review', about: points,
    opener: reviewer, answerer: maker, material: shown,
    // taken up, the answer on file stands: nothing new is opened
    answer: ctx.record.talks.length ? undefined
      : JSON.stringify(ctx.record.adjustments),
    read: (t) => answerOrFile(t, reviewer, () => say(reviewer, 'confirm',
      ctx.models.review, shown()), readable, () => save?.(text)),
    again: async (_, t) => {
      const what = lastPoints(t, reviewer);
      const row = await mendOrHold(t, maker, () => mend(what),
        () => save?.(text));
      return row === LATER ? LATER
        : `${row.outcome}: ${row.reason || what}`;
    },
    rule,
    act: ruledDraft(),
    have, lift,
    save: () => save?.(text),
  }).catch(async (e) => {
    await row();
    throw e;
  });
  const now = await row();
  if (unsettled(now)) {
    throw new LoopRefusal(talkProblems([now]).join('; '));
  }
  return text;
}
