// The repair's own question met by silence: no answer is no verdict. The
// judged build waits, unfiled, with one row, and the question is asked
// again on the talks' clock (talk-due.mjs): 10 and 60 minutes, then 360.
// The row is the clock's (order-held.ts wakes it), and a person's release
// of it asks at once.
import fs from 'node:fs';
import { fileHeld, rowGone } from './held-file.mjs';
import { readOrderFile as readOrder, writeOrderFile as writeOrder }
  from './hand-edit.mjs';
import { readSaid } from './strict-answer.mjs';
import { ASKINGS } from './talk-ask.mjs';
import { dueAfter } from './talk-due.mjs';

const HELD = { ok: false, code: 'not-connected', message: 'page review: '
  + 'held: the reviewer has not answered' };

/** `role`'s answer read by `read`, asked at once up to ASKINGS times; else
 * { silent: true }: a call that fails or says nothing readable is none. */
export async function answered(ask, role, read, { pieceId, ...q }) {
  for (let n = 0; n < ASKINGS; n += 1) {
    try {
      const { text } = await ask(role, { ...q, pieceId });
      if (readSaid(text, { key: 'met' }).kind !== 'unreadable') {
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
  const wait = readOrder(file).pageWaits;
  if (wait?.matter === matter) keepWait(file, { ...wait, woken: true });
}

const keepWait = (file, pageWaits) =>
  writeOrder(file, { ...readOrder(file), pageWaits });

/** Keeps the judged `verdict` unfiled and files the one row, on the matter
 * of the ruled talk, so the two are one row. */
export function holdMet({ file, jobNumber }, matter, record, verdict, had) {
  keepWait(file, { record, verdict, matter,
    silent: [...(had?.silent ?? []), new Date().toISOString()] });
  fileHeld(file, { order: jobNumber, matter,
    seat: 'creative-director', clock: true, open: true, why: 'the page is '
      + 'held: the reviewer has not answered whether this build meets the '
      + 'ruling' });
  return HELD;
}

/** The question was answered, or none is owed: the wait and row go. */
export function endMet({ file }) {
  const wait = readOrder(file).pageWaits;
  if (!wait) return;
  keepWait(file, undefined);
  rowGone(file, wait.matter);
}
