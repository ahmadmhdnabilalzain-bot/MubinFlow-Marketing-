// The flow makes what a film must have before it is shot (W-FILM-PARTS):
// after the client approves the script the film producer writes the
// prepared list (action film-prepare), the picture road makes and judges
// the cast sheets, places and props, and Blender is asked for the grey
// blocking a shot needs. Each part is filed as it is made, so nothing is
// made twice. Every door is a port of `d.parts`; nothing is sent here.
import { shapeOfFilm } from './social-genfilm-shape.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { madeFile, preparedRefusal, readMade }
  from './social-genfilm-prepared.mjs';
import { PRICE, PAIR_TAKE_USD } from './social-genfilm-price.mjs';
import { AGAIN, drawCast, drawPlaces, drawProps, Held, LEAD_TAKES, VIEWS }
  from './social-genfilm-draw.mjs';
import { countCall } from './social-genfilm-calls.mjs';
import { settled } from './meaning-reader.mjs';
import { directorFaults } from './social-genfilm-director.mjs';
import { FRAMINGS } from './social-genfilm-models.mjs';

/** One repair after the first ask, and one more. */
const REPAIRS = 2;
/** The gate allows one test take and one more (preparedGate). */
const TAKES = 2;
const LIST = ['beatSheet', 'story', 'look', 'storyboard', 'cast',
  'clothes', 'places', 'props', 'shotList', 'aspect'];

const obj = (x) => x && typeof x === 'object' && !Array.isArray(x);
const rows = (x) => Array.isArray(x) ? x.filter(obj) : [];

/** What the writer may not file: pictures, takes and blocking files. */
function textOnly(got) {
  const list = Object.fromEntries(LIST.filter((k) => got?.[k] !== undefined)
    .map((k) => [k, got[k]]));
  for (const c of rows(list.cast)) delete c.sheet;
  for (const p of rows(list.places)) delete p.picture;
  for (const p of rows(list.props)) delete p.pictures;
  for (const s of rows(list.shotList)) {
    if (obj(s.blender)) delete s.blender.file;
  }
  return list;
}

/** The gate's faults on the words alone: what is made later is left out,
 * and a shot that asks for blocking is not faulted for its missing file. */
function textFaults(list, { film, plan, dir }) {
  const asked = rows(list.shotList).filter((s) => s.blender?.clip)
    .map((s) => `shot ${s.shot}: `);
  return [...directorFaults(list.shotList),
    ...preparedRefusal(film, { dir, plan, list }).filter((f) =>
    !/testTake|is not on file$|has no (sheet|picture|pictures)$/.test(f)
    && !(asked.some((a) => f.startsWith(a)) && /Blender|blender/.test(f)))];
}

/** The client's photographs, by the id a part may give as `photo`. */
function photos(files) {
  const mine = Object.entries(files ?? {}).filter(([, f]) => f.kind
    === 'photo').map(([id, f]) => `"${id}"${f.of ? ` (${f.of})` : ''}`);
  return mine.length ? `Client photographs on file: ${mine.join(', ')}.\n`
    : 'No client photograph is on file.\n';
}

const task = ({ film, plan, files }) => 'Write the prepared list of this film, '
  + 'as film-method.md sets it. The client has approved the script: change '
  + 'no scene and no line. Answer with one JSON object only, with these '
  + `keys: aspect ("${shapeOfFilm(film).aspect}"), `
  + 'beatSheet {kind, pace}, story [{line, place}], '
  + 'look {light, colour, lens, texture}, storyboard [{beat, who, size, '
  + 'camera}], cast [{role, look, lead, age (young, middle_aged or old), '
  + 'gender, accent (one word as the voice library labels it, such as '
  + 'gulf, american or british), expressions}], clothes [{who, '
  + 'wear}], places [{name, look}], props [{name, use, look, room}], '
  + 'shotList [{shot, action, camera, framing, person, placement, place, '
  + 'side, end, direction, eyeline, hardest, model, reason, lens, sound: '
  + '{music, speech}, blender, refs: [{name, job}]}]. One action a shot: '
  + 'split the shot rather than chain actions. `side` names the side of '
  + 'the room the shot looks at; `end` says where each person and thing '
  + 'is when the next shot opens; `direction` is screen direction and '
  + '`eyeline` where eyes go. Give a side the same words every time it is '
  + 'looked at, and use as few sides as the film needs. `hardest` is true '
  + 'on the one shot hardest to make (hands on things), false elsewhere. '
  + 'A prop that belongs '
  + 'to the room has "room": true. `refs` names every part the shot shows '
  + 'by its exact cast role, place name or prop name. '
  + '`blender` is {"clip": what the grey blocking shows} where the camera '
  + 'path, the geography or the product\'s shape must hold, else {"none": '
  + 'why}. A part with nobody or no product is {"none": why}. The client\'s '
  + 'own product or place has "client": true and a real or named person '
  + '"real": true, each with "photo": the id of its photograph '
  + 'below. Music is "none". No national dress and no flag.\n\n'
  + `Shots: ${plan.map((p) => `${p.id} (${p.seconds} s)`).join(', ')}.\n`
  + photos(files)
  + `The approved film:\n${JSON.stringify(film)}`;

function parsed(text) {
  const body = String(text).match(/\{[\s\S]*\}/)?.[0];
  try { return body ? JSON.parse(body) : {}; } catch { return {}; }
}

const save = (file, made) => fs.writeFileSync(file,
  `${JSON.stringify(made, null, 1)}\n`);

async function writeList({ film, plan, dir, d, files }) {
  let ask = task({ film, plan, files });
  let why = [];
  for (let n = 0; n <= REPAIRS; n += 1) {
    const list = textOnly(parsed(await d.parts.write(ask)));
    why = textFaults(list, { film, plan, dir });
    if (d.meaning) {
      why = settled(why);
      if (!why.length) {
        why = await d.meaning('shots', { shotList: list.shotList });
      }
    }
    if (!why.length) return list;
    ask = `${task({ film, plan, files })}\n\nYour last list was refused. Mend `
      + `these and answer with the whole object again:\n- ${why.join('\n- ')}`
      + `\nYour last list:\n${JSON.stringify(list)}`;
  }
  throw new Held(`the prepared list was refused ${REPAIRS + 1} times: ${why
    .join('; ')}`);
}

async function block({ made, id, dir, d, keep }) {
  for (const s of rows(made.shotList)) {
    if (!s.blender?.clip || s.blender.file) continue;
    const got = await d.parts.scene({ id, dir, shot: s.shot,
      clip: s.blender.clip, action: s.action, camera: s.camera });
    if (got.held) throw new Held(`shot ${s.shot} is held: ${got.held}`);
    s.blender.file = got.file;
    keep();
  }
}

/** Makes what is missing of the film's prepared list. `{ held }` when a
 * part cannot be made, else `{}`. */
export async function makeParts({ film, plan, id, dir, d, files }) {
  fs.mkdirSync(dir, { recursive: true });
  const file = madeFile(dir, id);
  const made = readMade(file);
  const keep = () => save(file, made);
  try {
    if (!made.shotList && !obj(film.prepared)) {
      Object.assign(made, await writeList({ film, plan, dir, d, files }));
      keep();
    }
    if (!made.shotList) return {};
    const k = { film, made, id, dir, d, files, keep,
      pay: (usd, what) => countCall(dir, id, what, usd) };
    await drawCast(k);
    await drawPlaces(k);
    await drawProps(k);
    await block(k);
    return {};
  } catch (e) {
    // no fault here is the script writer's to mend: the film waits
    return { held: String(e?.message ?? e) };
  }
}

/** The price of one film's parts at the table in code, a draft and a
 * final counted, and no shot of the film itself (filmCost is the figure
 * to show). `usd`: every picture passes first time and one paired test
 * take with its blocking. `worstUsd`: every picture needs all its tries
 * and every
 * framing takes its two test takes. */
export function partsCost({ cast = 2, sides = 2, props = 2 } = {}) {
  const views = Object.keys(VIEWS).length;
  const pictures = (cast ? LEAD_TAKES + (cast - 1) + cast * views : 0)
    + sides + 3 * props;
  const usd = (n, takes) => Math.round((n * PRICE.picture
    + takes * 2 * PAIR_TAKE_USD) * 100) / 100;
  return { pictures, usd: usd(pictures, 1),
    worstUsd: usd(pictures * (AGAIN + 1), TAKES * FRAMINGS.length) };
}
