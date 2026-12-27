// Who a made thing is, and what a person's decisions on it may touch. One
// key names it for its talk, takes, refused work, verdict and releases: the
// order (the talk's job), the film, the thing itself and all it is made
// from. No decision passes from one key to another.
import { keptJson } from './needed-file.mjs';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { writeAtomic } from './atomic-write.mjs';
import { withFile } from './file-lock.mjs';

export const print = (x) => createHash('sha256').update(x).digest('hex')
  .slice(0, 16);

/** The one key. `piece` is the video or post the thing belongs to, `who`
 * the cast member, place, prop or shot itself, then everything the picture
 * is made from. A caller that leaves out the piece or the model is a fault:
 * without them two works would be one. */
export function pictureKey({ piece, who = '', model, ratio = '', words,
  uploads = [] }) {
  if (!piece || !model) {
    throw new Error(`a picture's key names its ${piece ? 'model' : 'piece'}`);
  }
  return print(JSON.stringify([piece, who, model, ratio, words,
    uploads.map((u) => print(u.bytes))]));
}

/** The piece of a cast member: the person is the whole order's. */
export const ORDER_CAST = 'the cast of the order';

const at = (dir, name) => path.join(dir, 'people', name);
// what a talk was released for and has used: never read as "nothing yet"
const read = (file, empty) => keptJson(file, 'kept release record',
  { dir: path.dirname(path.dirname(file)) }) ?? empty;
const keep = (file, data) => {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  writeAtomic(file, data);
};

/** The releases a person wrote for one talk: rows { talk, by, on, take? },
 * `take` being 'change' (the default), 'fresh' or 'faceless'. */
export const releasesOf = (dir, talk) => read(at(dir, 'releases.json'), [])
  .filter((r) => (r.talk === talk || r.talk?.startsWith(`${talk}#`))
    && r.by?.trim() && r.on?.trim());

const slots = (dir) => at(dir, 'spent.json');
const lastOf = (rows, talk, slot) => rows.findLast((s) => s.talk === talk
  && s.slot === slot);

/** The release's own id: part of the request a released make sends, so a
 * new release is a new request and the same one is never sent twice. */
const idAt = (rows, talk, row) => `${talk}#${rows.filter((s) =>
  s.talk === talk).indexOf(row)}`;

/** Claims one of the talk's releases for the make named `slot`: the one
 * place a release is used. The same slot claimed again is the same make,
 * taken up after a death: the provider's own record then says whether it
 * is still to be sent or only to be collected. Gives the release's id,
 * or false: never past the rows. */
export function claimRelease(dir, talk, slot) {
  return withFile(slots(dir), () => claimReleaseHeld(dir, talk, slot));
}

function claimReleaseHeld(dir, talk, slot) {
  const rows = read(slots(dir), []);
  const last = lastOf(rows, talk, slot);
  if (last && !last.lost) return idAt(rows, talk, last);
  if (rows.filter((s) => s.talk === talk).length
    >= releasesOf(dir, talk).length) return false;
  const row = { talk, slot };
  keep(slots(dir), JSON.stringify([...rows, row]));
  return idAt([...rows, row], talk, row);
}

/** The id of the release `slot` holds while its take has not arrived. */
export const claimed = (dir, talk, slot) => {
  const rows = read(slots(dir), []);
  const last = lastOf(rows, talk, slot);
  return last && !last.lost ? idAt(rows, talk, last) : false;
};

/** The make was sent and nothing came back: that release is used. True
 * where the slot held one. */
export function loseRelease(dir, talk, slot) {
  return withFile(slots(dir), () => loseReleaseHeld(dir, talk, slot));
}

function loseReleaseHeld(dir, talk, slot) {
  const rows = read(slots(dir), []);
  const last = lastOf(rows, talk, slot);
  if (!last || last.lost) return false;
  last.lost = true;
  keep(slots(dir), JSON.stringify(rows));
  return true;
}

/** True while the talk's last release was tried and nothing came back. */
export const gaveNothing = (dir, talk) => Boolean(read(slots(dir), [])
  .findLast((s) => s.talk === talk)?.lost);

/** What the provider layer says of a submit nothing came back from. */
export const NO_ANSWER = /got no answer|no answer came/;

const refusedAt = (dir, talk, ext) => at(dir,
  `refused-${print(talk)}.${ext}`);

/** The take last refused on this talk, with its own verdict beside it. One
 * that may show someone under age is never kept. */
export function keepRefused(dir, talk, { bytes, prompt = '', why, taste,
  underage }) {
  if (underage) fs.rmSync(refusedAt(dir, talk, 'png'), { force: true });
  else keep(refusedAt(dir, talk, 'png'), bytes);
  keep(refusedAt(dir, talk, 'json'), JSON.stringify({ print: print(bytes),
    prompt, why, taste: taste === true && !underage }));
}

/** { bytes, print, prompt, why, taste } of the take last refused; nothing
 * where the picture and its record do not agree. */
export function refusedTake(dir, talk) {
  const rec = read(refusedAt(dir, talk, 'json'), undefined);
  const file = refusedAt(dir, talk, 'png');
  if (!rec || !fs.existsSync(file)) return undefined;
  const bytes = fs.readFileSync(file);
  return print(bytes) === rec.print ? { ...rec, bytes } : undefined;
}

/** A take refused for what no ruling lifts, by the print of its bytes. */
export function bar(dir, bytes) {
  const file = at(dir, 'barred.json');
  withFile(file, () => {
    const rows = read(file, []);
    if (!rows.includes(print(bytes))) {
      keep(file, JSON.stringify([...rows, print(bytes)]));
    }
  });
}

export const barred = (dir, bytes) => read(at(dir, 'barred.json'), [])
  .includes(print(bytes));
