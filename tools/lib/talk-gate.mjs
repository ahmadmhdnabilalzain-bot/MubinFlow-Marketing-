// The one gate every delivery of the tools road asks: is any talk not
// confirmed? A talk may sit in a step record, a loop record, the order
// file or a job's `talks/` folder, so it is looked for by its shape
// everywhere in what is delivered, not by a list of record kinds.
import fs from 'node:fs';
import path from 'node:path';
import { handOverProblems } from './hand-over.mjs';
import { fileHeldIn, rowGoneIn } from './held-file.mjs';
import { heldList } from './held-list.mjs';
import { talkFiles } from './talk-files.mjs';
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

/** One row in the folder for a file nobody can read (the sweep's own
 * matter and seat, so there is one). A bad held list is set aside by its
 * one reader, which files its own row. */
function tellUnread(dir, { file, why }, order) {
  const name = path.relative(dir, file);
  const said = `talk file ${file} cannot be read: ${why}`;
  try {
    if (path.basename(file) === 'held.json') heldList(file);
    else {
      fileHeldIn(dir, { order: order ?? jobOf(dir), matter: name,
        seat: 'operations-manager', why: said });
    }
  } catch (e) {
    return `${said} (and no row could be filed: ${e.message})`;
  }
  return said;
}

function jobOf(dir) {
  try {
    const o = JSON.parse(fs.readFileSync(path.join(dir, 'order.json'), 'utf8'));
    return o.jobNumber ?? o.orderId ?? path.basename(dir);
  } catch { return path.basename(dir); }
}

/** A file that reads again ends the hold filed on it, by itself. */
export function liftRead(dir, files) {
  const read = new Set(files.filter((f) => f.why === undefined)
    .map((f) => path.relative(dir, f.file)));
  const rows = files.filter((f) => /(^|\/)(held|order)\.json$/.test(f.file))
    .flatMap((f) => rowsIn(f.value));
  for (const { matter, why = '' } of rows) {
    if (NAMED_FILE.test(why) && read.has(matter)) rowGoneIn(dir, matter);
  }
}

/** The files of these folders, each with the folder it was found in. */
const filesOf = (dirs) => dirs.filter((d) => d && fs.existsSync(d))
  .flatMap((d) => {
    const files = talkFiles(d);
    liftRead(d, files);
    return files.map((f) => ({ ...f, dir: d }));
  });

/** `order`: whose row an unreadable file gets; else the folder's own. */
const problemsOf = (files, order) => files.flatMap((f) => (f.why === undefined
  ? valueTalkProblems(f.value) : [tellUnread(f.dir, f, order)]));

/** Why the records under these folders still hold a delivery. */
export function folderTalkProblems(...dirs) {
  return problemsOf(filesOf(dirs));
}

/** The order an unreadable or absent id file leaves unnamed: null. */
function idOf(dir) {
  try { return readOrderId(dir); } catch { return null; }
}

/** Every job folder under a jobs root, with its client's jobs folder. */
function jobFolders(root) {
  const clients = path.join(root, 'clients');
  const bases = [path.join(root, 'internal'),
    ...(fs.existsSync(clients) ? fs.readdirSync(clients)
      .map((c) => path.join(clients, c, 'jobs')) : [])];
  return bases.filter((d) => fs.existsSync(d))
    .flatMap((base) => fs.readdirSync(base)
      .map((j) => ({ base, dir: path.join(base, j) })))
    .filter(({ dir }) => fs.statSync(dir).isDirectory())
    .map((f) => ({ ...f, id: idOf(f.dir) }));
}

/** The order's job folders, and the folders naming no order that may be
 * its own: those of its client, all of them where its client is unknown. */
function orderFolders(root, order) {
  const all = jobFolders(root);
  const own = all.filter((f) => f.id === order.orderId);
  const bases = new Set(own.map((f) => f.base));
  const client = path.join(root, 'clients', String(order.client), 'jobs');
  if (fs.existsSync(client)) bases.add(client);
  return { own: own.map((f) => f.dir), unnamed: all.filter((f) => !f.id
    && (bases.size === 0 || bases.has(f.base))).map((f) => f.dir) };
}

/** An open talk in a folder that names no order may be this order's. */
function unnamedProblems(dirs, order) {
  const number = order.jobNumber ?? order.orderId;
  return dirs.flatMap((d) => {
    const open = problemsOf(filesOf([d]), number);
    if (open.length === 0) return [];
    const why = `the job folder ${d} names no order and holds an open `
      + `talk: ${open[0]}`;
    try {
      fileHeldIn(d, { order: number,
        matter: `unnamed-folder/${path.basename(d)}`,
        seat: 'account-manager', why });
    } catch (e) { return [`${why} (no row could be filed: ${e.message})`]; }
    return [why];
  });
}

/** A talk a held row names, as the row words it. */
const NAMED = /^Talk (\S+?):? (?:is held:|\S+ with \S+ is )/;
const NAMED_FILE = /^Talk file (.+?) cannot be read: /;

const rowsIn = (value) => (Array.isArray(value) ? value
  : value?.approvals ?? []).filter((r) => r?.kind === 'held');

/** A talk or talk file a held row names and nothing holds any more: its
 * going is never an answer. */
function goneProblems(order, files, dirs) {
  const rows = [...rowsIn(order), ...files
    .filter((f) => /(^|\/)(held|order)\.json$/.test(f.file))
    .flatMap((f) => rowsIn(f.value))];
  const ids = new Set([order, ...files.map((f) => f.value)]
    .flatMap((v) => talksIn(v)).map((t) => t.id));
  const lost = rows.flatMap(({ why = '' }) => {
    const file = NAMED_FILE.exec(why)?.[1];
    if (file) {
      const found = dirs.some((d) => fs.existsSync(path.resolve(d, file)));
      return found ? [] : [`talk file ${file}, named by a held row, is gone`];
    }
    const id = NAMED.exec(why)?.[1];
    return !id || ids.has(id) ? []
      : [`talk ${id}, named by a held row, is on no file: the file that `
        + 'held it is gone'];
  });
  return [...new Set(lost)];
}

/** The order file's own records and hand-overs, and every job folder of
 * the order. */
export function orderTalkProblems(order,
  root = process.env.MF_JOBS_ROOT) {
  const own = [...valueTalkProblems(order), ...handOverProblems(order)];
  if (!root || !order?.orderId) return own;
  const { own: dirs, unnamed } = orderFolders(root, order);
  const files = filesOf(dirs);
  return [...own, ...problemsOf(files), ...unnamedProblems(unnamed, order),
    ...goneProblems(order, files, dirs)];
}
