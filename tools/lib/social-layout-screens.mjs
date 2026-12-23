// The screens of a design document, set right before it is drawn: each
// crop ends on whole cards, and its box takes the crop's own shape, so
// nothing is sliced at an edge. The designer chooses what is shown and
// about where; code settles the exact edges.
import { isColumn, wholeBand } from './screen-bands.mjs';
import { oneCard, sizeOf, wholeCrop } from './whole-crop.mjs';

const ID = /^screen:(.+)$/;
// under this share of its box, a screen is no longer the slide's subject
const SMALL = 0.38;
// past this a screen reads soft (packages/social-templates doc/audit.ts
// measures the drawn slide against 1.3)
const SHARP = 1.28;
const ROUNDEST = 48; // the document's own largest corner
const share = (v) => Math.round(v * 1e4) / 1e4;

/** `box` drawn in to the shape of `px`, kept against the words: a screen
 * under them holds its top edge, one above them its foot. */
function shaped(box, px, words) {
  const k = Math.min(box.w / px.width, box.h / px.height, SHARP);
  const [w, h] = [Math.round(px.width * k), Math.round(px.height * k)];
  const under = !words || box.y >= words.y;
  return { x: box.x, y: under ? box.y : box.y + box.h - h, w, h };
}

const EDGE = 72; // the document's margin
const AIR = 64; // between a wordmark and the words under it
const FOOT = 172; // the example label stands under a screen
const LEAST = 200; // a screen lower than this is not a subject

/** The words' box, moved down where it would crowd a wordmark above,
 * and drawn in so that it stays on the canvas. */
function clear(box, mark, height) {
  const top = mark?.corner?.startsWith('top') ? EDGE + mark.size + AIR : 0;
  return box.y < top ? { ...box, y: top,
    h: Math.min(box.h, height - EDGE - top) } : box;
}

/** Whole cards about `box`: a phone screen is cut between its cards and
 * rows and fills `room` from side to side, a wide one at empty lines. */
async function whole(file, box, room, [W, H]) {
  if (!isColumn(W, H)) return wholeCrop(file, box);
  return wholeBand(file, box, room.h / room.w);
}

/** The frames of a set that show a screen, laid on one grid: the words
 * where the first of them has them, the screen from one height, edge to
 * edge with the words. What a designer sets by eye
 * drifts from frame to frame. A set led by a screen above its words is
 * left as it is. */
function onGrid(frames, height) {
  const shows = (f) => ID.test(f.picture?.source ?? '')
    && f.picture.box && f.text?.box;
  const lead = frames.find(shows);
  if (frames.length < 2 || !lead
    || lead.picture.box.y < lead.text.box.y) return frames;
  const { valign, align } = lead.text;
  const box = clear(lead.text.box, lead.mark, height);
  const y = Math.max(lead.picture.box.y, box.y + box.h + 24);
  const h = height - FOOT - y;
  const picture = (f) => (h < LEAST ? f.picture : { ...f.picture,
    box: { x: box.x, y, w: box.w, h } });
  return frames.map((f) => (shows(f) ? { ...f,
    text: { ...f.text, box, valign, align }, picture: picture(f) }
    : f.text?.box ? { ...f,
      text: { ...f.text, box: clear(f.text.box, f.mark, height) } } : f));
}

/** The writer's brief with what each filed screen shows. */
const listed = (rows) => rows.map((s) => `${s.id}: ${s.shows}`);
export const withScreens = (brief, brand) => ({ ...brief,
  ...(brand?.screens?.length
    ? { productScreens: listed(brand.screens) } : {}),
  // desktop captures, for a monitor photographed in a scene
  ...(brand?.desktop?.length
    ? { monitorScreens: listed(brand.desktop) } : {}) });
export const withoutScreens = ({ productScreens: _, monitorScreens: _m,
  ...brief }) => brief;

/** A frame of words alone among frames that show the product reads as
 * unfinished: it is sent back. */
function bare(frames) {
  const shows = (f) => ID.test(f.picture?.source ?? '');
  const shown = frames.filter(shows);
  if (shown.length < 2) return [];
  return frames.flatMap((f, i) => (!i || shows(f)
    || f.picture ? [] : [`frames[${i}] is without a picture beside frames `
    + 'that show the product: give it its own photograph, or the screen '
    + 'nearest to its words']));
}

/** Frame `f`'s picture with its crop whole on the screen as `lang` shows
 * it and its box in that crop's shape, or why it cannot be. */
async function settle(f, screen, lang) {
  const id = screen.id;
  // the renderer mirrors the crop over an Arabic screen: it is measured
  // where it will be seen, and kept as the document writes it
  const mirrored = lang === 'ar' && Boolean(screen.fileAr);
  const file = mirrored ? screen.fileAr : screen.file;
  const { width: W, height: H } = await sizeOf(file);
  const [x, y, w, h] = f.picture.crop ?? [0, 0, 1, 1];
  const left = Math.round((mirrored ? 1 - x - w : x) * W);
  const top = Math.round(y * H);
  const px0 = await whole(file, { left, top,
    width: Math.min(Math.round(w * W), W - left),
    height: Math.min(Math.round(h * H), H - top) },
  f.picture.box, [W, H]);
  if (!px0) return { fault: `the crop of ${id} cuts through its content `
    + 'and no whole part lies near: choose a crop around whole cards' };
  const card = await oneCard(file, px0);
  const px = card ?? px0;
  const box = shaped(f.picture.box, px, f.text?.box);
  const asked = f.picture.box;
  const fault = box.w * box.h < asked.w * asked.h * SMALL ? `whole, the `
    + `cards at this crop of ${id} are ${px.width} wide by ${px.height} `
    + `high, so your box ${asked.w} x ${asked.h} leaves them only ${box.w} `
    + `x ${box.h}: give a box of that shape, about ${asked.w} x ${
      Math.round(asked.w * px.height / px.width)}, or crop other whole `
    + 'cards' : '';
  const from = mirrored ? W - px.left - px.width : px.left;
  return { fault, picture: { crop: [from / W, px.top / H, px.width / W,
    px.height / H].map(share), box, ...(card ? { radius: Math.min(ROUNDEST,
    Math.max(f.picture.radius ?? 0, Math.ceil(card.radius * box.w
      / px.width) + 1)) } : {}) } };
}

/** `doc` with its screens whole, and what could not be: a fault says
 * which frame, in the designer's terms. `lang` is the main language; a
 * set drawn in Arabic too gets the Arabic screen's own crop and box. */
export async function wholeScreens(doc, screens, lang, height = 1350,
  languages = [lang]) {
  const faults = bare(doc.frames ?? []);
  const set = onGrid(doc.frames ?? [], height);
  const also = lang !== 'ar' && languages.includes('ar');
  const frames = await Promise.all(set.map(async (f, i) => {
    const id = ID.exec(f.picture?.source ?? '')?.[1];
    const screen = screens.find((s) => s.id === id);
    if (!screen || !f.picture.box) return f;
    const main = await settle(f, screen, lang);
    const ar = also && screen.fileAr ? await settle(f, screen, 'ar') : null;
    for (const why of [main.fault, ar?.fault && `in Arabic, ${ar.fault}`]) {
      if (why) faults.push(`frames[${i}]: ${why}`);
    }
    if (!main.picture) return f;
    // `ar` is set here alone: one the designer wrote is never drawn
    const { ar: _, ...picture } = f.picture;
    return { ...f, picture: { ...picture, ...main.picture,
      ...(ar?.picture ? { ar: ar.picture } : {}) } };
  }));
  return { doc: { ...doc, frames }, faults };
}
