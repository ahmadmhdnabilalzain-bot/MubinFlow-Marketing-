// The one block, used at every road: before a concept picture is paid
// for, before a concept is shown, before a page joins a site and before
// a site is handed over. A record is bound to the very bytes reviewed;
// no seat, setting or flag passes a broken line.
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { faultText } from './eye.mjs';
import { judgeEye } from './judge.mjs';
import { lookFaults } from './page.mjs';
import { planFaults } from './plan.mjs';
import { pageStills } from './stills.mjs';

export { planFaults };
/** After this many paid makes that broke a line, no third is made. */
export const PAID_LIMIT = 2;
export const THINK_ANEW = 'cheap look: two paid makes broke the list; the '
  + 'piece is not made a third time (4bn): think it out anew from its reason';

export const shaOf = (bytes) => crypto.createHash('sha256').update(bytes)
  .digest('hex');
export const shaFile = (file) => shaOf(fs.readFileSync(file));

/** `eye`: the eyeReview result of the very file at `file`. */
export const recordFor = (file, eye) => ({ sha: shaFile(file), ok: eye.ok,
  broken: eye.broken, faults: eye.faults, remarks: eye.remarks,
  whole: eye.whole });

/** Why the file may not be shown on its record; [] when it may. */
export function recordFaults(file, record) {
  if (!record) return ['cheap look: never reviewed against the list'];
  if (record.sha !== shaFile(file)) return ['cheap look: the review is of '
    + 'other bytes'];
  if (record.ok !== true || record.broken?.length) {
    return record.faults?.length ? record.faults
      : ['cheap look: a line of the list is broken'];
  }
  return [];
}

export const lookPath = (dir) => path.join(dir, 'cheap-look.json');

/** The review of one concept picture, filed beside it. `bytes` is the
 * small copy the reviewer sees; the record is bound to `file`. */
export async function eyePicture(file, bytes, { ask, model }) {
  const eye = await judgeEye({ ask, model, pictures: [{ view: 'desktop',
    name: 'concept.jpg', bytes }] });
  const record = recordFor(file, eye);
  fs.writeFileSync(lookPath(path.dirname(file)), `${JSON.stringify(record,
    null, 2)}\n`);
  return { ...eye, faults: eye.faults.length ? eye.faults
    : eye.broken.map(faultText) };
}

/** Why the picture at `file` may not be shown; [] when it may. */
export function pictureFaultsOnFile(file) {
  let record;
  try {
    record = JSON.parse(fs.readFileSync(lookPath(path.dirname(file)),
      'utf8'));
  } catch (e) {
    if (e.code !== 'ENOENT') throw e;
  }
  return recordFaults(file, record);
}

/** The reviewer's look at a built page, every view; [] when clear. */
export async function eyePage(file, { ask, model, stills = pageStills }) {
  const eye = await judgeEye({ ask, model, kind: 'page',
    pictures: await stills(file) });
  const record = recordFor(file, eye);
  fs.writeFileSync(lookPath(path.dirname(file)), `${JSON.stringify(record,
    null, 2)}\n`);
  return { ...eye, faults: eye.ok ? [] : eye.faults.length ? eye.faults
    : eye.broken.map(faultText) };
}

/** The code checks of a page together with the gate it already had. */
export async function qaWithLook(file, opts, qa) {
  const [first, look] = await Promise.all([qa(file, opts),
    lookFaults(file)]);
  return [...first, ...look];
}
