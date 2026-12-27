// The print of each file of the refused work, taken at the ruling and read
// again right before anything is made: what was ruled on is what is worked
// on. It loads nothing of the talks.
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';

const END = { '.png': '49454e44ae426082', '.jpg': 'ffd9',
  '.jpeg': 'ffd9' };

/** { bytes, sha } of the file, or { none } saying why there is none. */
function read(file) {
  try {
    if (fs.statSync(file).isDirectory()) return { none: 'is a folder' };
    const got = fs.readFileSync(file);
    const end = END[path.extname(file).toLowerCase()];
    return { bytes: got.length,
      sha: createHash('sha256').update(got).digest('hex'),
      // a picture that ends as its kind does is whole
      ...(end && { whole: got.toString('hex').endsWith(end) }) };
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
  // a whole picture is cut when it lost its end; anything else, when shorter
  const cut = was.whole ? !now.whole : now.bytes < was.bytes;
  return cut ? 'is cut short' : 'holds other bytes';
}

/** The first file that is not as it was ruled on: { file, name, how }. */
export function changedSince(prints) {
  for (const was of prints ?? []) {
    const how = howOf(was, read(was.file));
    if (how) {
      return { file: was.file, name: path.basename(was.file), how,
        whole: was.whole };
    }
  }
  return null;
}

/** False where nothing can be said of the file as it is now: not there to
 * be read, empty, or a whole picture since cut off before its end. */
export function rulable({ file, whole }) {
  const now = read(file);
  if (now.none || !now.bytes) return false;
  return !(whole && now.whole === false);
}

/** What is said of a changed file, and the ways out of the hold. */
export const changedSays = ({ name, how }) => `The file ${name} ${how}: `
  + 'nothing is made. Put it back as it was ruled on, or release the row '
  + 'and the manager is asked about it as it is now.';
export const notRulable = ({ name, how }) => `The file ${name} ${how}: it `
  + 'cannot be ruled on. Only putting it back as it was frees it.';

const lastChange = (t) => (t.turns ?? []).findLastIndex((x) => x.changed);

/** True where a release came after the file was said changed. */
export const releasedSince = (t) => lastChange(t) >= 0
  && t.turns.slice(lastChange(t)).some((x) => x.released);

/** What every try's mark starts with. */
export const TRIED = 'A try at the ruled work';

/** A try at the ruled work since: the file was back, as ruled. */
const triedSince = (t) => t.turns.slice(lastChange(t) + 1)
  .some((x) => x.text?.startsWith(TRIED));

/** True while the talk is held for a changed file. */
export const onFile = (t) => !t.acted && lastChange(t) >= 0
  && !releasedSince(t) && !triedSince(t);

/** What is said of the file of a talk held for it. */
export const fileSaid = (t) => t.turns[lastChange(t)].text;

/** `t` held because a file of its work is not as ruled on, said once on
 * the talk until it is released; a later run goes on when the file is back. */
export function heldOnFile(t, text, at) {
  const mark = { by: t.to, kind: 'event', text, at, changed: true };
  // the same fault is said once; another one is said anew
  const same = onFile(t) && fileSaid(t).split(':')[0] === text.split(':')[0];
  return { ok: true, held: true,
    talk: same ? t : { ...t, turns: [...t.turns, mark] } };
}
