// The one door a held talk files its row through (LEDGER 5dp): exactly one
// row a talk, naming it and who owes the answer, gone once it closes. A
// talk filed in no job tells nobody, which is refused aloud.
import fs from 'node:fs';
import path from 'node:path';
import { changeRows } from './held-rows.mjs';
import { homeOf } from './talk-home.mjs';
import { noteTalk } from './talk-unfinished.mjs';

const INSIDE = new Set(['docs', 'talks', 'arabic-talk']);

/** The job of a talk's home: { dir, order }. The folder holding the order,
 * else the job folder itself, whose rows go to held.json. */
function jobOf({ file, job }) {
  let at = path.dirname(file);
  const own = INSIDE.has(path.basename(at)) ? path.dirname(at) : at;
  for (let up = 0; up < 5; up += 1, at = path.dirname(at)) {
    const order = path.join(at, 'order.json');
    if (!fs.existsSync(order)) continue;
    const got = JSON.parse(fs.readFileSync(order, 'utf8'));
    const number = job ?? got.jobNumber ?? got.orderId;
    return { dir: at, order: number ?? path.basename(at) };
  }
  return { dir: own, order: job ?? path.basename(own) };
}

export function talkRow(talk) {
  // the live client chat is no job's work: its talks file no row
  if (talk.channel === 'chat-reply') return;
  const home = homeOf(talk);
  if (!home) {
    throw new Error(`talk ${talk.id} is held and tells nobody: it is filed `
      + 'in no job, so its road must name one (talk-home atHome)');
  }
  noteTalk(talk, rowsAt(home), matterOf(home, talk));
}

// a road that keys its rows by piece says how: two pieces' talks share ids
const matterOf = (home, talk) => home.key?.(talk.id) ?? talk.id;

function rowsAt(home) {
  if (home.on) {
    return { on: home.on,
      order: home.job ?? home.on.jobNumber ?? home.on.orderId };
  }
  if (home.dir) {
    return { dir: home.dir, order: home.job ?? path.basename(home.dir) };
  }
  if (home.rows) return { file: home.rows, order: home.job };
  return jobOf(home);
}

/** The door's own row of `talk`: a road may hold on a closed talk and say
 * so under the same matter, and that row is the road's to lift. */
const ours = (talk, matter) => (r) => r.kind === 'held'
  && r.matter === matter && r.why.startsWith(`Talk ${talk.id} is held: `);

/** A closed talk's row goes: that one, no later talk's. */
export function rowClosed(talk) {
  const home = homeOf(talk);
  if (!home) return false;
  const matter = matterOf(home, talk);
  const mine = ours(talk, matter);
  if (home.on) {
    const rows = home.on.approvals;
    const i = rows?.findIndex(mine) ?? -1;
    if (i >= 0) rows.splice(i, 1);
    return i >= 0;
  }
  const at = rowsAt(home);
  changeRows(at.file ?? path.join(at.dir, 'order.json'), at.order, matter,
    (r) => (mine(r) ? null : r));
  return false;
}
