// The repair's own question met by silence: no answer is no verdict. The
// judged build waits, unfiled, with one row, and the question is asked
// again on the talks' clock (talk-due.mjs): 10 and 60 minutes, then 360.
// The row is the clock's (order-held.ts wakes it), and a person's release
// of it asks at once.
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { buildRecordOf, folderSha } from './build-folder.mjs';
import { fileHeld, rowGone } from './held-file.mjs';
import { readOrderFile as readOrder, writeOrderFile as writeOrder }
  from './hand-edit.mjs';
import { readSaid } from './strict-answer.mjs';
import { ASKINGS } from './talk-hollow.mjs';
import { dueAfter } from './talk-due.mjs';

const HELD = { ok: false, code: 'not-connected', message: 'page review: '
  + 'held: the reviewer has not answered' };

/** `role`'s answer read by `read`, asked at once up to ASKINGS times; else
 * { silent: true }: a call that fails or says nothing readable is none. */
export async function answered(ask, role, read, { pieceId, ...q }) {
  for (let n = 0; n < ASKINGS; n += 1) {
    try {
      const { text } = await ask(role, { ...q, pieceId });
      if (readSaid(text, { key: 'met', keys: ['seen'] }).kind
        !== 'unreadable') {
        return read(text);
      }
    } catch (e) {
      console.log(`PAGE REVIEW the reviewer: ${e.message}`);
    }
  }
  return { silent: true };
}

/** True where the clock asks again at `at`; `times` of the silences. */
function due(times, at) {
  const since = (x) => (Date.parse(x) - Date.parse(times[0])) / 60_000;
  let n = 0;
  if (times.length > 1) {
    while (dueAfter(n) <= since(times.at(-1))) n += 1;
  }
  return since(at) >= dueAfter(n);
}

/** What waits of the build `record`: { verdict, silent, held }, `held`
 * where it is not yet time to ask again; else nothing. */
export function waitingMet(order, record) {
  const wait = order.pageWaits;
  if (wait?.record !== record) return undefined;
  return wait.woken || due(wait.silent, new Date().toISOString()) ? wait
    : { ...wait, held: HELD };
}

/** A person released `matter`: the question is asked at the next run,
 * whatever the clock says. */
export function wakeMet(file, matter) {
  // a job with no order holds no page
  if (!fs.existsSync(file)) return;
  const order = readOrder(file);
  const wait = order.pageWaits;
  if (wait?.matter === matter) keepWait(file, { ...wait, woken: true });
  // the row of a build that "cannot be said": one press, for the page as
  // it was when the row was raised
  if (/^page-review:.*:seen$/.test(matter)) {
    const row = (order.approvals ?? []).find((r) => r.kind === 'held'
      && r.matter === matter);
    keep(file, { pageGoOn: { print: row?.print } });
  }
}

/** What the newest build's files hold, told by one print: the maker builds
 * into the same folder, so the folder's name says nothing. */
export function newestPrint(file, order) {
  const build = buildRecordOf(order);
  return build ? folderSha(path.resolve(path.dirname(file),
    build.rec.buildDir)) : undefined;
}

const keep = (file, more) =>
  writeOrder(file, { ...readOrder(file), ...more });
const keepWait = (file, pageWaits) => keep(file, { pageWaits });

const sha = (v) => crypto.createHash('sha256').update(v).digest('hex');

/** One part's answer. A part met is kept by what it was shown and asked
 * about (`about`), and is not asked again while those stay the same. */
export async function partSeen(file, about, files, ask) {
  const key = sha(JSON.stringify([about,
    files.map((f) => [f.name, sha(f.bytes)])]));
  const had = readOrder(file).pageParts?.[key];
  if (had) return had;
  const got = await ask();
  if (got.met) {
    keep(file, { pageParts: { ...readOrder(file).pageParts, [key]: got } });
  }
  return got;
}

/** Keeps the judged `verdict` unfiled and files the one row, on the matter
 * of the ruled talk, so the two are one row. */
export function holdMet({ file, jobNumber }, matter, record, verdict, had) {
  keepWait(file, { record, verdict, matter,
    silent: [...(had?.silent ?? []), new Date().toISOString()] });
  fileHeld(file, { order: jobNumber, matter,
    seat: 'creative-director', clock: true, open: true, why: 'the page is '
      + 'held: the reviewer has not answered on the pages of this build' });
  return HELD;
}

/** The question was answered, or none is owed: the wait and row go. */
export function endMet({ file }) {
  const wait = readOrder(file).pageWaits;
  if (!wait) return;
  keepWait(file, undefined);
  rowGone(file, wait.matter);
}
