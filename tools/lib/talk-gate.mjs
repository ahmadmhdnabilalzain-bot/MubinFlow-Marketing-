// The one gate every delivery of the tools road asks: is any talk not
// confirmed? A talk may sit in a step record, a loop record, the order
// file or a job's `talks/` folder, so it is looked for by its shape
// everywhere in what is delivered, not by a list of record kinds.
import fs from 'node:fs';
import path from 'node:path';
import { handOverProblems } from './hand-over.mjs';
import { talkProblems } from './talks.mjs';
import { readOrderId } from './usage.mjs';

const isTalk = (v) => typeof v?.asker === 'string'
  && typeof v.to === 'string' && typeof v.state === 'string'
  && Array.isArray(v.turns);

/** Every talk anywhere inside a value. */
export function talksIn(value, out = []) {
  if (isTalk(value)) out.push(value);
  else if (value && typeof value === 'object') {
    for (const v of Object.values(value)) talksIn(v, out);
  }
  return out;
}

export const valueTalkProblems = (value) => talkProblems(talksIn(value));

/** A file talks are filed in: in a `talks/` folder, or named for one. */
const talkFile = (file) => path.basename(path.dirname(file)) === 'talks'
  || /^talk-|talks\.json$/.test(path.basename(file));

/** A talk file that cannot be read may hold an open talk: it holds. */
function fileProblems(file) {
  try {
    return valueTalkProblems(JSON.parse(fs.readFileSync(file, 'utf8')));
  } catch (e) {
    return talkFile(file)
      ? [`talk file ${file} cannot be read: ${e.message}`] : [];
  }
}

/** Why the records under these folders still hold a delivery. */
export function folderTalkProblems(...dirs) {
  return dirs.filter((d) => d && fs.existsSync(d)).flatMap((d) =>
    fs.readdirSync(d, { recursive: true })
      .filter((f) => f.endsWith('.json'))
      .flatMap((f) => fileProblems(path.join(d, f))));
}

/** The job folders of an order under a jobs root. */
function orderFolders(root, orderId) {
  const clients = path.join(root, 'clients');
  const bases = [path.join(root, 'internal'),
    ...(fs.existsSync(clients) ? fs.readdirSync(clients)
      .map((c) => path.join(clients, c, 'jobs')) : [])];
  return bases.filter((d) => fs.existsSync(d))
    .flatMap((d) => fs.readdirSync(d).map((j) => path.join(d, j)))
    .filter((d) => readOrderId(d) === orderId);
}

/** The order file's own records and hand-overs, and every job folder of
 * the order. */
export function orderTalkProblems(order,
  root = process.env.MF_JOBS_ROOT) {
  return [...valueTalkProblems(order), ...handOverProblems(order),
    ...(root && order?.orderId
    ? folderTalkProblems(...orderFolders(root, order.orderId)) : [])];
}
