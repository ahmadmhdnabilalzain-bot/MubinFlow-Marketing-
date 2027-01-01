// What a manager who rules is shown beside the talk (LEDGER 5dp): the
// client's brief and the client's own words, read from the order's folder
// in this one place. Where the order has no such thing yet, that is said
// in words with the reason; nothing is cut.
import { AsyncLocalStorage } from 'node:async_hooks';
import fs from 'node:fs';
import path from 'node:path';
import { briefOf, DoorRefusal } from './model-door.mjs';
import { chatOf, contextParts } from './order-context.mjs';
import { amendmentsOf, changeText } from './visual-flow-amend.mjs';
import { deciding, modelNow, questionDecided, workDecided }
  from './ruling-model.mjs';
import { noAnswer } from './seat-silence.mjs';
import { orderFileInHand } from './sector-bar-door.mjs';
import { workOf } from './work-read.mjs';
import { jobDir, usageContext } from './usage.mjs';

const briefSaid = (job, dir) => {
  try { return briefOf(job, dir).text; } catch (e) {
    // only a brief that is not there is said; one that cannot be read
    // stops the ruling, to be asked again
    if (!(e instanceof DoorRefusal)) throw e;
    return `No signed client brief goes with this ruling: ${e.message}.`;
  }
};

// one for the process, however this module was loaded
const HELD = Symbol.for('mf.order-words');
globalThis[HELD] ??= { order: new AsyncLocalStorage(),
  said: new AsyncLocalStorage(), strict: false };
const held = globalThis[HELD];
// our own jobs that serve no client, the only ones ruled with no order
const OURS = [
  /^INT-practice/, // our seats practising on made-up cases
  /^INT-motion-notes$/, // our own notes on film craft
];
const ours = (job) => OURS.some((name) => name.test(job ?? ''));

/** `work()` on one client's order: `read()` gives that order's
 * { brief, words, merged? } right before each ruling in it;
 * `merged(amendments)` gives the words with those among them. */
export const withOrderWords = (of, read, work) =>
  held.order.run({ ...of, read }, work);

/** The app's switch: a ruling with no order in hand stops. */
export const requireOrderWords = () => { held.strict = true; };

/** Who is told of a ruling stopped for want of an order. */
export const onLostRuling = (tell, found) => {
  Object.assign(held, { lost: tell, found });
};

/** `ask()`, after the order's words are read where an order is in hand. */
export const chatFirst = (ask) => {
  const of = held.order.getStore();
  return of ? Promise.resolve(of.read())
    .then((got) => held.said.run(got, ask)) : ask();
};

// the order file a step holds; the app keeps it outside the job's folder
const orderOf = (dir) => {
  const file = orderFileInHand()
    ?? (dir ? path.join(dir, 'order.json') : null);
  return file && fs.existsSync(file)
    ? JSON.parse(fs.readFileSync(file, 'utf8')) : null;
};

// the client's later changes are kept on the order file only: each is a
// dated word of theirs, made, that the host puts among the others
function amended(at) {
  const dir = at.job && at.root ? jobDir(at.root, at.job) : null;
  return amendmentsOf(orderOf(dir)).map((a) => ({ from: 'client',
    at: a.date, state: 'done', text: `${a.said} (amendment: ${
      (a.changes ?? []).map(changeText).join('; ')})` }));
}

// what a ruling is shown of the order in hand, or a stop
function caseInHand(at) {
  const got = held.said.getStore();
  const words = got?.merged?.(amended(at)) ?? got?.words;
  if (words?.length) {
    held.found?.(at);
    return ['--- the client\'s brief ---', got.brief,
      '--- the client\'s own words ---', words.join('\n')].join('\n\n');
  }
  if (held.order.getStore() || (held.strict && !ours(at.job))) {
    if (!held.order.getStore()) held.lost?.(at);
    // a silence: held and asked again on the talk's times, never failed
    throw noAnswer(`no ruling: no order in hand, or no words of the client `
      + `on it (job ${at.job ?? 'none'})`);
  }
  return null;
}

const NONE = 'The client\'s own words are not attached: ';

function wordsSaid(dir, job) {
  const order = orderOf(dir);
  if (!order) return `${NONE}the order has no order.json yet.`;
  const { amendments } = contextParts(order);
  // every chat of the client, where the host wrote them on the order
  const talk = order.chatSaid?.join('\n') || chatOf(order);
  const said = [talk, amendments].filter((x) => x && x !== 'none recorded');
  if (said.length) return said.join('\n\n');
  // a client's order is never ruled on without the client's words
  if (/^C-\d{4}-J\d{3}$/.test(job ?? '')) {
    throw new Error(`no ruling: the order of job ${job} has no words of `
      + 'the client');
  }
  return `${NONE}the order records no conversation and no later change.`;
}

/** The brief and the words of the order `at` = { job, root } works on. */
export function rulingCase(at = usageContext()) {
  const inHand = caseInHand(at);
  if (inHand) return inHand;
  const dir = at.job && at.root ? jobDir(at.root, at.job) : null;
  const none = 'this call runs outside an order\'s folder';
  return ['--- the client\'s brief ---',
    dir ? briefSaid(at.job, dir) : `No client brief: ${none}.`,
    '--- the client\'s own words ---',
    dir || orderFileInHand() ? wordsSaid(dir, at.job)
      : `No client words: ${none}.`].join('\n\n');
}

/** A seat with a door of its own whose every ask is a manager's ruling:
 * the brief and the words of `at` go ahead of it. */
export const casedSeat = (seat, at) => ({ ...seat,
  ask: (q) => chatFirst(() => seat.ask([rulingCase(at),
    '--- the question now put to you ---', q].join('\n\n'))) });

/** `task` with what a ruling is shown, inside a manager's decision: for
 * the model door, and for a seat that has a door of its own. */
export function ruledTask(task, at) {
  if (!deciding()) return task;
  // last, so it is what the manager answers: the one place every road's
  // prompt gets it
  const put = questionDecided();
  return [task, ...workOf(workDecided()).said, rulingCase(at),
    ...(put ? ['--- the question now put to you ---', put] : [])]
    .join('\n\n');
}

/** The call `o` as it goes out: a manager's decision goes on the ruling
 * model with the work, the client's brief and words; any other is left as
 * made. */
export const asDecided = (o) => (deciding()
  ? { ...o, model: modelNow(o.model),
    files: [...o.files ?? [], ...workOf(workDecided()).files],
    task: ruledTask(o.task) }
  : o);

/** `label` with the files of it that are there; a missing one is said. */
export function fileWork(label, ...files) {
  const there = files.filter((f) => f && fs.existsSync(f));
  return there.length ? { text: label, files: there }
    : `${label}\nNo file of it is on disk.`;
}

/** `label` with the pages of the built folder `dir`. */
export const folderWork = (label, dir) => fileWork(label,
  ...(dir && fs.existsSync(dir) ? fs.readdirSync(dir, { recursive: true })
    .filter((f) => /\.html$/.test(f)).map((f) => path.join(dir, f)) : []));

/** One take: a picture is attached; a film's verdicts are on the talk. */
export function takeWork(label, bytes) {
  const png = bytes?.[0] === 0x89 && bytes?.[1] === 0x50;
  const jpg = bytes?.[0] === 0xff && bytes?.[1] === 0xd8;
  return png || jpg ? { text: label,
    files: [{ name: png ? 'take.png' : 'take.jpg', bytes }] }
    : `${label}: the take is a film and is not attached here.`;
}
