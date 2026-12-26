// The talk of a rule read, filed beside the draft it is about, as each turn
// is made. A run that stopped or was held goes on with that draft: only the
// missing confirmation is asked, and nothing is written again.
import { createHash } from 'node:crypto';
import path from 'node:path';
import { fileHeldIn, rowGone } from './held-file.mjs';
import { orderRows } from './held-rows.mjs';
import { heldRow } from './held-row.mjs';
import { ruleSeats } from './rule-talks.mjs';
import { atHome } from './talk-home.mjs';
import { unfinished } from './talk-unfinished.mjs';
import { keepJson, readKept } from './talks.mjs';

const shaOf = (text) => createHash('sha256').update(text).digest('hex');
const fileOf = (dir, s, kind) => path.join(dir,
  `${kind}-${encodeURIComponent(s.draft.id)}.json`);

/** The filed talks in place of those handed in, whatever the draft: a filed
 * talk never leaves the record. The filed draft too, where it is of the same
 * first draft. */
export function takeUp(kept, s) {
  s.from = shaOf(s.draft.text);
  s.talks = readKept(fileOf(kept, s, 'talks'), s.talks);
  const had = readKept(fileOf(kept, s, 'draft'), null);
  if (had?.from !== s.from) return;
  s.draft = { ...s.draft, text: had.text };
  return true;
}

/** How a draft comes into a round. One that brings a ruled talk a side has
 * not confirmed, filed or on its record, is neither read nor written: only
 * the missing yes is asked. `done`: 'held' without it, 'stood' where the
 * ruling lets the draft stand. */
export async function opening(o, s) {
  // a ruling already had on a draft that is not the filed one is old news
  const filed = takeUp(o.kept, s);
  s.stuck = readKept(fileOf(o.kept, s, 'draft'), null)?.stuck;
  // so is one whose row was released: the writer works on the draft again
  const released = s.stuck && !orderRows(rowsFile(o), o.job)
    .some((r) => r.matter === stuckMatter(s));
  if (released) s.stuck = undefined;
  // (the release may have opened that talk again)
  s.old = new Set(filed && !released ? [] : s.talks
    .filter((t) => released || t.state === 'confirmed').map((t) => t.id));
  // a held one files its row on the round's job, where the round looks
  atHome(s.talks, { rows: rowsFile(o), job: o.job });
  const waited = s.talks.filter((t) => t.ruler && t.state !== 'confirmed');
  if (!waited.length) return;
  await finishTalk(o, s);
  const ids = new Set(waited.map((t) => t.id));
  if (s.talks.some((t) => ids.has(t.id) && t.state !== 'confirmed')) {
    s.done = 'held';
  }
}

export function file(kept, s) {
  keepJson(fileOf(kept, s, 'draft'), { from: s.from, text: s.draft.text,
    ...(s.stuck && { stuck: true }) });
  keepJson(fileOf(kept, s, 'talks'), s.talks);
}

/** A ruled talk a side has not confirmed is finished: before the round
 * redoes anything, and after it. The helper files and removes its held row,
 * in `rows` (the job's folder). Still without the word, it stays open and
 * the draft stays blocked. */
export async function finishTalk(o, s) {
  try {
    await unfinished({ talks: s.talks, save: o.save, order: o.job,
      dir: o.rows, matter: `rule-read-${s.draft.id}`, of: () => true,
      ...ruleSeats(o) });
  } catch (e) {
    if (e.name !== 'TalkHeld') throw e;
  }
}

const rowsFile = (o) => path.join(o.rows, 'order.json');
const stuckMatter = (s) => `rule-stands-${s.draft.id}`;

/** A draft the manager let stand and a rule still finds fault with: no
 * ruling lifts the rule and nothing more is written, so it has one row,
 * which says why, until the draft is clear or the row is released. */
export async function tellStuck(o, s, open) {
  if (!open || !letStand(s)) {
    if (s.stuck) rowGone(rowsFile(o), stuckMatter(s), o.job);
    s.stuck = undefined;
  } else {
    const why = s.last.findings.map((f) => `${f.file}:${f.line} "${
      f.words}" (${f.why})`).join('; ') || 'the read is not clear';
    fileHeldIn(o.rows, heldRow({ order: o.job, matter: stuckMatter(s),
      seat: s.draft.by, at: new Date().toISOString(),
      why: `draft ${s.draft.id} is blocked: ${why}; it was ruled to stand, `
        + 'and no ruling lifts a rule: release it to have it worked again' }));
    s.stuck = true;
  }
  await o.save();
}

/** The manager ruled that the draft stands as it is. */
export const letStand = (s) => {
  const last = s.talks.at(-1);
  return last?.stands === true && !s.old?.has(last.id);
};
