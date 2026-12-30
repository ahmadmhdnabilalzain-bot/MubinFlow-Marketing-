// The hand-over of a document made on the tools road: each agent that
// used it (its own work needs it) confirms the exact version, or asks
// the maker back. One call a reader for all its waiting documents.
// An order with a signed document not confirmed is not delivered.
import { atHome } from './talk-home.mjs';
import { later, sameWork } from './talk-outcome.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { readAs, writeRead } from './file-lock.mjs';
import { lockRun, unlockRun } from './run-lock.mjs';
import { claudeAsk } from './claude-ask.mjs';
import { orderAsk } from './order-context.mjs';
<<<<<<< HEAD
import { roleText } from './lean-door.mjs';
||||||| merged common ancestors
import { roleText } from './lean-door.mjs';
import { heldNeeds } from './order-wiring.mjs';
=======
import { roleWords } from './role-words.mjs';
import { heldNeeds } from './order-wiring.mjs';
>>>>>>> origin/claude/w-fourth-join
import { withOrderFile } from './sector-bar-door.mjs';
import { keptRefused } from './lift-gate.mjs';
import { closeSentBack } from './sent-back.mjs';
import { saidPrint, sameRefused, sameRows }
  from './hand-over-same.mjs';
import { liftSeat } from './talk-seats.mjs';
import { paid, spentOf } from './hand-over-paid.mjs';
import { followRows, heldBy, heard, quietly, unanswered }
  from './hand-over-heard.mjs';
import { objectOf, saidWords, aloneOf }
  from './strict-answer.mjs';
import { newWords } from './talk-maker.mjs';
import { fileRound, nextRound } from './hand-over-round.mjs';
import { hadOf, handOverProblems, handOvers, idOf, read, textOf }
  from './hand-over-docs.mjs';
import { PRODUCER } from './site-doc-frame.mjs';
import { RULE_ASK, HAVE_ASK, LATER, settle, unsettled }
  from './talks.mjs';
import { withUsage } from './usage.mjs';
import { holds } from './talk-say.mjs';

export { draftSources, handOverProblems, handOvers, signedDocs }
  from './hand-over-docs.mjs';

/** A version its reader took replaces the one sent back before it. */
function closeReturned(order) {
  let any = false;
  for (const h of handOvers(order)) {
    const now = order.talks.find((t) => t.id === idOf(h, h.reader));
    if (!now || unsettled(now) || keptRefused(now)) continue;
    any = closeSentBack(order.talks, (t) => t.id !== now.id
      && t.id.startsWith(`hand-over/${h.artifact}@`)
      && t.id.endsWith(`>${h.reader}`), now.id, undefined, order) || any;
  }
  return any;
}

/** A ruling or confirmation whose words say something; else ''. */
const answered = async (call) => {
  const reply = await call;
  return saidWords(objectOf(reply).value?.words) ? reply : '';
};


/** A seat's own call, on its own model and instructions, metered. */
export function seatCall(c, agent, task) {
  const model = read('org/runtime.json').models[agent];
  const call = () => withUsage({ job: c.job, root: c.jobsRoot,
    step: 'hand-over',
    role: agent, service: c.service }, () => withOrderFile(c.file,
    () => c.ask({ channel: 'hand-over', model, task,
<<<<<<< HEAD
      system: roleText(agent, null).skill }))).then((r) => r.text);
  // a caller that keeps no answers of its own (site-used) just asks
  return c.used ? paid(c, [agent, model, task], call) : call();
||||||| merged common ancestors
      system: roleText(agent, null).skill }))).then((r) => r.text);
=======
      system: roleWords(agent) }))).then((r) => r.text);
>>>>>>> origin/claude/w-fourth-join
}

const askAll = (c, reader, list) => seatCall(c, reader,
  'These documents are handed to you. For each say whether you can use '
  + 'it for your work. Answer one JSON object: {"<name>":{"usable":true|'
  + `false,"words":"…"}}. ${holds('approval', 'question')}`
  + `\n\n${list.map((h) => `## ${h.artifact} v${h.version}\n${
    textOf(c.dir, h)}`).join('\n\n')}`);

const verdict = (got, name) => {
  const v = got?.[name];
  if (typeof v?.usable !== 'boolean' || !saidWords(v.words)) {
    throw new Error(`hand-over: no verdict on ${name}`);
  }
  return { settled: v.usable, words: v.words };
};

/** The reader's verdict on `name` in `text`; throws where there is none. */
export const handedOn = (text, name) => verdict(aloneOf(text), name);

/** The talk of one hand-over, from the reader's first verdict on.
 * `hold`: file that verdict and ask no maker yet. */
async function talkOf(c, talks, h, first, hold) {
  let seen = first;
  let mute;
  const about = (x) => `${h.artifact} v${h.version}\n${textOf(c.dir, h)}\n\n`
    + x.turns.map((t) => `${t.by}: ${t.text}`).join('\n');
  const talk = await settle(talks, { id: idOf(h, h.reader),
    channel: 'hand-over',
    opener: h.reader, answerer: h.maker, save: c.save,
    event: 'opener', material: () => textOf(c.dir, h),
    about: `${h.artifact} v${h.version} was handed to ${h.reader}.`,
    read: async (x) => {
      // null: the one call for all its documents brought no verdict
      const v = seen !== undefined ? seen : await heard(c, x, h.reader,
        () => seatCall(c, h.reader, `${about(x)}\n\nAnswer one JSON object: `
          + `{"${h.artifact}":{"usable":true|false,"words":"…"}}. ${
            holds('approval', 'question')}`),
        (got) => handedOn(got, h.artifact));
      seen = undefined;
      return v === null ? heard(c, x, h.reader, () => '') : v;
    },
    again: (words, x) => (hold ? null : heard(c, x, h.maker,
      () => seatCall(c, h.maker,
        `${about(x)}\n\nAnswer the open question.`),
      saidWords)),
    rule: (x) => quietly(c, x.ruler, () => answered(seatCall(c, x.ruler,
      `${about(x)}\n\nRule on it. ${RULE_ASK}`))),
    // one road a talk: a website document is made again by make
    // the clock's next run is the maker's: waiting for it files no row
    nextRun: true,
    act: PRODUCER[h.artifact] ? async (order, x) => {
      // released work goes back to its maker, once: the same words are
      // answered from the file, and make writes the new version
      if (!x.back) return later('made again by make');
      // that is the release's one try: nothing new until make hands it in
      await seatCall(c, h.maker,
        `${about(x)}\n\n${order}\n\nAnswer the open question.`);
      return sameWork('');
    } : nextRound(c, h, {
      record: textOf(c.dir, h, Infinity),
      silent: (id, who, text) => { mute = { who, text }; },
      write: (task) => seatCall(c, h.maker, task),
      check: (task) => seatCall(c, h.reader, task) }),
    lift: liftSeat((seat, task) => seatCall(c, seat, task)),
    have: (who, x) => quietly(c, who, () => answered(seatCall(c, who,
      `${about(x)}\n\nThe ruling: ${x.answer}\n${HAVE_ASK}`))) });
  if (mute) await unanswered(c, talk, mute);
  if (!talk.said) {
    talk.said = saidPrint(c.dir, h);
    await c.save();
  }
  if (!PRODUCER[h.artifact]) {
    await fileRound(c, h, talk, { record: textOf(c.dir, h, Infinity),
      by: h.reader });
  }
  return talk;
}

/** The ids of the hand-overs the order still hands over. */
export const handedOver = (order) => new Set(handOvers(order)
  .map((h) => idOf(h, h.reader)));

/** Runs every waiting hand-over of the order file and saves the talks.
 * `deps.ask` stands in for the model in a test; `deps.only`, a set of talk
 * ids, runs those talks and no other. */
export async function runHandOvers(file, opts = {}, deps = {}) {
  const lock = `${path.resolve(file)}.run.lock`;
  // another run holds this order: it asks, nobody else does meanwhile
  if (!lockRun(lock)) {
    return [...handOverProblems(JSON.parse(fs.readFileSync(file, 'utf8'))),
      heldBy(lock)];
  }
  try {
    return await run(file, opts, deps);
  } finally {
    unlockRun(lock);
  }
}

async function run(file, opts, deps) {
  const text = fs.readFileSync(file, 'utf8');
  const order = readAs(JSON.parse(text), text);
  order.talks ??= [];
  const c = { file, dir: path.dirname(path.resolve(file)),
    job: opts['job-number'], service: order.services?.[0] ?? 'website',
    jobsRoot: opts['jobs-root'] ?? process.env.MF_JOBS_ROOT,
    ask: deps.ask ?? orderAsk(claudeAsk, file),
    order, used: new Set(),
    // refused where another writer moved the file since it was read
    save: () => writeRead(file, order,
      `${JSON.stringify(order, null, 2)}\n`) };
  atHome(order.talks, { on: order, job: c.job ?? order.jobNumber
    ?? order.orderId ?? path.basename(c.dir) });
  const had = hadOf(order);
  const open = handOvers(order).filter((h) => !had(h, h.reader)
    && (!deps.only || deps.only.has(idOf(h, h.reader))));
  const repeats = open.map((h) => ({ h, old: sameRefused(order.talks, c.dir,
    h, idOf(h, h.reader)) })).filter((x) => x.old);
  const again = new Set(repeats.map((x) => x.h));
  const waiting = open.filter((h) => !again.has(h));
  try {
    for (const reader of new Set(waiting.map((h) => h.reader))) {
      await handTo(c, reader, waiting.filter((h) => h.reader === reader));
    }
  } finally {
    const closed = closeReturned(order);
    // however the run ends, a held talk has told
    const job = c.job ?? order.jobNumber ?? order.orderId
      ?? path.basename(c.dir);
    const before = [...order.approvals ?? []];
    const moved = followRows(order, job, handedOver(order));
    sameRows(order, job, repeats, before);
    if (moved || closed || repeats.length) c.save();
  }
  // every save went through: the order holds what was paid for
  spentOf(c);
  if (c.broke) throw c.broke;
  return handOverProblems(order);
}

const orNull = (f) => {
  try { return f(); } catch { return null; }
};

/** Every document `reader` waits on, taken as far as its seats act. */
async function handTo(c, reader, list) {
  const { talks } = c.order;
  const fresh = list.filter((h) => !talks.some((t) =>
    t.id === idOf(h, reader)));
  const reply = fresh.length
    ? await quietly(c, reader, () => askAll(c, reader, fresh)) : '';
  const got = orNull(() => aloneOf(reply));
  // one call paid for every fresh verdict: all are on file first
  for (const h of fresh) {
    await talkOf(c, talks, h, orNull(() => verdict(got, h.artifact)), true);
  }
  for (const h of list) await talkOf(c, talks, h);
}
