// The chat-reply channel (org/talk-channels.json): the reviewer whose
// points changed a reply to a client reads the changed reply before it
// is sent. The client waits, so after two rounds the manager above both
// rules; the maker applies the ruling and both sides confirm having it.
import { createHash } from 'node:crypto';
import path from 'node:path';
import { LoopRefusal } from './gen-loop-config.mjs';
import { ruling, seatsOf, TALK_FORM, verdict } from './gen-loop-talk.mjs';
import { spoken } from './seat-words.mjs';
import { settle, talksAt } from './talks.mjs';
import { jobDir } from './usage.mjs';

export const CHAT_ROUNDS = 2;

/** The talks of a reply: filed in the job's folder where there is one. */
function book(ctx, key) {
  const dir = ctx.dir ?? (ctx.root && ctx.job
    ? jobDir(ctx.root, ctx.job) : null);
  if (!dir) return { talks: [], save: undefined };
  const tag = createHash('sha256').update(key).digest('hex').slice(0, 16);
  return talksAt(path.join(dir, 'talks', `chat-${tag}.json`));
}

/** `o`: { ctx, cfg, key, points, reply, words (the maker's answer),
 * adjust(what) -> { words, text }, say(model, system, task) }. Gives
 * { text: the reply to send, talks }. */
export async function replyTalk(o) {
  const { cfg, ctx } = o;
  const { maker, reviewer } = seatsOf({ cfg, job: { kind: 'text',
    madeBy: ctx.role } });
  const { talks, save } = book(ctx, o.key);
  let text = o.reply;
  const points = JSON.stringify(o.points);
  const shown = (t) => `--- your points ---\n${points}\n\n--- the talk `
    + `---\n${t.turns.map((x) => `${x.by} (${x.kind}): ${x.text}`)
      .join('\n')}\n\n--- the reply now ---\n${text}`;
  const say = (who, system, task, read) => spoken((words) => o.say(who,
    who === maker ? cfg.models.draft : cfg.models.review, system, words),
  task, read);
  const adjust = async (what) => {
    const a = await o.adjust(what);
    text = a.text;
    return a;
  };
  await settle(talks, {
    id: `${ctx.job ?? 'chat'}/reply`, channel: 'chat-reply',
    opener: reviewer, answerer: maker, about: o.points
      .map((p) => p.what).join('; '),
    answer: talks.length ? undefined : o.words, rounds: CHAT_ROUNDS,
    read: (t) => say(reviewer, TALK_FORM.confirm, shown(t), verdict),
    again: async (what) => (await adjust(what)).words,
    rule: async (t) => {
      const words = await say(t.ruler, TALK_FORM.rule,
        ruling(t.ruler, shown(t)));
      if ((await adjust(words)).refused) {
        throw new LoopRefusal('the ruling was not applied to the reply');
      }
      return words;
    },
    have: (who, t) => say(who, TALK_FORM.have,
      `--- the ruling ---\n${t.answer}\n\n--- the reply now ---\n${text}`),
    save,
  });
  return { text, talks };
}
