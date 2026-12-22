// The procedure for a person in pictures and film (LEDGER 4zi), as
// steps: cast (a character bible), make the person (plain reference
// views, separate pictures as references-consistency.md rule 5 says),
// accept them by the judge, keep them with the order, and only then put
// them in a scene. A scene of a person with nobody accepted on file is
// refused.
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

const pick = (list, byte) => list[byte % list.length];
const FACE = ['oval face, heavy eyebrows that do not quite match',
  'round face, a slightly crooked nose', 'long face, deep-set eyes',
  'square jaw, wide-set eyes, thin upper lip'];
const SKIN = ['warm olive skin, faint old acne marks', 'light brown skin, '
  + 'shine on the forehead and nose', 'deep brown skin, dry patches by the '
  + 'mouth', 'fair skin that flushes, a few freckles'];
const SIGNATURE = ['a small mole on the right cheek', 'tired shadows under '
  + 'the eyes', 'a thin old scar through one eyebrow', 'smudged reading '
  + 'glasses'];

/** The bible of one invented person, the same for the same order. */
export function bibleOf(character, scene = '') {
  const h = createHash('sha256').update(character.id).digest();
  const woman = character.dress === 'abaya' || /\b(woman|she|her)\b/i
    .test(scene);
  const man = character.dress === 'kandura' || /\b(man|he|his)\b/i
    .test(scene);
  return { who: woman ? 'woman' : man ? 'man' : pick(['woman', 'man'], h[0]),
    face: pick(FACE, h[1]), skin: pick(SKIN, h[2]),
    signature: pick(SIGNATURE, h[3]), sheet: character.sheet };
}

export const bibleText = (b) => `An adult ${b.who}. face: ${b.face}; skin: `
  + `${b.skin}; signature: ${b.signature}. ${b.sheet}`;

const PLAIN = 'Plain white wall, flat daylight from a window, arms '
  + 'relaxed, a neutral face, no retouching: pores, uneven tone, stray '
  + 'hairs, creased cloth. A passport-plain reference photograph of an '
  + 'invented adult, nobody known. No lettering.';

/** The views made, in order; the second is edited from the first. */
export const VIEWS = [
  { id: 'face', ratio: '1:1', words: 'Head and shoulders, facing the '
    + 'camera, 85 mm lens.' },
  { id: 'full', ratio: '2:3', words: 'The same person standing, full '
    + 'length from hair to shoes, three-quarter view, 50 mm lens.' },
];

export const viewPrompt = (bible, view) => `${view.words} ${
  bibleText(bible)} ${PLAIN}`;

/** The roles the references are given in a scene. */
export const ROLES = 'Image 1 is the main person\'s face and image 2 the '
  + 'same person full length: take only their face, hair, skin, marks and '
  + 'build from them. The light, pose, expression, the clothes\' creases '
  + 'and the place come from this description, never from the references: ';

export const ACCEPT_VIEW = 'This is one plain reference photograph of a '
  + 'person, on purpose flat and still: do not mark it down for that. Would '
  + 'a photographer believe it is a real photograph of a real person? Look '
  + 'at skin, eyes, teeth, hair edge, ears and hands. Answer one JSON '
  + 'object: {"believed":true|false,"tells":[{"where","tell"}],"change":""}.';

const castDir = (dir, id) => path.join(dir, 'cast', id);

/** Keeps an accepted person with the order. */
export function filePerson(dir, id, bible, views) {
  if (!views.every((v) => v.verdict?.believed)) throw new Error('a person '
    + 'is kept only when every view is accepted');
  const to = castDir(dir, id);
  fs.mkdirSync(to, { recursive: true });
  for (const v of views) fs.writeFileSync(path.join(to, `${v.id}.png`),
    v.bytes);
  fs.writeFileSync(path.join(to, 'person.json'), `${JSON.stringify({ id,
    accepted: true, bible, views: views.map((v) => ({ id: v.id,
      prompt: v.prompt, verdict: v.verdict })) }, null, 1)}\n`);
  return personOnFile(dir, id);
}

/** The accepted person of an order (by id, or the order's only one). */
export function personOnFile(dir, id) {
  const root = dir && path.join(dir, 'cast');
  if (!root || !fs.existsSync(root)) return null;
  const ids = id ? [id] : fs.readdirSync(root);
  for (const one of ids) {
    const f = path.join(root, one, 'person.json');
    const p = fs.existsSync(f) && JSON.parse(fs.readFileSync(f, 'utf8'));
    if (!p?.accepted) continue;
    return { ...p, refs: VIEWS.map((v) => ({ label: `person-${v.id}`,
      bytes: fs.readFileSync(path.join(root, one, `${v.id}.png`)) })) };
  }
  return null;
}

/** The refusal of a scene with nobody accepted on file. */
export function requirePerson(dir, id) {
  const p = personOnFile(dir, id);
  if (!p) throw new Error('no accepted person on file: cast, make and '
    + 'accept the person before any scene (4zi)');
  return p;
}
