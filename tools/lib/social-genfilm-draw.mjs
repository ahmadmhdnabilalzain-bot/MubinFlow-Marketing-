// The pictures of a film's parts: cast sheets, places and props, each
// judged before it is on file, two takes of one in all runs, the second with
// the fault named. A lead is chosen by the judge from three. The client's own
// product and any real person come from their photograph only.
import { writeAtomic } from './atomic-write.mjs';
import { keptOrWait } from './needed-file.mjs';
import { shapeOfFilm } from './social-genfilm-shape.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { ffmpeg } from './social-genfilm-ffmpeg.mjs';
import { sizeOf } from './social-genfilm-rules.mjs';
import { heldError } from './held-row.mjs';
import { ruledTake } from './people-brief.mjs';
import { pictureKey } from './picture-identity.mjs';
import { hearOnce, takeFiles, turnTake } from './people-shoot.mjs';
import { pictureModel } from './people-render.mjs';
import { freedTakes, noteLost, spendFreed } from './lost-takes.mjs';
import { atDoor, cutAt, sending, sentOf } from './social-genfilm-sent.mjs';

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

// there and unreadable is never "not there": it would be drawn and paid
// again, or sent empty
const onFile = (dir, f) => typeof f === 'string'
  && keptOrWait(path.join(dir, f), 'kept picture') !== null;

/** May one more take be bought: two in all runs (4k), else a released
 * one; under a ruling that does not stand, only a released one. */
function mayTake(k, name, row) {
  const talk = k.d.parts.talk;
  const gate = talk?.gate(row.talk);
  if (gate?.spent) return false;
  if (!gate?.order && row.n < PICTURE_TAKES) return { work: undefined };
  const work = gate?.releases && talk.spend(row.talk, `${name}#${row.n + 1}`);
  return work ? { work } : false;
}

/** No take is left: the manager rules on the talk. A picture ruled to
 * stand is given back; else why the film is held, the talk on file as the
 * one record. */
async function spentOn(k, what, row, lost, name) {
  const talk = k.d.parts.talk;
  await talk?.spent({ key: row.talk });
  const took = talk?.lifted(row.talk);
  if (took) return took.bytes;
  const gate = k.d.parts.talk?.gate(row.talk);
  const ruled = gate?.order && gate.order !== row.why
    ? `; the manager ruled: ${gate.order}` : '';
  // a take sent and nowhere to be found is not a refusal, and not known
  // to be bought either: the row names the piece and its takes
  const gone = lost.length ? `we can't tell whether ${lost.length} `
    + `picture(s) were bought (${k.id}, take ${lost.join(' and ')})` : '';
  const why = row.why
    ? `${what} was refused: ${row.why}${ruled}${gone ? `; ${gone}` : ''}`
    : `${what}: ${gone || 'no take came back'}${ruled}`;
  return holdTake(k, row, why, lost.length
    ? { piece: k.id, name, takes: lost } : null);
}

/** The film waits on this take, with its one row. */
function holdTake(k, row, why, lost) {
  const gate = k.d.parts.talk?.gate(row.talk);
  const held = k.d.parts.talk?.told({ key: row.talk, why });
  if (held && lost) noteLost(k.dir, held.matter, lost);
  if (held) throw heldError(held, gate.how);
  throw new Held(gate?.how ? `${why}; ${gate.how}` : why);
}

/** The next make: under a ruling, its words and the refused picture. */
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

/** One judged picture, else the film is held. Takes are counted first. */
async function judgedPicture(k, what, name, { kind, prompt, entry,
  refs = [] }) {
  k.made.takes ??= {};
  const { width, height } = shapeOfFilm(k.film);
  // the tries of a lead's face are one cast member
  const talk = pictureKey({ piece: k.id,
    model: pictureModel('cast', { width, height }),
    ratio: `${width}x${height}`,
    who: name.replace(/-try-\d+(?=\.png$)/, ''), words: `${kind} ${prompt}`,
    uploads: refs.map((bytes) => ({ bytes })) });
  const row = k.made.takes[name] ??= { talk, n: 0, sent: [] };
  sentOf(row);
  k.d.parts.talk?.formerly?.(talk, `${kind} ${prompt}`);
  // other inputs are another talk; what this picture was paid stays counted
  if (row.talk !== talk) {
    Object.assign(row, { talk, from: row.n, why: undefined });
  }
  const parts = k.d.parts;
  const files = takeFiles(k.dir, `film ${talk} ${name}`);
  let had = parts.talk?.gate(talk).order ?? null;
  /** Take `n`, from file where it is there: judged once, then kept. */
  const look = (n, make) => sending(k, row, n, `${kind} picture`,
    () => taken(n, make));
  const taken = async (n, make) => {
    const t = await turnTake({ turn: `${n}`, files, make, carried: had,
      failed: (e) => parts.talk?.unanswered?.(talk, `${name}#${n}`, e),
      judge: (bytes) => parts.judge({ kind, bytes, entry, name }) });
    had = await hearOnce(files, `${n}`, t, () => parts.talk?.heard({
      key: talk, verdict: t.verdict, bytes: t.bytes ?? `${name}#${n}`,
      carried: t.carried ?? null, prompt: t.prompt }), () => had) ?? null;
    if (!t.verdict.believed) row.why = had ?? t.verdict.change;
    k.keep();
    return t;
  };
  const make = (work) => {
    const ask = nextAsk(k, row, prompt, refs, had);
    return async () => {
      // the piece is the picture wanted, not the film: candidates that
      // share their words are each their own purchase
      const got = await parts.picture({ kind, entry, ...ask, work,
        piece: `${k.id} ${name}`, same: refs.length > 0,
        shape: shapeOfFilm(k.film) });
      return { ...got, prompt: got.prompt ?? ask.prompt };
    };
  };
  // files are read first; a released take never filed keeps its slot
  const lost = [];
  const freed = freedTakes(k.dir, name);
  for (let n = (row.from ?? 0) + 1; n <= row.n; n += 1) {
    const there = files.filed(`${n}`);
    const work = !there && parts.talk?.waiting?.(talk, `${name}#${n}`);
    // a take a person freed is bought once, as a new spend
    const again = !there && !work && freed.includes(n);
    if (again) row.sent = row.sent.filter((x) => x !== n);
    const unsent = !there && !work && !again && !row.sent.includes(n);
    const stop = unsent && cutAt(k, row, n);
    if (stop) return holdTake(k, row, `${what}: ${stop}`);
    const t = there || work || again || unsent
      ? await look(n, there ? undefined : make(work))
      : await atDoor(() => look(n, make()));
    if (again) spendFreed(k.dir, name, n);
    if (!t) lost.push(n);
    else if (t.verdict.believed) return t.bytes;
  }
  for (let may = mayTake(k, name, row); may; may = mayTake(k, name, row)) {
    const next = make(may.work);
    row.n += 1;
    k.keep();
    const t = await look(row.n, next);
    if (t.verdict.believed) return t.bytes;
  }
  return spentOn(k, what, row, lost, name);
}

/** The last door: what no ruling lifts is never filed for use. */
const put = (k, name, bytes) => {
  if (k.d.parts.talk?.barred?.(bytes)) {
    throw new Held(`${name} was refused for what no ruling lifts`);
  }
  writeAtomic(path.join(k.dir, name), bytes);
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
      // a candidate whose answer was lost keeps its row and is not
      // replaced: the judge chooses among those that came
      if (!(e instanceof Held) && !e.held && e.state !== 'lost') throw e;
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
