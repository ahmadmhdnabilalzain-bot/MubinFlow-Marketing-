// The picture and layout of one piece of a social order, with its two
// refusals: a carousel is not pictured without its slides, and a
// stand-in is not a piece; a picture already paid for is used
// again when the same prompt is asked, so a retry does not pay twice.
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';

const BARE = 'the carousel was not made as slides';

/** Why `w`, as written, can never be the carousel it names, or ''. */
export const bareCarousel = (w) => w.kind !== 'carousel'
  || w.design?.slides ? '' : `${BARE}: ${
  w.designSkipped?.join('; ') ?? 'no design.slides'}`;

/** A change may not take the slides from a carousel that had them. */
export const dropsSlides = (old, w) => bareCarousel(old) === ''
  && bareCarousel(w) !== '';

/** `paidFor(file, make)`: the real picture kept at `file`, else made and
 * kept; a stand-in is never kept. */
async function paidFor(file, make) {
  if (fs.existsSync(file)) {
    return { bytes: fs.readFileSync(file), standIn: false };
  }
  const r = await make();
  if (!r.standIn) {
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, r.bytes);
  }
  return r;
}

/** `make(c, o, w)` pays the picture maker; `finish(c, o, id, w, r)` lays the
 * picture out. `cover(c, o, w)`: a picture drawn from the client's own
 * screens, or nothing. `scenes(c, o, w, cover, keep)`: the pictures of
 * the slides that carry their own. `standIns`: may a labelled stand-in
 * pass as a piece? */
export function pictureSteps({ make, finish, dir, standIns, cover,
  scenes }) {
  const picture = async (c, o, id, w, pre) => {
    const fileOf = (name, what) => path.join(dir(c, o), `${id}-${name}-${
      createHash('sha256').update(what).digest('hex').slice(0, 12)}.png`);
    // a cover of the client's own screens is drawn free, never bought
    const r = pre ?? await cover?.(c, o, w)
      ?? await paidFor(fileOf('paid',
        `${w.kind} ${w.picture}`), () => make(c, o, w));
    // a slide's scene is made from a real cover, never from a stand-in
    const more = r.standIn ? {} : await scenes?.(c, o, w, r.bytes,
      (name, what, m) => paidFor(fileOf(name, what), m)) ?? {};
    const f = await finish(c, o, id, w, { ...r, scenes: more });
    return { ...r, ...f, bytes: r.bytes };
  };
  // one at a time: a carousel is refused before its picture is paid for,
  // and a grey stand-in is not a piece: the piece waits and says why
  const pictured = async (...a) => {
    const bare = bareCarousel(a[3]);
    if (bare) throw new Error(bare);
    const r = await picture(...a);
    if (r.standIn && !standIns) throw new Error(
      `no real picture was made: ${r.why ?? 'no reason given'}`);
    return r;
  };
  return { picture, pictured };
}
