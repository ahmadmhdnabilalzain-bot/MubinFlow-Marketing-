// The print of each file of the refused work, taken at the ruling and read
// again right before anything is made: what was ruled on is what is worked
// on. It loads nothing of the talks.
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';

/** { bytes, sha } of the file, or { none } saying why there is none. */
function read(file) {
  try {
    if (fs.statSync(file).isDirectory()) return { none: 'is a folder' };
    const got = fs.readFileSync(file);
    return { bytes: got.length,
      sha: createHash('sha256').update(got).digest('hex') };
  } catch (e) {
    if (e.code === 'ELOOP') return { none: 'is a link that goes round' };
    return { none: e.code === 'ENOENT' ? 'is missing'
      : `cannot be read (${e.code})` };
  }
}

/** The prints of the files `work` names on disk. */
export const printsOf = (work) => (work?.files ?? [])
  .filter((f) => !f?.bytes)
  .map((f) => path.resolve(typeof f === 'string' ? f : f.name))
  .map((file) => ({ file, ...read(file) }));

function howOf(was, now) {
  if (now.none) return now.none;
  if (now.sha === was.sha) return null;
  if (!now.bytes) return 'is empty';
  return now.bytes < was.bytes ? 'is cut short' : 'holds other bytes';
}

/** The first file that is not as it was ruled on: { file, name, how }. */
export function changedSince(prints) {
  for (const was of prints ?? []) {
    const how = howOf(was, read(was.file));
    if (how) return { file: was.file, name: path.basename(was.file), how };
  }
  return null;
}

/** What is said of a changed file. */
export const changedSays = ({ name, how }) => `The file ${name} ${how}: `
  + 'nothing is made until it is back as it was ruled on.';

/** `t` held because a file of its work is not as ruled on, said once on
 * the talk; a later run goes on when the file is back. */
export function heldOnFile(t, text, at) {
  const said = t.turns.some((x) => x.text === text);
  return { ok: true, held: true, talk: said ? t : { ...t, turns: [...t.turns,
    { by: t.to, kind: 'event', text, at }] } };
}
