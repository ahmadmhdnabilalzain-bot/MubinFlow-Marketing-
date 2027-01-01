// The store a release reads: every talk file a probe wrote, and every list
// it keeps in memory, put on disk as the flow's own store would have it.
import 'tsx';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const lists = [];
const dirs = [];
if (process.env.TALK_PLANT) {
  const make = fs.mkdtempSync;
  fs.mkdtempSync = (...a) => {
    const dir = make(...a);
    dirs.push(dir);
    return dir;
  };
}

/** The folders the probe wrote that are still there. */
export const folders = () => dirs.filter((d) => fs.existsSync(d));

/** A folder of another case of a probe: nothing of it is this step's. */
export const forget = (dir) => {
  const at = dirs.indexOf(dir);
  if (at >= 0) dirs.splice(at, 1);
};

/** A run of a probe that died: it left its one row, on the clock, which
 * is that run's and not the planted step's. */
export function died(dir) {
  const own = rowsIn([dir]);
  if (own.length !== 1) {
    throw new Error(`a dead run left ${own.length} rows, not one`);
  }
  forget(dir);
}

/** The talks of the lists a probe keeps in memory. */
export const listed = () => lists.flat();

/** `list`, a probe's own talks, as one a release can find. */
export const onDisk = (list) => {
  lists.push(list);
  return list;
};

const holdsTalks = (file) => file.endsWith('.json')
  && fs.readFileSync(file, 'utf8').includes('"turns"');

/** A real second run is a new process; this one keeps its talk files in
 * memory, so each is read anew. */
async function reread(dir) {
  const { fileTalks, refreshTalks } = await import('../lib/talk-seat.mjs');
  for (const name of fs.readdirSync(dir, { recursive: true })) {
    const file = path.join(dir, String(name));
    if (!holdsTalks(file)) continue;
    const now = JSON.parse(fs.readFileSync(file, 'utf8'));
    if (Array.isArray(now)) {
      // as a release does it for the list the process holds
      fileTalks(file);
      refreshTalks(file);
      await peopleStore(file, now);
    }
  }
}

/** The people talks keep a store of their own in the process. */
async function peopleStore(file, now) {
  if (!file.endsWith(path.join('people', 'talks.json'))) return;
  const { storeOf } = await import('../lib/people-talk.mjs');
  storeOf(path.dirname(path.dirname(file))).talks.splice(0, Infinity, ...now);
}

const parsed = (file) => {
  try { return JSON.parse(fs.readFileSync(file, 'utf8')); } catch {
    return null;
  }
};

/** Every held row filed under the probe's folders, with its file. */
export const heldRows = () => rowsIn(dirs);

function rowsIn(under) {
  return under.filter((d) => fs.existsSync(d)).flatMap((dir) => fs
    .readdirSync(dir, { recursive: true }).map(String)
    .filter((n) => n.endsWith('.json')).flatMap((n) => {
      const file = path.join(dir, n);
      const v = parsed(file);
      const rows = path.basename(n) === 'held.json' ? v : v?.approvals;
      return (Array.isArray(rows) ? rows : [])
        .filter((r) => r?.kind === 'held').map((r) => ({ ...r, file }));
    }));
}

/** The ids of every talk on file that is not confirmed. */
export function unconfirmed() {
  // a talk kept in memory is as much the step's as one on file
  return [...new Set([...talksOnFile(), ...lists.flat()]
    .filter((t) => t.state !== 'confirmed').map((t) => t.id))];
}

/** The channels of the talks the step has: a row's run proves nothing
 * unless a talk of its own matter is among them. */
export const talkChannels = () => [...new Set([...talksOnFile(),
  ...lists.flat()].map((t) => t.channel))];

/** The ids of every ruled talk filed under the probe's folders. */
export function ruledTalks() {
  return talksOnFile().filter((t) => t.ruler).map((t) => t.id);
}

function talksOnFile() {
  const found = new Map();
  const walk = (v) => {
    if (!v || typeof v !== 'object') return;
    if (Array.isArray(v.turns) && v.id && v.state) found.set(v.id, v);
    Object.values(v).forEach(walk);
  };
  for (const dir of folders()) {
    for (const n of fs.readdirSync(dir, { recursive: true }).map(String)) {
      if (n.endsWith('.json')) walk(parsed(path.join(dir, n)));
    }
  }
  return [...found.values()];
}

/** How every ruled talk on file ended, for the silent checker. */
export const talkEnds = () => talksOnFile().filter((t) => t.ruler)
  .map((t) => ({ id: t.id.slice(0, 40), acted: Boolean(t.acted),
    takes: t.turns.filter((x) => x.takes).length,
    mute: t.turns.filter((x) => x.silent).length,
    last: t.turns.at(-1)?.text.slice(0, 60) }));

/** The most times the account manager was told of one matter. */
export const told = () => {
  const n = {};
  for (const r of heldRows()) {
    const k = `${r.file} ${r.order} ${r.matter}`;
    n[k] = (n[k] ?? 0) + 1;
  }
  return Math.max(0, ...Object.values(n));
};

/** The stand-in seats a probe's floor rows are released with. */
export const floor = {};

/** The matters of rows that name no held talk: releasing one by its name
 * opens nothing, whatever the sweep of `released` then opens. */
export const misnamed = [];
/** The held talks that no row names: nobody is told to release them. */
export const unrowed = [];

async function named(row) {
  const { held } = await import('../lib/talk-ruling.mjs');
  const { resting } = await import('../lib/talk-held.mjs');
  const talks = [...talksOnFile(), ...lists.flat()];
  // what a release by name opens: held, or waiting on a silence or a repeat
  return talks.some((t) => (t.id === row.matter
    || t.id.startsWith(`${row.matter}#`)) && (held(t) || resting(t)
    || t.turns.at(-1)?.reasked));
}

/** The account manager's release, over all of it; how many it opened.
 * `clock`: the release the clock gives a due row, with no words. */
export async function released(clock) {
  const { releaseHeld } = await import('../lib/talk-release.mjs');
  const { releaseRow } = await import('../lib/talk-release.mjs');
  const words = clock ? '' : 'The answer has come: ask again.';
  const by = clock ? 'clock' : 'account-manager';
  const open = (dir) => releaseHeld(dir, words, by, undefined, clock)
    .length;
  let n = 0;
  // the answer to each alarm first, as the account manager gives it
  const { held } = await import('../lib/talk-ruling.mjs');
  const rows = heldRows();
  unrowed.push(...[...talksOnFile(), ...lists.flat()].filter((t) => held(t)
    && !rows.some((r) => t.id === r.matter
      || t.id.startsWith(`${r.matter}#`))).map((t) => t.id));
  for (const r of rows) {
    if (!r.verdict && !await named(r)) misnamed.push(r.matter);
    await releaseRow(r.file, r.order,
      { matter: r.matter, words, by, clock }, floor.seats);
    n += 1;
  }
  for (const dir of dirs.filter((d) => fs.existsSync(d))) {
    n += open(dir);
    await reread(dir);
  }
  const shelf = fs.mkdtempSync(path.join(os.tmpdir(), 'talk-shelf-'));
  for (const list of lists) {
    const file = path.join(shelf, 'talks.json');
    fs.writeFileSync(file, JSON.stringify(list));
    n += open(shelf);
    list.splice(0, Infinity, ...JSON.parse(fs.readFileSync(file, 'utf8')));
  }
  // the copy the release was made on is no talk of the step's
  fs.rmSync(shelf, { recursive: true, force: true });
  return n;
}
