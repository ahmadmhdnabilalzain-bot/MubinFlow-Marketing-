// Which piece a media review's talk is on, and where those talks are kept.
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { withFile } from './file-lock.mjs';
import { ruledStop, talksAt } from './judge-talk.mjs';
import { keepJson, readKept } from './talks.mjs';

/** A media file's bytes: only one that is not there counts as none. */
function mediaBytes(file) {
  try {
    return fs.readFileSync(file);
  } catch (e) {
    if (e.code === 'ENOENT') return '';
    throw Object.assign(new Error(`unreadable: the media file ${file} cannot `
      + `be read (${e.message})`), { unreadable: true, unprepared: true });
  }
}

export const takeOf = (media) => media.reduce((h, f) => h.update(
  mediaBytes(f)), createHash('sha256')).digest('hex');

/** The piece judged is what the order asked for, the step and the item's
 * id, never its files: a new take under a new name is the same piece. */
export function pieceOf(a) {
  if (!String(a.piece ?? '').trim()) {
    throw new Error('media-review: name the piece (--piece <the item\'s id '
      + 'in the order>)');
  }
  const name = String(a.piece).trim();
  const safe = name.replace(/[\s:#@]+/g, '_');
  // two names are two pieces: a changed name carries its own print
  return safe === name ? safe : `${safe}~${createHash('sha256').update(name)
    .digest('hex').slice(0, 8)}`;
}

export const stemOf = (a) => `${a.job}/${a.step}/media-review`;

/** What every talk id of this piece begins with. */
export const ownOf = (a) => `${stemOf(a)}:${pieceOf(a)}@`;

/** A talk that still holds something. */
export const holding = (t) => t.state !== 'confirmed'
  || (ruledStop(t) && !t.acted);

/** The talk base of this judgement: the piece's open or ruled talk, else
 * one named after the piece and the print of the version judged. Another
 * piece's talk is never taken up. */
export function baseOf(talks, a) {
  const own = ownOf(a);
  // a take held unlifted: its talk is taken up for those bytes alone
  const print = `${own}${takeOf(a.media).slice(0, 12)}`;
  const had = talks.findLast((t) => t.id.startsWith(own)
    && (holding(t) || (t.lifted === false && t.id.startsWith(print))));
  return had ? had.id.split('#')[0] : print;
}

/** The talk on file from before talks named their piece that still holds
 * something: this piece's where it was handed the same files. */
export function nameless(talks, a) {
  const old = talks.findLast((t) => t.id.split('#')[0] === stemOf(a)
    && holding(t));
  if (!old) return {};
  const names = a.media.map((f) => path.basename(f)).join(', ');
  return old.question.endsWith(`: ${names}.`) ? { mine: old }
    : { other: old };
}

export const talksFile = (a) => path.join(path.dirname(path.resolve(a.out)),
  `${a.job}-${a.step}.talks.json`);

/** The talk file, read and merged by talk id under its one lock, so two
 * pieces judged at once keep both talks. */
export function pieceStore(file, base) {
  const { talks } = talksAt(file);
  const own = (t) => t.id.split('#')[0] === base();
  return { talks, save: () => withFile(file, () => {
    const filed = readKept(file, []);
    const ids = new Set(talks.filter(own).map((t) => t.id));
    keepJson(file, [...filed.filter((t) => !ids.has(t.id)),
      ...talks.filter(own)]);
  }) };
}
