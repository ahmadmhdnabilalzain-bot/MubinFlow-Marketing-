// A reply made for several messages is checked, on its final words, for
// each one of them. The check is a talk like any other: the reply is kept
// before it is asked; a silent or unreadable checker has said nothing and
// is asked again on the one clock; the maker is asked only where the
// checker names a message left out, and a second miss holds the reply.
import { LoopRefusal } from './gen-loop-config.mjs';
import { seatsOf } from './gen-loop-talk.mjs';
import { checkerRead, rows } from './chat-talk.mjs';
import { copied, tagOf } from './chat-kept.mjs';
import { settle, talkProblems, unsettled } from './talks.mjs';
import { objectOf } from './strict-answer.mjs';

const FORM = 'For each client message below, say whether the reply answers '
  + 'it, one by one. Answer one JSON object only: {"answered":{"<id>":true '
  + 'or false},"words":"what is left out and what the reply must say, or '
  + 'that all are answered"}, every id once.';

/** The checker's yes or no in its own words; undefined where an id is not
 * answered for, it gives no words, or the answer cannot be read. */
export const readAll = (ids) => (reply) => {
  // the object alone: a form quoted beside other words is no answer
  const { value: got, beside } = objectOf(reply);
  if (beside) return undefined;
  const said = got?.words;
  if (!ids.every((id) => typeof got?.answered?.[id] === 'boolean')
    || typeof said !== 'string' || !/[\p{L}\p{N}]/u.test(said)) {
    return undefined;
  }
  return { settled: ids.every((id) => got.answered[id]), words: said.trim() };
};

/** `o`: { ctx, cfg, book, ids, texts, reply, say(role, model, system,
 * task), adjust(what) -> the new words }. Gives the words to send. */
export async function answeredTalk(o) {
  const { ctx, cfg, book, ids, texts } = o;
  const { talks, save } = book;
  const { maker, reviewer } = seatsOf({ cfg, job: { kind: 'text',
    madeBy: ctx.role } });
  const had = talks.findLast((t) => t.covers);
  const open = had && unsettled(had);
  // a reply corrected and not yet passed is kept on its talk
  const from = tagOf(o.reply);
  let text = open && had.mended?.from === from ? had.mended.text : o.reply;
  if (had && !open && had.covers.said === text) return text;
  const list = ids.map((id, i) => `${id}: ${texts[i]}`).join('\n');
  const spec = { id: open ? had.id : `${ctx.job ?? 'chat'}/answered-${
    book.tag.slice(0, 8)}-${tagOf(text).slice(0, 8)}`,
  channel: 'chat-reply', opener: reviewer, answerer: maker,
  about: ids.map((id, i) => `${id}: ${texts[i]}`).join('; '),
  answer: open ? undefined : text, material: () => text, save,
  read: async (t) => {
    const miss = t.turns.filter((x) => x.kind === 'again').length;
    const v = await checkerRead(t, async () => o.say(reviewer,
      cfg.models.review, FORM, `${list}\n\n--- the reply ---\n${text}`)
      .catch(() => ''), save, readAll(ids));
    if (!v || v.settled || !miss) return v;
    // a second real miss is held, with its row, until a release
    t.turns.push({ by: t.asker, kind: 'event', text: v.words,
      at: new Date().toISOString(), refusal: true, stays: true });
    await save?.();
    return null;
  },
  again: async (what) => {
    text = await o.adjust(what);
    return text;
  } };
  let done;
  try {
    done = await settle(talks, spec);
    done.covers = { ids, texts, said: text };
    await save?.();
  } finally {
    const last = talks.at(-1);
    if (last && !last.covers) last.covers = { ids, texts, said: text };
    if (last && text !== o.reply) {
      last.mended = { from, text };
      await save?.();
    }
    await copied(book);
    await rows(o, talks);
  }
  if (unsettled(done)) {
    throw new LoopRefusal(`nothing is sent: ${talkProblems([done])[0]}`);
  }
  return text;
}
