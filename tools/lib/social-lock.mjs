// A take chosen by eye is kept (LEDGER 4zd): the cover is that very
// picture, cropped, and the person in it becomes the cast person of every
// later picture. Nothing is generated: a chosen picture is never redrawn.
import { aloneSaid }
  from './strict-answer.mjs';
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import { bibleOf, filePerson } from './people-cast.mjs';
import { heldAnswer, received } from './talk-seat.mjs';
import { talkProblems } from './talks.mjs';

const sharp = createRequire(new URL(
  '../../packages/asset-pipe/package.json', import.meta.url))('sharp');

const TAKE = /^[0-9a-f]{12}$/;
// a little closer: the front monitors stand at the edges, so no more
export const CROP = { x: 0.03, y: 0.02, w: 0.94 };

const LOOK = 'The attached photograph is the chosen picture. Its main '
  + 'person is the one standing or walking in the middle. Answer with JSON '
  + 'only: {"head":{"x","y","w","h"},"person":{"x","y","w","h"},"face":"",'
  + '"skin":"","signature":""}: boxes as fractions of the picture (head '
  + 'with hair; the whole person, hair to shoes), and a few words each for '
  + 'the face shape, skin tone and one mark that tells this person apart.';

/** The take's picture and judge record in the job's folder, or null. */
export function takeFiles(dir, id) {
  if (typeof id !== 'string' || !TAKE.test(id)) return null;
  const at = (ext) => path.join(dir, 'people', `${id}.${ext}`);
  return fs.existsSync(at('png')) && fs.existsSync(at('json'))
    ? { picture: at('png'), record: at('json') } : null;
}

/** The cover of a locked piece: the chosen take, cropped, or null when
 * the piece names none that is there. */
export async function lockedShot(w, dir, log = console.warn) {
  const lock = w.design?.lock;
  if (!lock) return null;
  const files = takeFiles(dir, lock.take);
  if (!files) {
    log(`no chosen take (${JSON.stringify(lock.take)}); a new one is made`);
    return null;
  }
  const { width, height } = await sharp(files.picture).metadata();
  const { x, y, w: part } = CROP;
  const bytes = await sharp(files.picture).extract({
    left: Math.round(x * width), top: Math.round(y * height),
    width: Math.round(part * width), height: Math.round(part * height) })
    .png().toBuffer();
  return { bytes, blank: bytes, standIn: false, fixed: true };
}

/** The box, padded, as a crop of `ratio` (width/height) that stays
 * inside the picture. */
export function cropAround(box, ratio, pad, { width, height }) {
  let w = box.w * width * pad, h = box.h * height * pad;
  if (w / h > ratio) h = w / ratio; else w = h * ratio;
  const fit = Math.min(1, width / w, height / h);
  [w, h] = [Math.floor(w * fit), Math.floor(h * fit)];
  const at = (mid, size, max) => Math.max(0,
    Math.min(max - size, Math.round(mid - size / 2)));
  return { left: at((box.x + box.w / 2) * width, w, width),
    top: at((box.y + box.h / 2) * height, h, height),
    width: w, height: h };
}

async function views(picture, seen, verdict) {
  const size = await sharp(picture).metadata();
  const cut = async (id, box, ratio, pad) => ({ id, verdict,
    prompt: 'cropped from the chosen take',
    bytes: await sharp(picture).extract(cropAround(box, ratio, pad, size))
      .png().toBuffer() });
  return [await cut('face', seen.head, 4 / 5, 2.2),
    await cut('full', seen.person, 2 / 3, 1.06)];
}

/** `w` with the take locked as its cover, its main person filed as the
 * cast person. `ask` is the seat that looks at the picture. */
export async function lockStep({ w, dir, take, character, ask, model, say,
  talks = [], save }) {
  const files = takeFiles(dir, take);
  if (!files) throw new Error(`no such take: ${take}`);
  const { verdict } = JSON.parse(fs.readFileSync(files.record, 'utf8'));
  if (!verdict?.believed) throw new Error('only a take the judge believed '
    + 'can be locked');
  const bytes = fs.readFileSync(files.picture);
  const look = async (asked) => {
    const { text } = await ask({ channel: 'direction',
      step: 'lock-person', model,
      task: `${LOOK}${asked}`, files: [{ name: 'picture.png', bytes }] });
    const got = aloneSaid(String(text));
    if (!got.head || !got.person) throw new Error('the main person was '
      + 'not found in the take');
    return got;
  };
  const prefix = `direction/lock/${take}`;
  const kept = heldAnswer(talks, prefix);
  let seen = kept ? JSON.parse(kept) : await look('');
  const talk = await received(talks, { prefix,
    channel: 'direction', maker: 'generation-specialist',
    director: 'creative-director', material: () => JSON.stringify(seen), say,
    save, handlesHeld: 'the lock stops below, saying nothing is locked',
    redo: async (q) => {
      seen = await look(`\nThe maker asks: ${q}`);
    } });
  const [held] = talkProblems([talk]);
  if (held) throw new Error(`nothing is locked: ${held}`);
  if (character) {
    const { face, skin, signature } = seen;
    filePerson(dir, character.id, { ...bibleOf(character, w.picture),
      face, skin, signature }, await views(files.picture, seen, verdict));
  }
  return { ...w, design: { ...w.design, lock: { take } } };
}
