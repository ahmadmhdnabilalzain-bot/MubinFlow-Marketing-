// One system through a carousel, by code (LEDGER 4zd): what the designer
// drew is brought into line with what the piece holds. A photograph runs
// to every edge, every photographed frame is laid out alike, one ground
// and one carried line cross the set, and our made-up data says so once.
const PHOTO = (height) => ({ source: 'photo', box: { x: 0, y: 0, w: 1080,
  h: height }, crop: [0, 0, 1, 1], radius: 0, scrim: 'both' });
const KICKER = 40;

const textOf = (frames) => frames.find((f, i) => i
  && f.picture?.source === 'photo')?.text;

/** The kicker of a cover is read at a thumbnail or it is lost. */
const loud = (text) => text && { ...text, stack: text.stack.map((l) =>
  l.slot === 'kicker' && l.size < KICKER ? { ...l, size: KICKER } : l) };

// a customer's phone is closed in on, so their head fills the upper
// left: the words stand in a column beside it, over the wall
const column = (text) => text && { ...text,
  box: { x: 552, y: 72, w: 456, h: 480 }, stack: text.stack.map((l) =>
    l.slot === 'headline' ? { ...l, size: 68 }
      : l.slot === 'support' ? { ...l, size: 32 } : l) };

function framed(f, i, k, like) {
  const own = f.picture?.source === 'photo';
  if (i ? !k.scenes?.[i - 1] : !own) return f;
  const text = i ? (own ? f.text : like ?? f.text) : loud(f.text);
  return k.w.design.slides?.[i - 1]?.own ? { ...f, text: column(text),
    picture: { ...PHOTO(k.height ?? 1350), scrim: 'foot' } }
    : { ...f, picture: PHOTO(k.height ?? 1350), text };
}

/** The document with the piece's carried line, and the example label on
 * a photograph whose monitor shows our made-up data. */
export function carried(doc, k) {
  if (!Array.isArray(doc?.frames)) return doc;
  const lists = [k.w.design.monitors,
    ...(k.w.design.slides ?? []).map((s) => s.monitors)];
  const label = (list) => list?.map((m) => (k.desktop ?? [])
    .find((d) => d.id === m.screen)?.label).find(Boolean);
  const { thread: _t, ...rest } = doc;
  const thread = k.w.design.thread;
  // one system, one ground: a carried line never crosses two darks
  const ground = thread && doc.frames[0]?.ground;
  const like = textOf(doc.frames);
  return { ...rest, ...(thread ? { thread } : {}),
    frames: doc.frames.map((f0, i) => {
      const g = ground ? { ...f0, ground } : f0;
      const f = thread ? framed(g, i, k, like) : g;
      return f?.picture?.source === 'photo' && label(lists[i]) ? { ...f,
        picture: { ...f.picture, example: { en: label(lists[i]) } } } : f;
    }) };
}
