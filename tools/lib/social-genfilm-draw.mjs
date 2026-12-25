// The pictures of a film's parts: cast sheets, places and props, each
// judged before it is on file and made again at most twice with the fault
// named. A lead is chosen by the judge from three. The client's own
// product and any real person come from their photograph only.
import { shapeOfFilm } from './social-genfilm-shape.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { ffmpeg } from './social-genfilm-ffmpeg.mjs';
import { sizeOf } from './social-genfilm-rules.mjs';
import { takeFiles, turnTake } from './people-shoot.mjs';
import { TAKES } from './people-takes.mjs';

/** A part that cannot be made: the film waits and says why. */
export class Held extends Error {}

const PLAIN = 'Photographed, not drawn. No text, no logos, no national '
  + 'dress and no flag.';
const PERSON = 'One invented adult, alone, on plain grey in even light: ';
/** A person is separate pictures, never one crowded sheet. */
export const FACE = 'a large front view of the face';
export const VIEWS = { threeQuarter: 'the face and shoulders at three '
  + 'quarters', profile: 'the face and shoulders in profile',
full: 'the whole body, head to shoes, standing', hands: 'both hands, '
  + 'close, at work' };
const PLACE = 'This place empty, nobody in it, seen at a three-quarter '
  + 'angle in real light:';
const ANGLES = ['three-quarter front', 'side', 'in use'];

const onFile = (dir, f) => typeof f === 'string'
  && fs.existsSync(path.join(dir, f));

/** One take of a picture, on file before and after it is paid for. */
const takeAt = (k, a, files, turn, ask, carried) => turnTake({ turn, files,
  carried, judge: (bytes) => k.d.parts.judge({ kind: a.kind, bytes,
    entry: a.entry }),
  make: () => {
    k.pay(k.d.parts.price, `${a.kind} picture`);
    return k.d.parts.picture({ kind: a.kind, prompt: ask, entry: a.entry,
      refs: a.refs ?? [], shape: shapeOfFilm(k.film) });
  } });

/** The believed takes of one picture and why the last was refused. Two
 * takes over all runs (4k) and one more a release; `both` takes the
 * second even where the first is believed, for a lead's choice. */
async function judgedPicture(k, a, both = false) {
  const talk = k.d.parts.talk;
  const key = `picture ${a.name}`;
  const files = takeFiles(k.dir, key);
  const gate = () => talk?.gate(key) ?? { releases: 0 };
  const good = [];
  let why = '';
  let had = gate().order;
  for (let n = 1; n <= TAKES + gate().releases; n += 1) {
    const carried = files.filed(`take-${n}`) ? undefined : had;
    const ask = why ? `${a.prompt} The last picture was refused: ${why}. `
      + 'Mend that.' : carried ? `${a.prompt} ${carried}` : a.prompt;
    const t = await takeAt(k, a, files, `take-${n}`, ask, carried);
    if (t.lost) continue;
    had = await talk?.heard({ key, verdict: t.verdict, bytes: t.bytes,
      carried: t.carried ?? null }) ?? undefined;
    if (t.verdict.believed) good.push({ bytes: t.bytes });
    why = t.verdict.believed ? '' : had ?? t.verdict.change;
    if (good.length && !both) break;
  }
  if (!good.length) {
    why = await talk?.spent({ key }) ?? why;
    talk?.told({ key, why: `${a.name} was refused: ${why}` });
  }
  return { good, why };
}

const put = (k, name, bytes) => {
  fs.writeFileSync(path.join(k.dir, name), bytes);
  return name;
};

/** A picture already on file is kept; else it is made, judged and filed,
 * or the film is held naming what was refused. */
async function filed(k, name, what, ask) {
  if (onFile(k.dir, name)) return name;
  const got = await judgedPicture(k, { ...ask, name });
  if (!got.good.length) throw new Held(`${what} was refused: ${got.why}`);
  return put(k, name, got.good[0].bytes);
}

/** The client's photograph that answers this part, set in the film's
 * shape on grey (nothing cut off), or the words to ask for it with. */
function photograph(k, entry, of, what) {
  const mine = Object.values(k.files ?? {}).filter((f) => f.kind === 'photo'
    && (!f.of || f.of === of));
  const f = mine.find((x) => x.id === entry.photo)
    ?? (mine.length === 1 ? mine[0] : undefined);
  const consent = of === 'person' ? ' and their written consent' : '';
  if (!f || (of === 'person' && !f.consent)) throw new Held('ask the client '
    + `for a photograph of ${what}${consent}: it is never generated`);
  // one already in the film's shape goes as it is; any other is extended
  const size = sizeOf(fs.readFileSync(f.path));
  const { width: w, height: h } = shapeOfFilm(k.film);
  if (size && size.w * h === size.h * w) return fs.readFileSync(f.path);
  const out = path.join(k.dir, `${k.id}-photo-${f.id ?? of}.png`);
  // a room is cropped to fill the frame; a person or product is extended,
  // so that nothing of them is cut off
  const fit = of === 'place' ? `increase,crop=${w}:${h}`
    : `decrease,pad=${w}:${h}:(ow-iw)/2:(oh-ih)/2:color=0x808080`;
  ffmpeg(['-i', f.path, '-vf', `scale=${w}:${h}:force_original_aspect_ratio=`
    + fit, '-frames:v', '1', out]);
  return fs.readFileSync(out);
}

const personWords = (k, c) => {
  const wear = (Array.isArray(k.made.clothes) ? k.made.clothes : [])
    .filter((x) => x.who === c.role).map((x) => x.wear).join(', ');
  return `The person: ${c.role}. ${c.look ?? k.film.speaker?.look ?? ''} `
    + `Wearing: ${wear || 'plain work clothes'}. ${PLAIN}`;
};

/** The face: a lead's two takes are its candidates, the judge choosing. */
async function faceFor(k, c, i, lead) {
  const prompt = `${PERSON}${FACE}. Expressions the part needs: ${c
    .expressions ?? 'neutral'}. ${personWords(k, c)}`;
  const { good, why } = await judgedPicture(k, { kind: 'cast', prompt,
    entry: c, name: `${k.id}-cast-${i + 1}.png` }, lead);
  if (!good.length) throw new Held(`cast "${c.role}" was refused: ${why}`);
  const pick = good.length > 1 ? await k.d.parts.choose({ entry: c,
    look: k.made.look, pictures: good.map((t) => t.bytes) }) : 0;
  return (good[pick] ?? good[0]).bytes;
}

export async function drawCast(k) {
  const cast = Array.isArray(k.made.cast) ? k.made.cast : [];
  const lead = Math.max(cast.findIndex((c) => c.lead === true), 0);
  for (const [i, c] of cast.entries()) {
    if (!onFile(k.dir, c.sheet)) {
      const bytes = c.real ? photograph(k, c, 'person', c.role)
        : await faceFor(k, c, i, i === lead);
      c.sheet = put(k, `${k.id}-cast-${i + 1}.png`, bytes);
      k.keep();
    }
    // a real person is their photograph alone: no view of them is made
    if (c.real) continue;
    const face = fs.readFileSync(path.join(k.dir, c.sheet));
    for (const [view, words] of Object.entries(VIEWS)) {
      const name = await filed(k, `${k.id}-cast-${i + 1}-${view}.png`,
        `cast "${c.role}" ${view}`, { kind: 'cast', entry: c, refs: [face],
          prompt: `The same person as the reference picture, ${words}. ${
            PERSON}${personWords(k, c)}` });
      c.views = { ...c.views, [view]: name };
      k.keep();
    }
  }
}

/** The sides of a place that the shots look at, first seen first. */
function sidesOf(k, p) {
  const only = k.made.places.length === 1;
  return [...new Set((k.made.shotList ?? []).filter((s) => s.side
    && (only || s.place === p.name)).map((s) => s.side))];
}

export async function drawPlaces(k) {
  const look = k.made.look ?? {};
  for (const [i, p] of (k.made.places ?? []).entries()) {
    const name = `${k.id}-place-${i + 1}.png`;
    const [first, ...others] = sidesOf(k, p);
    const words = (side) => `${PLACE} ${p.name}. ${p.look ?? ''} ${side
      ? `The side looked at: ${side}. ` : ''}Light: ${look.light}. Colour: ${
      look.colour}. ${PLAIN}`;
    if (!onFile(k.dir, p.picture)) {
      p.picture = p.client ? put(k, name, photograph(k, p, 'place', p.name))
        : await filed(k, name, `place "${p.name}"`, { kind: 'place',
          entry: p, prompt: words(first) });
      k.keep();
    }
    const room = fs.readFileSync(path.join(k.dir, p.picture));
    const sides = first ? [{ side: first, picture: p.picture }] : [];
    for (const [n, side] of others.entries()) {
      sides.push({ side, picture: await filed(k,
        `${k.id}-place-${i + 1}-${n + 2}.png`, `place "${p.name}" ${side}`,
        { kind: 'place', entry: p, refs: [room], prompt: `The same room as `
          + `the reference picture, seen another way. ${words(side)}` }) });
    }
    if (sides.length) p.sides = sides;
    k.keep();
  }
}

export async function drawProps(k) {
  const props = Array.isArray(k.made.props) ? k.made.props : [];
  for (const [i, p] of props.entries()) {
    // what belongs to the room is taken from the room's picture
    if (p.room && !p.client) {
      p.pictures = [k.made.places?.[0]?.picture].filter(Boolean);
      k.keep();
      continue;
    }
    if (p.pictures?.length && p.pictures.every((f) => onFile(k.dir, f))) {
      continue;
    }
    const names = [];
    for (const [a, angle] of (p.client ? [''] : ANGLES).entries()) {
      const name = `${k.id}-prop-${i + 1}-${a + 1}.png`;
      names.push(p.client
        ? put(k, name, photograph(k, p, 'product', p.name))
        : await filed(k, name, `prop "${p.name}"`, { kind: 'prop', entry: p,
          prompt: `${p.name}, ${angle}: ${p.use}. ${p.look ?? ''} ${PLAIN}` }));
    }
    p.pictures = names;
    k.keep();
  }
}
