// Every paid ask of the contact check. An accepted answer is kept by the
// print of the whole request, so it is bought once. A seat that gives
// nothing readable, or throws, is an unanswered ask: a talk of its own
// holds it silent, so the one clock wakes it and the one row tells the
// Account Manager (talk-unfinished.mjs, talk-due.mjs).
import path from 'node:path';
import { keptAsk } from './bar-keep.mjs';
import { readOrderFile as readOrder, writeOrderFile as writeOrder }
  from './hand-edit.mjs';
import { rowGone } from './held-file.mjs';
import { due, woken } from './talk-due.mjs';
import { held } from './talk-ruling.mjs';
import { modelOfSeat } from './talk-say.mjs';
import { LATER, settle, talkProblems } from './talks.mjs';
import { noteTalk } from './talk-unfinished.mjs';
import { withUsage } from './usage.mjs';

const list = (v) => (Array.isArray(v) ? v : []);
export const CHANNEL = 'contact-check';
const ASK = `${CHANNEL}:ask:`;
export const isAsk = (t) => t.id.startsWith(ASK);
const RUNTIME = path.resolve(import.meta.dirname, '../../org/runtime.json');

/** A seat gave nothing that can be taken. */
export class Unread extends Error {
  constructor(kind, seat, why) {
    super(why);
    Object.assign(this, { name: 'Unread', kind, seat });
  }
}

/** `role`'s seat as a metered call that answers in text; a call that
 * throws answers nothing, and `failed` keeps why. */
const seatCall = ({ file, jobNumber, deps }, role, failed) => (q) =>
  withUsage({ job: jobNumber, step: 'contact-check', role, service: 'website',
    root: deps.jobsRoot, spend: readOrder(file).spend }, async () => {
    try {
      return await deps.ask(q);
    } catch (e) {
      failed.why = e.message;
      return { text: '', costUsd: 0 };
    }
  });

/** One ask of `role`. `q`: { step, task, files }. `good(text)` says the
 * answer may be kept, under `ctx.of`, the build it is about. Gives the
 * text, '' where the call failed. */
export async function askSeat(ctx, role, q, good) {
  const failed = {};
  const paid = seatCall(ctx, role, failed);
  const model = modelOfSeat(role, RUNTIME);
  const kept = keptAsk(path.join(path.dirname(ctx.file), 'contact-kept'),
    (k) => paid(k.q), (r) => good(r.text));
  const said = await kept({ model, system: `${role} ${ctx.of ?? ''}`, task: q.task,
    files: q.files, q: { model, ...q } });
  return { text: said.text, failed: failed.why };
}

const askTalk = (file, kind) => list(readOrder(file).contactTalks)
  .find((t) => t.id === `${ASK}${kind}`);

/** An answer came: the unanswered ask and its row leave. */
export function answered(file, kind) {
  if (!askTalk(file, kind)) return;
  const order = readOrder(file);
  writeOrder(file, { ...order, contactTalks: order.contactTalks
    .filter((t) => t.id !== `${ASK}${kind}`) });
  rowGone(file, `${ASK}${kind}`);
}

/** The answer of `role` as `read` takes it: asked twice in a run, once
 * where the clock woke it. `ask.again` says what was wrong. Throws
 * Unread where nothing can be taken. */
export async function takeAnswer(ctx, ask) {
  const { kind, role, step, task, read } = ask;
  const tries = askTalk(ctx.file, kind) ? 1 : 2;
  let note = '';
  let why;
  for (let n = 0; n < tries; n += 1) {
    const said = await askSeat(ctx, role, { step, task: `${task}${note}`,
      files: [] }, (text) => Boolean(read(text).got));
    const out = read(said.text);
    if (out.got) {
      answered(ctx.file, kind);
      return out.got;
    }
    why = said.failed ? `${out.why} (${said.failed})` : out.why;
    if (out.again) note = `\n\n${out.again}`;
  }
  throw new Unread(kind, role, why);
}

const ASKER = { audit: 'creative-director', sign: 'cro-specialist' };

/** Files the unanswered ask on the talk that holds it, and its row. */
export async function holdAsk({ file, jobNumber }, { kind, seat, message }) {
  const order = readOrder(file);
  const talks = list(order.contactTalks);
  const save = () => writeOrder(file,
    { ...readOrder(file), contactTalks: talks });
  const id = `${ASK}${kind}`;
  await settle(talks, { id, channel: CHANNEL, event: 'answerer',
    opener: ASKER[kind] ?? (seat === 'cro-specialist'
      ? 'creative-director' : 'cro-specialist'),
    answerer: seat, about: `An answer is asked for: ${kind}.`, save,
    again: async () => LATER });
  const t = talks.find((x) => x.id === id);
  t.turns.push({ by: seat, kind: 'event', text: message,
    at: new Date().toISOString(), refusal: true, silent: true });
  await save();
  noteTalk(t, { file, order: jobNumber }, id);
}

/** Why an unanswered ask still waits, or null where it is time to ask: a
 * woken or released one, or one whose clock is due (it is woken here). */
export function askWaits({ file, jobNumber }) {
  const order = readOrder(file);
  const now = new Date().toISOString();
  let waiting = null;
  const talks = list(order.contactTalks).map((t) => {
    if (!isAsk(t) || !held(t)) return t;
    if (due(t, now)) return woken(t, now);
    noteTalk(t, { file, order: jobNumber }, t.id);
    waiting = talkProblems([t])[0];
    return t;
  });
  if (talks.some((t, i) => t !== order.contactTalks[i])) {
    writeOrder(file, { ...readOrder(file), contactTalks: talks });
  }
  return waiting;
}
