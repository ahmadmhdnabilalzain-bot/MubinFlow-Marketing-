// The one door a held talk files its row through (LEDGER 5dp): exactly one
// row a talk, naming it and who owes the answer, gone once it closes. A
// talk filed in no job tells nobody, which is refused aloud.
import { unended } from './talk-held.mjs';
import fs from 'node:fs';
import { createHash } from 'node:crypto';
import path from 'node:path';
import { writeAtomic } from './atomic-write.mjs';
import { withFile } from './file-lock.mjs';
import { toolCommand } from './hand-in.mjs';
import { heldList, writeList } from './held-list.mjs';
import { heldRow } from './held-row.mjs';
import { allJobs, changeRows, openRows } from './held-rows.mjs';
import { NO_JOB, jobName } from './job-name.mjs';
import { homeOf } from './talk-home.mjs';
import { afterTalk, joinRows } from './held-join.mjs';
import { held } from './talk-ruling.mjs';
import { unlifted, waits } from './talk-state.mjs';
import { refusedWhy } from './lift-words.mjs';
import { talkProblems } from './talks.mjs';
import { noteTalk, raised, waitsFor } from './talk-unfinished.mjs';

const INSIDE = new Set(['docs', 'talks', 'arabic-talk', 'people']);

/** The job of a talk's home: { dir, order }. The folder holding the order,
 * else the job folder itself, whose rows go to held.json. */
function jobOf({ file, job }) {
  let at = path.dirname(file);
  const own = INSIDE.has(path.basename(at)) ? path.dirname(at) : at;
  for (let up = 0; up < 5; up += 1, at = path.dirname(at)) {
    const order = path.join(at, 'order.json');
    if (!fs.existsSync(order)) continue;
    const got = JSON.parse(fs.readFileSync(order, 'utf8'));
    const number = job ?? got.jobNumber;
    return { dir: at, order: number ?? got.orderId ?? jobName(at),
      guessed: !number };
  }
  return { dir: own, order: job ?? jobName(own), guessed: !job };
}

// a road that keys its rows by piece says how: two pieces' talks share ids
const matterOf = (home, talk) => home.key?.(talk.id) ?? talk.id;

function rowsAt(home) {
  if (home.on) {
    return { on: home.on,
      order: home.job ?? home.on.jobNumber ?? home.on.orderId
        ?? NO_JOB };
  }
  if (home.dir) {
    return { dir: home.dir, order: home.job ?? jobName(home.dir) };
  }
  if (home.rows) return { file: home.rows,
      order: home.job ?? jobName(path.dirname(home.rows)) };
  return jobOf(home);
}

/** A row that only says `talk` is held, whoever filed it: the door's, or a
 * step's marked as the talk's (held-join). A road may hold on a closed
 * talk under the same matter: that reason is the road's to lift. */
const ours = (talk, matter) => (r) => r.kind === 'held' && r.matter === matter
  && (r.why.startsWith(`Talk ${talk.id} is held: `)
    || (r.talk === talk.id && (r.owner === 'door' || r.owner === 'talk')));

const fileOf = (at) => at.file ?? path.join(at.dir, 'order.json');

/** The door's rows of this talk, under any job. */
const rowsHad = (at, mine) => (at.on ? at.on.approvals ?? []
  : openRows(fileOf(at))).filter(mine);

/** Takes the door's rows of this talk away, whatever job they name; a
 * road's own reason in one stays. */
function drop(at, matter, mine) {
  if (!at.on) {
    changeRows(fileOf(at), undefined, matter,
      (r) => (mine(r) ? afterTalk(r) : r));
  } else if (at.on.approvals?.some(mine)) {
    at.on.approvals = at.on.approvals
      .flatMap((r) => (mine(r) ? afterTalk(r) ?? [] : [r]));
  }
}

/** What a step added to a row, so that rewriting it loses none. */
const added = (row = {}) => {
  // the clock mark is given anew each time: it ends with the waiting
  const { kind, order, matter, seat, to, why, at, reason, talk, handUp,
    reasons, clock, ...more } = row;
  return more;
};

/** True where `row` already holds all of `given`. */
const carries = (row, given) => Object.entries(given)
  .every(([k, v]) => JSON.stringify(row[k]) === JSON.stringify(v));

function homeless(talk) {
  const root = allJobs();
  if (!root) {
    throw new Error(`talk ${talk.id} is held and tells nobody: it is filed `
      + 'in no job, so its road must name one (talk-home atHome)');
  }
  fs.mkdirSync(root, { recursive: true });
  const file = path.join(root, 'held.json');
  withFile(file, () => keepRow(file, talk, homeOf(talk)?.file));
}

/** `talk` written beside the list `file`; the file it now lies in. */
function filedHere(file, talk) {
  const name = createHash('sha256').update(talk.id).digest('hex');
  const at = path.join(path.dirname(file), 'team-talks',
    `${name.slice(0, 16)}.json`);
  fs.mkdirSync(path.dirname(at), { recursive: true });
  writeAtomic(at, `${JSON.stringify({ talks: [talk] }, null, 1)}\n`);
  return path.resolve(at);
}

/** `talkFile`: where the talk lies, for its release, when a road said. */
function keepRow(file, talk, talkFile) {
  const rows = heldList(file) ?? [];
  if (rows.some(ours(talk, talk.id))) return;
  // a list no road filed: its talk gets a file here, for its release
  const lies = talkFile ? path.resolve(talkFile) : filedHere(file, talk);
  const release = toolCommand(['tools/team-release.mjs', talk.id, '--words',
    '<answer>']);
  // no order to name: the sweep reads this list and raises the alarm
  const row = { ...heldRow({ order: 'none', matter: talk.id, talk: talk.id,
    seat: waitsFor(talk), at: new Date().toISOString(),
    why: `talk ${talk.id} is held: ${talkProblems([talk])[0]}. To release `
      + `it: ${release} #` }),
  order: null, talkFile: lies };
  writeList(file, [...rows, row]);
}

function homelessClosed(talk) {
  const root = allJobs();
  if (!root) return false;
  const file = path.join(root, 'held.json');
  if (!fs.existsSync(file)) return false;
  withFile(file, () => {
    const rows = heldList(file) ?? [];
    const left = rows.filter((r) => !ours(talk, talk.id)(r));
    if (left.length < rows.length) writeList(file, left);
  });
  return false;
}

/** A caller that does not say leaves an open talk's clock mark be. */
const kept = (had, talk) => had?.clock && talk.state !== 'confirmed'
  && talk.ruler === undefined;

/** `nextRun`: the road's maker makes again in its normal next run, so a
 * ruled talk that only waits for that run files no row (LEDGER 5ef). Once
 * the run has not answered (tries used) it is held and has its row. */
export function talkRow(talk, { nextRun = false, clock } = {}) {
  // the next run acts on it at once, unless only the clock can move it
  if (nextRun && !clock && waits(talk) && !held(talk)) {
    rowClosed(talk);
    return;
  }
  const home = homeOf(talk);
  if (!home || home.nowhere) return homeless(talk);
  const at = rowsAt(home);
  const matter = matterOf(home, talk);
  const mine = ours(talk, matter);
  const [had, ...more] = rowsHad(at, mine);
  // a run that brings no reason keeps the one the row has
  const reason = unlifted(talk) && !talk.judging ? refusedWhy(talk)
    : home.reason ?? had?.reason;
  // what the step hands over with the hold: its release data and piece
  // seats of a "stands" still silent: the order's clock comes back to it
  const given = { ...home.data, ...(home.piece && { piece: home.piece }),
    ...((clock ?? kept(had, talk)) && { clock: true }),
    ...((talk.liftWaits || unended(talk)) && { clock: true }) };
  // exactly one row a talk, naming who owes the answer now, and why
  if (had && !more.length && had.seat === waitsFor(talk)
    && had.reason === reason && carries(had, given)
    // the clock's mark ends with the waiting
    && (!had.clock || given.clock)
    && (had.handUp ?? 0) >= raised(talk)
    && (!home.job || had.order === home.job)) return;
  if (home.dir) fs.mkdirSync(home.dir, { recursive: true });
  const to = { ...at, reason, keep: { ...added(had), ...given },
    // a name the door had to guess yields to the road that knows it
    guessed: home.job ? false : at.guessed ?? !home.on?.jobNumber,
    order: home.job ?? had?.order ?? at.order };
  if (had && !more.length) {
    return rewrite(at, matter, mine, composed(talk, to, matter));
  }
  // more than one was never filed by this door: they give way to one
  if (had) drop(at, matter, mine);
  noteTalk(talk, to, matter);
}

/** The door's row as it now reads, filed nowhere yet. */
function composed(talk, to, matter) {
  const held = {};
  noteTalk(talk, { ...to, on: held, file: undefined, dir: undefined },
    matter);
  return held.approvals[0];
}

/** `row` takes the place of the door's row in one write, so a kill never
 * leaves the talk with none; a road's reason in it stays. `change` is pure:
 * it is run once to see and again to write. */
function rewrite(at, matter, mine, row) {
  const change = (r) => {
    if (!mine(r)) return r;
    const road = afterTalk(r);
    return road ? joinRows(road, row) : row;
  };
  if (at.on) at.on.approvals = at.on.approvals.map(change);
  else changeRows(fileOf(at), undefined, matter, change);
}

/** A closed talk's row goes: that one, no later talk's. */
export function rowClosed(talk) {
  const home = homeOf(talk);
  if (!home || home.nowhere) return homelessClosed(talk);
  const at = rowsAt(home);
  const matter = matterOf(home, talk);
  const mine = ours(talk, matter);
  const there = Boolean(home.on && at.on.approvals?.some(mine));
  drop(at, matter, mine);
  return there;
}
