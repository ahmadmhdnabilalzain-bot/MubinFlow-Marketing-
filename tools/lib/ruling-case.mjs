// What a manager who rules is shown beside the talk (LEDGER 5dp): the
// client's brief and the client's own words, read from the order's folder
// in this one place. Where the order has no such thing yet, that is said
// in words with the reason; nothing is cut.
import { AsyncLocalStorage } from 'node:async_hooks';
import fs from 'node:fs';
import path from 'node:path';
import { briefOf, DoorRefusal } from './model-door.mjs';
import { chatOf, contextParts } from './order-context.mjs';
import { deciding, modelNow, questionDecided, workDecided }
  from './ruling-model.mjs';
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

const writers = new AsyncLocalStorage();

/** `work()`, the app's chat written again right before each ruling. */
export const withChatWriter = (write, work) => writers.run(write, work);

/** `ask()`, after the chat is written where a writer is in hand. */
export const chatFirst = (ask) => {
  const write = writers.getStore();
  return write ? Promise.resolve(write()).then(ask) : ask();
};

/** The chat the app wrote on its order; with none it is not ruled on. */
function appChat({ chatSaid }) {
  if (!chatSaid?.length) {
    throw new Error('no ruling: the app started this order and the '
      + 'client\'s chat is not written on it');
  }
  return chatSaid.join('\n');
}

const NONE = 'The client\'s own words are not attached: ';

// the order file a step holds; the app keeps it outside the job's folder
function wordsSaid(dir, job) {
  const file = orderFileInHand()
    ?? (dir ? path.join(dir, 'order.json') : null);
  if (!file || !fs.existsSync(file)) {
    return `${NONE}the order has no order.json yet.`;
  }
  const order = JSON.parse(fs.readFileSync(file, 'utf8'));
  const { amendments } = contextParts(order);
  // the transcript serves only an order that never had the app behind it
  const talk = order.fromApp ? appChat(order) : chatOf(order);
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
