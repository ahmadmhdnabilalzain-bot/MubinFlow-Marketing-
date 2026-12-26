// The pictures of a film's parts: cast sheets, places and props, each
// judged before it is on file, two takes of one in all runs, the second with
// the fault named. A lead is chosen by the judge from three. The client's own
// product and any real person come from their photograph only.
import { shapeOfFilm } from './social-genfilm-shape.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { ffmpeg } from './social-genfilm-ffmpeg.mjs';
import { sizeOf } from './social-genfilm-rules.mjs';
import { heldError } from './held-row.mjs';
import { ruledTake } from './people-brief.mjs';
import { pictureKey } from './people-takes.mjs';

/** A part that cannot be made: the film waits and says why. */
export class Held extends Error {}

export const PICTURE_TAKES = 2;
export const LEAD_TAKES = 3;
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

/** Whether one more take of a picture may be bought: two in all runs
 * (4k), and one for each release a person wrote for its talk. */
function mayTake(k, row) {
  const gate = k.d.parts.talk?.gate(row.talk);
  if (gate?.spent) return false;
  const rows = () => Object.values(k.made.takes)
    .filter((r) => r.talk === row.talk);
  // ruled that it does not stand: each make is one a person released,
  // whichever picture of the talk takes it
  if (gate?.order) {
    return rows().reduce((n, r) => n + (r.released ?? 0), 0) < gate.releases;
  }
  if (row.n < PICTURE_TAKES) return true;
  const over = rows()
    .reduce((sum, r) => sum + Math.max(0, r.n - PICTURE_TAKES), 0);
  return over < (gate?.releases ?? 0);
}

/** No take is left: the manager rules on the talk. A picture ruled to
 * stand is given back; else why the film is held, the talk on file as the
 * one record. */
async function spentOn(k, what, row) {
  const talk = k.d.parts.talk;
  await talk?.spent({ key: row.talk });
  // only a no of taste is lifted, as for a place picture
  if (row.taste && talk?.ruledOn(row.talk)?.stands) {
    return talk.gate(row.talk).refused.bytes;
  }
  const gate = k.d.parts.talk?.gate(row.talk);
  const ruled = gate?.order && gate.order !== row.why
    ? `; the manager ruled: ${gate.order}` : '';
  const why = `${what} was refused: ${row.why ?? 'no take came back'}${ruled}`;
  const held = k.d.parts.talk?.told({ key: row.talk, why });
  if (held) throw heldError(held, gate.how);
  throw new Held(gate?.how ? `${why}; ${gate.how}` : why);
}

/** The next make's words and references: under a ruling, the manager's
 * words with the refused picture and its prompt. */
function nextAsk(k, row, prompt, refs, ruled) {
  if (ruled) {
    const { task, uploads, files, lines } = ruledTake(prompt,
      refs.map((bytes) => ({ bytes })), ruled,
      k.d.parts.talk.gate(row.talk).refused);
    return { prompt: task, refs: uploads.map((u) => u.bytes), files, lines };
  }
  return { refs, prompt: row.why
    ? `${prompt} The last picture was refused: ${row.why}. Mend that.`
    : prompt };
}

/** One judged picture, else the film is held. Each take is counted in the
 * film's own record before it is paid: no crash or rerun gives it back. */
async function judgedPicture(k, what, name, { kind, prompt, entry,
  refs = [] }) {
  k.made.takes ??= {};
  const { width, height } = shapeOfFilm(k.film);
  const talk = pictureKey({ ratio: `${width}x${height}`,
    words: `${kind} ${prompt}`, uploads: refs.map((bytes) => ({ bytes })) });
  const row = k.made.takes[name] ??= { talk, n: 0 };
  // other inputs are another talk; what this picture was paid stays counted
  if (row.talk !== talk) {
    Object.assign(row, { talk, why: undefined, taste: undefined,
      released: 0 });
  }
  let had = k.d.parts.talk?.gate(row.talk).order ?? null;
  while (mayTake(k, row)) {
    const ask = nextAsk(k, row, prompt, refs, had);
    row.n += 1;
    if (had) row.released = (row.released ?? 0) + 1;
    k.keep();
    k.pay(k.d.parts.price, `${kind} picture`);
    const got = await k.d.parts.picture({ kind, entry, ...ask,
      same: refs.length > 0, shape: shapeOfFilm(k.film) });
    const v = await k.d.parts.judge({ kind, bytes: got.bytes, entry });
    had = await k.d.parts.talk?.heard({ key: row.talk, verdict: v,
      bytes: got.bytes, carried: had,
      prompt: got.prompt ?? ask.prompt }) ?? null;
    if (v.believed) return got.bytes;
    row.why = had ?? v.change;
    row.taste = v.taste === true;
    k.keep();
  }
  return spentOn(k, what, row);
}

const put = (k, name, bytes) => {
  fs.writeFileSync(path.join(k.dir, name), bytes);
  return name;
};

/** A picture already on file is kept; else it is made, judged and filed,
 * or the film is held naming what was refused. */
async function filed(k, name, what, ask) {
  if (onFile(k.dir, name)) return name;
  return put(k, name, await judgedPicture(k, what, name, ask));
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

/** The face: a lead has three candidates and the judge chooses. */
async function faceFor(k, c, i, lead) {
  const prompt = `${PERSON}${FACE}. Expressions the part needs: ${c
    .expressions ?? 'neutral'}. ${personWords(k, c)}`;
  const good = [];
  let last;
  for (let n = 0; n < (lead ? LEAD_TAKES : 1); n += 1) {
    // a candidate that passed is filed, so a hold does not buy it again
    const name = `${k.id}-cast-${i + 1}-try-${n + 1}.png`;
    if (onFile(k.dir, name)) {
      good.push(fs.readFileSync(path.join(k.dir, name)));
      continue;
    }
    try {
      const bytes = await judgedPicture(k, `cast "${c.role}"`, name,
        { kind: 'cast', prompt, entry: c });
      put(k, name, bytes);
      good.push(bytes);
    } catch (e) {
      if (!(e instanceof Held) && !e.held) throw e;
      last = e;
    }
  }
  if (!good.length) throw last;
  const pick = good.length > 1 ? await k.d.parts.choose({ entry: c,
    look: k.made.look, pictures: good }) : 0;
  return good[pick] ?? good[0];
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
