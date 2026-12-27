// The picture and layout of one piece of a social order, with its two
// refusals: a carousel is not pictured without its slides, and a
// stand-in is not a piece; a picture already paid for is used
// again when the same prompt is asked, so a retry does not pay twice.
import { keeping } from './paid-piece.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { crc32 } from 'node:zlib';
import { boughtBytes, keepBought } from './needed-file.mjs';
import { monitored } from './social-monitors.mjs';

const BARE = 'the carousel was not made as slides';

/** Why `w`, as written, can never be the carousel it names, or ''. */
export const bareCarousel = (w) => w.kind !== 'carousel'
  || w.design?.slides ? '' : `${BARE}: ${
  w.designSkipped?.join('; ') ?? 'no design.slides'}`;

/** A change may not take the slides from a carousel that had them. */
export const dropsSlides = (old, w) => bareCarousel(old) === ''
  && bareCarousel(w) !== '';

const PNG = '89504e47';

/** Each chunk up to IEND is there with its own check sum; what a maker
 * puts after IEND is no part of the picture. */
function wholePng(b) {
  for (let at = 8; at + 12 <= b.length;) {
    const end = at + 8 + b.readUInt32BE(at);
    if (end + 4 > b.length
      || crc32(b.subarray(at + 4, end)) !== b.readUInt32BE(end)) return false;
    if (b.toString('latin1', at + 4, at + 8) === 'IEND') return true;
    at = end + 4;
  }
  return false;
}

/** A PNG or a JPEG that was cut lacks its closing mark: a run killed
 * before writes were whole may have left one. */
const whole = (b) => (b.subarray(0, 4).toString('hex') === PNG
  ? wholePng(b)
  : b.subarray(0, 2).toString('hex') !== 'ffd8'
    || b.subarray(-2).toString('hex') === 'ffd9');

/** `paidFor(file, make)`: the real picture kept at `file`, else made and
 * kept; a stand-in is never kept. */
async function paidFor(file, make) {
  const had = boughtBytes(file, 'kept picture', null, whole);
  if (had) return { bytes: had, standIn: false };
  const r = await keeping(file, make);
  if (!r.standIn) {
    keepBought(file, r.bytes);
    // its own file is on disk: the paid piece is filed (paid-piece.mjs)
    r.stored?.();
  }
  return r;
}

const sha = (x) => createHash('sha256').update(x).digest('hex')
  .slice(0, 12);

/** The screens seen in a take are kept beside it: a redraw asks nobody. */
function keptSeer(see, fileOf) {
  return see && (async (bytes, n, phone) => {
    const file = fileOf('screens', `${n} ${sha(bytes)}`)
      .replace(/png$/, 'json');
    const had = boughtBytes(file, 'kept screens record', null);
    if (had) return JSON.parse(had);
    const found = await see(bytes, n, phone);
    keepBought(file, JSON.stringify(found));
    return found;
  });
}

/** `make(c, o, w, words, id, take)` pays the picture maker;
 * `finish(c, o, id, w, r)` lays the picture out. `cover(c, o, w)`: a picture drawn from the client's
 * own screens, or nothing. `scenes(c, o, w, cover, keep, pin)`: the
 * pictures of the slides that carry their own. `monitors(c, o)`: { desktop,
 * see } of the screens laid on photographed monitors. `chosen(c, o, w)`:
 * the take locked as the cover, or null. `standIns`: may a
 * labelled stand-in pass as a piece? */
export function pictureSteps({ make, finish, dir, standIns, cover,
  scenes, monitors, chosen, own }) {
  const picture = async (c, o, id, w, pre) => {
    const fileOf = (name, what) => path.join(dir(c, o),
      `${id}-${name}-${sha(what)}.png`);
    const m = await monitors?.(c, o);
    const pin = (list, take) => monitored({ monitors: list, make: take,
      desktop: m?.desktop, see: keptSeer(m?.see, fileOf) });
    // the cover's take; a retake for its monitors is kept beside it
    const locked = await chosen?.(c, o, w);
    const shot = () => pin(w.design?.monitors, async (words, n) => {
      // a take chosen by eye is the cover as it is, never bought again
      if (locked) return locked;
      const r = await paidFor(fileOf('shot', `${w.kind} ${w.picture}${
        w.design?.base ? ` mend ${w.design.base}` : ''}${
        words && ' monitors'}${n ? ` take ${n}` : ''}`),
      () => make(c, o, w, words, id, n));
      return { ...r, blank: r.bytes };
    });
    // a cover of the client's own screens is drawn free, never bought
    const r = pre ?? await cover?.(c, o, w) ?? await shot();
    // no cover, no piece: nothing more is made or laid out on a stand-in
    if (!pre && r.standIn && !standIns) return r;
    // a slide's scene is made from the real cover as it was shot, its
    // screens still blank, never from a stand-in
    const keep = (name, what, mk) => paidFor(fileOf(name, what), mk);
    const more = r.standIn ? {} : { ...await scenes?.(c, o, w,
      r.blank ?? r.bytes, keep, pin, id),
    ...await own?.(c, o, w, keep, pin, keptSeer(m?.see, fileOf), id) };
    const f = await finish(c, o, id, w, { ...r, scenes: more });
    return { ...r, ...f, bytes: r.bytes, scenes: more };
  };
  // one at a time: a carousel is refused before its picture is paid for,
  // and a grey stand-in is not a piece: the piece waits and says why
  const pictured = async (...a) => {
    const bare = bareCarousel(a[3]);
    if (bare) throw new Error(bare);
    const r = await picture(...a);
    const stood = [r, ...Object.values(r.scenes ?? {})]
      .find((x) => x.standIn);
    if (stood && !standIns) throw new Error(
      `no real picture was made: ${stood.why ?? 'no reason given'}`);
    return r;
  };
  return { picture, pictured };
}
