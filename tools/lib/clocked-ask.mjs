// An agent's answer that nothing goes on without: asked three times, then
// held on the clock as a talk the seat is silent in, with one row for
// the matter, so it is not asked again on every run.
import path from 'node:path';
import { fileHeldIn } from './held-file.mjs';
import { heldError } from './held-row.mjs';
import { changeRows, openRows } from './held-rows.mjs';
import { ASKINGS, askUntil } from './talk-ask.mjs';
import { due, woken } from './talk-due.mjs';
import { heldFile } from './talk-say.mjs';
import { silentHeld } from './talk-ruling.mjs';
import { talkRules } from './talks.mjs';

/** The talk of one unanswered asking, kept in `file` beside what else it
 * holds: others write the same file, so only this talk is put back. */
function keeper(file, id) {
  const change = (fn) => {
    const held = heldFile(file);
    held.talks = fn(held.talks ?? []);
    held.save();
  };
  return { get: () => heldFile(file).talks?.find((t) => t.id === id),
    put: (talk) => change((all) => [...all.filter((t) => t.id !== id), talk]),
    drop: () => change((all) => all.filter((t) => t.id !== id)) };
}

/** The order's folder, where `file` lies under `talks/`. */
export const orderDir = (file) => path.dirname(path.dirname(file));

/** The row of a held asking, made sure of, as the error that holds the
 * work: it names the row, so its road holds this matter and no other. */
export function holding(kind, file, job, matter, clock = true) {
  const dir = orderDir(file);
  fileHeldIn(dir, { order: job, matter, seat: kind.to,
    why: `${kind.unread}: ${kind.held}` });
  const row = openRows(path.join(dir, 'order.json'), job)
    .find((r) => r.matter === matter);
  return Object.assign(heldError({ ...row, ...(clock && { clock }) }),
    { name: 'TalkHeld', unread: kind.prefix });
}

/** The seat's answer by `ask()`, read by `read`. `file` holds the talk,
 * `job` names the order its row holds, `of` the matter, `mark` the
 * version of it. */
export async function askClocked(kind, { file, job, of, mark, ask, read,
  now }) {
  const at = now ?? (() => new Date().toISOString());
  if (file && !(job && of)) {
    throw new Error(`the ${kind.prefix} asking names no order or matter`);
  }
  const matter = `${kind.prefix}/${of}`;
  const id = `${matter}#${mark.slice(-40)}`;
  const store = file && keeper(file, id);
  let talk = store?.get();
  if (!talk) {
    const r = await talkRules();
    talk = r.marketingTalkOpen({ id, client: 'us', channel: kind.channel,
      opener: kind.opener, to: kind.to, event: 'answerer',
      question: kind.question }, at());
  } else if (silentHeld(talk)) {
    if (!due(talk, at())) throw holding(kind, file, job, matter);
    talk = woken(talk, at());
  } else if (talk.turns.at(-1)?.reasked) {
    // woken by the order's clock: one asking a wake
    talk = { ...talk, asks: { [kind.to]: ASKINGS - 1 } };
  }
  // a call that fails or gives nothing has not answered
  const answer = async () => {
    try { return (await ask()) ?? undefined; } catch (e) {
      if (e.held || e.ruled) throw e;
      return undefined;
    }
  };
  const got = await askUntil(talk, kind.to, answer, read,
    () => store?.put(talk));
  if (got === undefined) {
    if (!store) throw new Error(kind.unread);
    const { marketingTalkHold } = await import(
      '../../packages/engine/src/marketing/talk-asked.ts');
    talk = marketingTalkHold(talk, kind.to,
      `${kind.to} gave no readable answer.`, at(), true);
    store.put(talk);
    throw holding(kind, file, job, matter);
  }
  if (store?.get()) {
    // the row first: a death between leaves the talk, asked once more
    changeRows(path.join(orderDir(file), 'order.json'), job, matter,
      () => null);
    store.drop();
  }
  return got;
}
