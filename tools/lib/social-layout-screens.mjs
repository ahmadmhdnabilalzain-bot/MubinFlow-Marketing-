// The screens of a design document, set right before it is drawn: each
// crop ends on whole cards, and its box takes the crop's own shape, so
// nothing is sliced at an edge. The designer chooses what is shown and
// about where; code settles the exact edges.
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

const LOW = 1350 - 172; // the example label stands under a screen

/** The frames of a set that show a screen, laid on one grid: the words
 * where the first of them has them, the screen from one height, edge to
 * edge with the words. What a designer sets by eye
 * drifts from frame to frame. */
function onGrid(frames) {
  const shows = (f) => ID.test(f.picture?.source ?? '')
    && f.picture.box && f.text?.box;
  const lead = frames.find(shows);
  if (frames.length < 2 || !lead) return frames;
  const { box, valign, align } = lead.text;
  const y = Math.max(lead.picture.box.y, box.y + box.h + 24);
  return frames.map((f) => (shows(f) ? { ...f,
    text: { ...f.text, box, valign, align },
    picture: { ...f.picture, box: { x: box.x, y, w: box.w,
      h: LOW - y } } } : f));
}

/** `doc` with its screens whole, and what could not be: a fault says
 * which frame, in the designer's terms. */
export async function wholeScreens(doc, screens, lang) {
  const faults = [];
  const frames = await Promise.all(onGrid(doc.frames ?? []).map(async (f, i) => {
    const id = ID.exec(f.picture?.source ?? '')?.[1];
    const screen = screens.find((s) => s.id === id);
    if (!screen || !f.picture.box) return f;
    const file = lang === 'ar' && screen.fileAr ? screen.fileAr
      : screen.file;
    const { width: W, height: H } = await sizeOf(file);
    const [x, y, w, h] = f.picture.crop ?? [0, 0, 1, 1];
    const left = Math.round(x * W), top = Math.round(y * H);
    const whole = await wholeCrop(file, { left, top,
      width: Math.min(Math.round(w * W), W - left),
      height: Math.min(Math.round(h * H), H - top) });
    if (!whole) {
      faults.push(`frames[${i}]: the crop of ${id} cuts through its `
        + 'content and no whole part lies near: choose a crop around '
        + 'whole cards');
      return f;
    }
    const card = await oneCard(file, whole);
    const px = card ?? whole;
    const box = shaped(f.picture.box, px, f.text?.box);
    const asked = f.picture.box;
    if (box.w * box.h < asked.w * asked.h * SMALL) faults.push(`frames[${
      i}]: whole, the cards at this crop of ${id} are ${px.width} wide by ${
      px.height} high, so your box ${asked.w} x ${asked.h} leaves them `
      + `only ${box.w} x ${box.h}: give a box of that shape, about ${
        asked.w} x ${Math.round(asked.w * px.height / px.width)}, or crop `
      + 'other whole cards');
    return { ...f, picture: { ...f.picture, crop: [px.left / W, px.top / H,
      px.width / W, px.height / H].map(share),
    box, ...(card ? { radius: Math.min(ROUNDEST, Math.ceil(card.radius
      * box.w / px.width) + 1) } : {}) } };
  }));
  return { doc: { ...doc, frames }, faults };
}
