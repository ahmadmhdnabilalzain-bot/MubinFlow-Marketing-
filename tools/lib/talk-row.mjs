// The one door a held talk files its row through (LEDGER 5dp): exactly one
// row a talk, naming it and who owes the answer, gone once it closes. A
// talk no road has placed goes on the team's own list (the jobs folder's
// held.json), so somebody is told even where the call is then refused.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { changeRows, openRows } from './held-rows.mjs';
import { NO_JOB, jobName } from './job-name.mjs';
import { homeOf } from './talk-home.mjs';
import { afterTalk } from './held-join.mjs';
import { held } from './talk-ruling.mjs';
import { waits } from './talk-state.mjs';
import { noteTalk, waitsFor } from './talk-unfinished.mjs';

const INSIDE = new Set(['docs', 'talks', 'arabic-talk', 'people']);
const REPO = fileURLToPath(new URL('../..', import.meta.url));

const teamList = () => ({ order: NO_JOB,
  dir: process.env.MF_JOBS_ROOT ?? path.join(REPO, 'jobs') });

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

/** The door's own row of `talk`: a road may hold on a closed talk and say
 * so under the same matter, and that row is the road's to lift. */
const ours = (talk, matter) => (r) => r.kind === 'held'
  && r.matter === matter && r.why.startsWith(`Talk ${talk.id} is held: `);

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
  const { kind, order, matter, seat, to, why, at, reason, talk, handUp,
    reasons, ...more } = row;
  return more;
};

/** True where `row` already holds all of `given`. */
const carries = (row, given) => Object.entries(given)
  .every(([k, v]) => JSON.stringify(row[k]) === JSON.stringify(v));

/** `nextRun`: the road's maker makes again in its normal next run, so a
 * ruled talk that only waits for that run files no row (LEDGER 5ef). Once
 * the run has not answered (tries used) it is held and has its row.
 * A talk with no home is filed on the team's list and then refused;
 * `filedIsTold`: the engine's own call, which goes on once it is. */
export function talkRow(talk, { nextRun = false, filedIsTold = false } = {}) {
  if (nextRun && waits(talk) && !held(talk)) {
    rowClosed(talk);
    return;
  }
  const found = homeOf(talk);
  const placed = found && !found.nowhere;
  fileRow(talk, placed ? found : {}, placed ? rowsAt(found) : teamList());
  if (placed || (filedIsTold && !found)) return;
  throw new Error(`talk ${talk.id} is held and tells nobody: it is filed `
    + 'in no job, so its road must name one (talk-home atHome)');
}

/** The one row of `talk` at `at`, written where it says something new. */
function fileRow(talk, home, at) {
  const matter = matterOf(home, talk);
  const mine = ours(talk, matter);
  const [had, ...more] = rowsHad(at, mine);
  // a run that brings no reason keeps the one the row has
  const reason = home.reason ?? had?.reason;
  // what the step hands over with the hold: its release data and piece
  const given = { ...home.data, ...(home.piece && { piece: home.piece }) };
  // exactly one row a talk, naming who owes the answer now, and why
  if (had && !more.length && had.seat === waitsFor(talk)
    && had.reason === reason && carries(had, given)
    && (!home.job || had.order === home.job)) return;
  if (home.dir) fs.mkdirSync(home.dir, { recursive: true });
  if (had) drop(at, matter, mine);
  noteTalk(talk, { ...at, reason, keep: { ...added(had), ...given },
    // a name the door had to guess yields to the road that knows it
    guessed: home.job ? false : at.guessed ?? !home.on?.jobNumber,
    order: home.job ?? had?.order ?? at.order }, matter);
}

/** A closed talk's row goes: that one, no later talk's. */
export function rowClosed(talk) {
  const home = homeOf(talk);
  if (!home || home.nowhere) return false;
  const at = rowsAt(home);
  const matter = matterOf(home, talk);
  const mine = ours(talk, matter);
  const there = Boolean(home.on && at.on.approvals?.some(mine));
  drop(at, matter, mine);
  return there;
}
