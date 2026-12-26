// What a manager who rules is shown beside the talk (LEDGER 5dp): the
// client's brief and the client's own words, read from the order's folder
// in this one place. Where the order has no such thing yet, that is said
// in words with the reason; nothing is cut.
import fs from 'node:fs';
import path from 'node:path';
import { briefOf } from './model-door.mjs';
import { contextParts } from './order-context.mjs';
import { deciding, modelNow, questionDecided, workDecided }
  from './ruling-model.mjs';
import { jobDir, usageContext } from './usage.mjs';

const briefSaid = (job, dir) => {
  try { return briefOf(job, dir).text; } catch (e) {
    return `No signed client brief goes with this ruling: ${e.message}.`;
  }
};

function wordsSaid(dir) {
  const file = path.join(dir, 'order.json');
  if (!fs.existsSync(file)) {
    return 'The client\'s own words are not attached: the order has no '
      + 'order.json yet.';
  }
  const order = JSON.parse(fs.readFileSync(file, 'utf8'));
  const { talk, amendments } = contextParts(order);
  const said = [talk, amendments].filter((x) => x && x !== 'none recorded');
  return said.join('\n\n') || 'The client\'s own words are not attached: '
    + 'the order records no conversation and no later change.';
}

const SHOWN = /\.(png|jpe?g|webp|gif|mp4|mov|webm)$/i;
const READ = /\.(json|md|txt|html|svg|m?js|css|csv)$/i;

/** The work a ruling is on: its words, and its files by name. A picture
 * or film is attached; any other file is read in whole. */
function workOf(work) {
  if (work === undefined || work === null) return { said: [], files: [] };
  const { text, files = [] } = typeof work === 'object' && work.files
    ? work : { text: work };
  const said = ['--- the work as it stands ---',
    typeof text === 'string' ? text : JSON.stringify(text ?? '')];
  const shown = [];
  for (const f of files) {
    const at = typeof f === 'string' ? f : f.name;
    const bytes = () => f.bytes ?? fs.readFileSync(f);
    // another kind (a sound, a binary) is named, never read in as words
    if (!SHOWN.test(at) && !READ.test(at)) {
      said.push(`${at}: not attached`);
      continue;
    }
    if (SHOWN.test(at)) shown.push({ name: path.basename(at),
      bytes: bytes() });
    said.push(SHOWN.test(at) ? `attached: ${at}`
      : `${at}:\n${bytes().toString()}`);
  }
  return { said, files: shown };
}

/** The brief and the words of the order `at` = { job, root } works on. */
export function rulingCase(at = usageContext()) {
  const dir = at.job && at.root ? jobDir(at.root, at.job) : null;
  const none = 'this call runs outside an order\'s folder';
  return ['--- the client\'s brief ---',
    dir ? briefSaid(at.job, dir) : `No client brief: ${none}.`,
    '--- the client\'s own words ---',
    dir ? wordsSaid(dir) : `No client words: ${none}.`].join('\n\n');
}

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
