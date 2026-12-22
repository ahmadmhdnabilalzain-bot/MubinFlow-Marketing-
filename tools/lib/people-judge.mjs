// Would a photographer believe this was shot? (LEDGER 4zi). The judge
// of a people picture looks at the frame and at close crops of every
// face and pair of hands at full size, and names the tells. A first
// call finds the boxes; ffmpeg cuts them; a second call judges.
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { craftFor } from './craft-handover.mjs';

export const CROPS = 8;

const json = (text) => {
  const m = /\{[\s\S]*\}/.exec(String(text));
  if (!m) throw new Error('the judge gave no answer to read');
  return JSON.parse(m[0]);
};

const LOCATE = 'Find every face and every pair of hands in the picture. '
  + 'Answer one JSON object only: {"boxes":[{"what":"face|hands","x":0,'
  + '"y":0,"w":0,"h":0}]}, each number a fraction of the picture, with '
  + 'a little room around.';

export const QUESTION = 'You see a whole picture, then close crops of it '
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

/** The verdict on one picture: { believed, tells, change, crops }.
 * `ask({ step, model, task, files })` is the seat's call; `models` is
 * { find, judge }. Throws when no verdict can be read: a picture that
 * was not judged is never shown. */
export async function judgePeople({ bytes, ask, models, cut = cropsOf,
  question = QUESTION, reference, age, scene }) {
  const frame = { name: 'frame.png', bytes };
  const found = json((await ask({ step: 'locate', model: models.find,
    task: LOCATE, files: [frame] })).text);
  const crops = cut(bytes, found.boxes ?? []);
  const craft = craftFor({ work: 'picture-judge', people: true });
  const same = reference ? ' The last picture is the accepted person: the '
    + 'main person must be them (accept row); another face is a no.' : '';
  const cast = age ? ` The main person is cast as ${age} (the cast sheet):`
    + ' compare; reading more than about five years older or younger is a '
    + 'no, and name what adds the years (side light, glasses).' : '';
  const asked = scene ? ` The picture asked for: "${scene}". The distance `
    + 'and the relation between the people must read as asked (colleagues '
    + 'must not stand like a couple): else a no.' : '';
  const ref = reference ? [{ name: 'accepted-person.png',
    bytes: reference.bytes }] : [];
  const a = json((await ask({ step: 'judge', model: models.judge,
    task: `${craft.text}\n\n${question}${same}${cast}${asked}`,
    files: [frame, ...crops, ...ref] })).text);
  if (typeof a.believed !== 'boolean') throw new Error('the judge gave '
    + 'no verdict');
  const tells = a.tells ?? [];
  return { believed: a.believed, tells, crops: crops.length,
    change: a.change || tells.map((t) => `${t.where}: ${t.tell}`)
      .join('; ') };
}
