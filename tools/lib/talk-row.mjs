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
  for (let up = 0; up < 3; up += 1, at = path.dirname(at)) {
    const order = path.join(at, 'order.json');
    if (!fs.existsSync(order)) continue;
    const got = JSON.parse(fs.readFileSync(order, 'utf8'));
    const number = job ?? got.jobNumber ?? got.orderId;
    return { dir: at, order: number ?? path.basename(at) };
  }
  return { dir: own, order: job ?? path.basename(own) };
}

export function talkRow(talk) {
  const home = homeOf(talk);
  if (!home) {
    throw new Error(`talk ${talk.id} is held and tells nobody: it is filed `
      + 'in no job, so its road must name one (talk-home atHome)');
  }
  noteTalk(talk, jobOf(home), talk.id);
}

/** A closed talk's row goes: that one, no later talk's. */
export function rowClosed(talk) {
  const home = homeOf(talk);
  if (!home) return;
  const at = jobOf(home);
  changeRows(path.join(at.dir, 'order.json'), at.order, talk.id, () => null);
}
