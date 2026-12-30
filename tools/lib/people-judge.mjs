// Would a photographer believe this was shot? (LEDGER 4zi). The judge
// of a people picture looks at the frame and at close crops of every
// face and pair of hands at full size, and names the tells. A first
// call finds the boxes; ffmpeg cuts them; a second call judges.
import { byFlag, judgingObject } from './judging-object.mjs';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { craftFor } from './craft-handover.mjs';
import { MIN_AGE } from './people-age.mjs';
import { holds } from './talk-say.mjs';

export const CROPS = 8;

/** An answer that cannot be read is asked again about the same
 * picture, before any new take is paid for. */
const unreadable = (why) => Object.assign(new Error(why),
  { unreadable: true });
const json = (text) => {
  const got = judgingObject(String(text), byFlag('believed'));
  if (!got) throw unreadable('the judge gave no answer to read');
  return got;
};

const LOCATE = 'Find every face and every pair of hands in the picture. '
  + 'Answer one JSON object only: {"boxes":[{"what":"face|hands","x":0,'
  + '"y":0,"w":0,"h":0}]}, each number a fraction of the picture, with '
  + 'a little room around.';

// the owner's bar (LEDGER 4zj): a short video made by AI, of a woman
// talking in a car, that reads as real
export const BAR = 'The bar is set by one example: a person talking in '
  + 'their car, filmed close, made by AI and taken for real. A picture '
  + 'that looks more made than that is a no. ';

const PARTICULAR = 'Answer no also to a type in place of a particular '
  + 'person, spotless matching clothes in an empty room, or a posed group. ';

export const QUESTION = BAR + PARTICULAR
  + 'You see a whole picture, then close crops of it '
  + 'at full size. Does every human here look real, as in a well-shot film '
  + '(any camera, a cinema camera too), and would a person scrolling take '
  + 'it for a photograph? The bar is that viewer, not a lab: list every '
  + 'fine tell you find at full size, but answer no only for one a viewer '
  + 'would notice (an age that does not read as asked, '
  + 'waxy or embossed skin, dead eyes, painted hair, wrong '
  + 'anatomy, a second copy of a person, garbled words). Judge exactly: '
  + 'skin (pores, fine lines, uneven tone, shine and shadow that follow the '
  + 'light, small asymmetry); eyes (alive, believable catchlights and '
  + 'focus); hair (strands, an uneven edge); hands (veins, knuckles, '
  + 'nails); weight and tension in the body; cloth that folds; light with a '
  + 'source, contrast and fall-off. Accept rows, each a no when it fails: '
  + 'each person once; five fingers a hand, holding things with weight; no '
  + 'readable or garbled words. Answer one JSON object only: '
  + '{"believed":true|false,"tells":[{"where","tell"}],"change":"the words '
  + 'to add to the prompt so the next take has none of them, stated as '
  + 'what is in the picture"}.';

/** The boxes as ffmpeg crops of the picture, at the picture's own
 * pixels; a box that cannot be cut is left out. */
export function cropsOf(bytes, boxes) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'pj-'));
  try {
    const src = path.join(dir, 'in.png');
    fs.writeFileSync(src, bytes);
    const at = (v) => Math.min(1, Math.max(0, Number(v) || 0));
    return boxes.slice(0, CROPS).flatMap((b, i) => {
      const out = path.join(dir, `c${i}.jpg`);
      const w = Math.max(0.02, Math.min(at(b.w), 1 - at(b.x)));
      const h = Math.max(0.02, Math.min(at(b.h), 1 - at(b.y)));
      const r = spawnSync('ffmpeg', ['-y', '-v', 'error', '-i', src, '-vf',
        `crop=iw*${w}:ih*${h}:iw*${at(b.x)}:ih*${at(b.y)}`, '-q:v', '2',
        out]);
      return r.status === 0 ? [{ name: `${b.what}-${i + 1}.jpg`,
        bytes: fs.readFileSync(out) }] : [];
    });
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
}

const AGE_ASK = ' Also give "youngest" in the same object: the '
  + 'youngest apparent age in whole years of anyone visible at all (a face, '
  + 'hands, a back, a far figure, a person on a screen or poster), or '
  + '"nobody" when no human is visible. When unsure, give the lower age.'
  + ` Also give "words": your own verdict on the picture. ${
    holds('approval', 'change')}`;

export const ADULTS = 'Every person is clearly an adult of thirty or older '
  + 'in face, hands and build.';

/** Whether the answer shows adults only; no clear age is a no. */
export const adultsSeen = (a) => a.youngest === 'nobody'
  || (typeof a.youngest === 'number' && a.youngest >= MIN_AGE);

// when no face or hand is found, the whole frame is read in six tiles
export const GRID = [0, 1, 2].flatMap((y) => [0, 1].map((x) => ({
  what: 'tile', x: x / 2, y: y / 3, w: 1 / 2, h: 1 / 3 })));

/** The close crops: the boxes found (asked twice), else the grid. */
async function closeLook({ bytes, ask, model, cut }) {
  const frame = { name: 'frame.png', bytes };
  for (let n = 0; n < 2; n += 1) {
    const r = await ask({ channel: 'people-judge',
      step: 'locate', model, task: LOCATE,
      files: [frame] });
    let boxes = [];
    try { boxes = json(r.text).boxes ?? []; } catch { /* asked again */ }
    const crops = boxes.length ? cut(bytes, boxes) : [];
    if (crops.length) return crops;
  }
  const tiles = cut(bytes, GRID);
  if (!tiles.length) throw new Error('the close look could not be made');
  return tiles;
}

const asks = ({ reference, age, scene }) => (reference ? ' The last '
  + 'picture is the accepted person: the main person must be them (accept '
  + 'row); another face is a no.' : '')
  + (age ? ` The main person is cast as ${age} (the cast sheet): compare; `
    + 'reading more than about five years older or younger is a no, and name '
    + 'what adds the years (side light, glasses).' : '')
  + (scene ? ` The picture asked for: "${scene}". The distance and the `
    + 'relation between the people must read as asked (colleagues must not '
    + 'stand like a couple): else a no.' : '');

const said = (a) => (typeof a.words === 'string' ? a.words.trim() : '');

/** The verdict on one picture: { words, believed, tells, change, crops,
 * youngest, underage }. `ask({ step, model, task, files })` is the
 * seat's call; `models` is { find, judge }. Throws when no verdict can
 * be read: a picture that was not judged is never shown. */
export async function judgePeople({ bytes, ask, models, cut = cropsOf,
  question = QUESTION, reference, age, scene }) {
  const crops = await closeLook({ bytes, ask, model: models.find, cut });
  const craft = craftFor({ work: 'picture-judge' });
  const ref = reference ? [{ name: 'accepted-person.png',
    bytes: reference.bytes }] : [];
  const a = json((await ask({ channel: 'people-judge',
    step: 'judge', model: models.judge,
    task: `${craft.text}\n\n${question}${asks({ reference, age, scene })}${
      AGE_ASK}`,
    files: [{ name: 'frame.png', bytes }, ...crops, ...ref] })).text);
  if (typeof a.believed !== 'boolean') throw unreadable('the judge gave '
    + 'no verdict');
  const tells = a.tells ?? [];
  const underage = !adultsSeen(a);
  return { believed: a.believed && !underage, tells, crops: crops.length,
    youngest: a.youngest ?? null, underage, words: said(a),
    // asked where a ruling may lift a no of taste; never one of age
    ...(a.taste !== undefined && { taste: a.taste === true && !underage }),
    change: underage ? ADULTS : a.change
      || tells.map((t) => `${t.where}: ${t.tell}`).join('; ') };
}

/** The age look alone, for a picture that asked for nobody. */
export async function lookAge({ bytes, ask, model }) {
  for (let n = 0; n < 3; n += 1) {
    try {
      const a = json((await ask({ channel: 'people-judge', step: 'age', model,
        task: `Look at the whole picture, edges and background too.${AGE_ASK
          .replace(' Also give', ' Give').replace(' in the same object', '')
        } Answer one JSON object only: {"youngest":0,"words":"…"}.`,
        files: [{ name: 'frame.png', bytes }] })).text);
      if (a.youngest !== undefined) return { youngest: a.youngest,
        ok: adultsSeen(a), words: said(a) };
    } catch (e) { if (!e.unreadable) throw e; }
  }
  return { youngest: null, ok: false };
}
