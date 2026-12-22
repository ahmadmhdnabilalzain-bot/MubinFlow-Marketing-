// The procedure for a person in pictures and film (LEDGER 4zi), as
// steps: cast (a character bible), make the person (plain reference
// views, separate pictures as references-consistency.md rule 5 says),
// accept them by the judge, keep them with the order, and only then put
// them in a scene. A scene of a person with nobody accepted on file is
// refused.
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { castAge } from './people-age.mjs';

const pick = (list, byte) => list[byte % list.length];
const FACE = ['oval face, heavy eyebrows that do not quite match',
  'round face, a slightly crooked nose', 'long face, deep-set eyes',
  'square jaw, wide-set eyes, thin upper lip'];
const SKIN = ['warm olive', 'light brown', 'deep brown', 'fair'];
const SIGNATURE = ['a small mole on the right cheek', 'one dimple',
  'a thin old scar through one eyebrow', 'thin reading glasses'];

const SHEET_AGE = /\bin their (?:(?:early|mid|late)[ -])?\w+ies, /;

/** The bible of one invented person, the same for the same order. */
export function bibleOf(character, scene = '') {
  const h = createHash('sha256').update(character.id).digest();
  const woman = character.dress === 'abaya' || /\b(woman|she|her)\b/i
    .test(scene);
  const man = character.dress === 'kandura' || /\b(man|he|his)\b/i
    .test(scene);
  const age = castAge(character, scene) ?? pick([29, 34, 38], h[4]);
  const who = woman ? 'woman' : man ? 'man' : pick(['woman', 'man'], h[0]);
  return { age, who,
    face: pick(FACE, h[1]), skin: pick(SKIN, h[2]),
    signature: pick(SIGNATURE, h[3]),
    // the age is said once, above: never a second, different one
    sheet: String(character.sheet ?? '').replace(SHEET_AGE, '') };
}

export const bibleText = (b) => `An adult ${b.who} aged ${b.age}, who `
  + `reads as that age and no older. face: ${b.face}; skin: ${b.skin}; `
  + ` signature: ${b.signature}. ${b.sheet}`;

// The master is shot in the location's own light, mid-action, never on
// a grey sheet: a reference lit unlike the scene looks pasted on.
const MASTER = 'Shot in the light of the place described below, caught '
  + 'mid-action: skin as this age and light show it, stray hairs, creased '
  + 'cloth, one catchlight in each eye. 35 mm motion picture stock, gentle '
  + 'grain. An invented adult, nobody known. Every object plain and '
  + 'unmarked.';

// a casting picture is one person: the scene lends its light, no more
const ALONE = 'This one person is alone in the frame: nobody else, no '
  + 'other desk or screen with a person. Take only the light and the wall '
  + 'colour from this place, and nothing that happens in it:';

/** The views made, in order; each one hop from the first. */
export const VIEWS = [
  { id: 'face', ratio: '4:5', words: 'A close head-and-shoulders still from '
    + 'a live-action feature film, 85 mm lens at T2.8, eye height.' },
  { id: 'full', ratio: '2:3', words: 'The same person standing in the same '
    + 'light, full length from hair to shoes, three-quarter view, 50 mm '
    + 'lens.' },
];

export const viewPrompt = (bible, view, place = '') => `${view.words} ${
  bibleText(bible)} ${MASTER}${place ? ` ${ALONE} ${place}` : ''}`;

/** The roles the references are given in a scene. */
export const ROLES = 'Image 1 is the main person\'s face and image 2 the '
  + 'same person full length: take only their face, hair, skin, marks and '
  + 'build from them. The light, pose, expression, the clothes\' creases '
  + 'and the place come from this description, never from the references: ';

export const ACCEPT_VIEW = 'This is a casting picture of one person, to be '
  + 'the reference for later pictures. Would a viewer of it on a screen take '
  + 'it for a photograph of a real person? Look at skin, eyes, teeth, hair '
  + 'edge, ears and hands. List every fine tell, but answer no only for one '
  + 'that viewer would notice. Answer one JSON object: '
  + '{"believed":true|false,"tells":[{"where","tell"}],"change":""}.';

/** The casting question, with the age the views must read as. */
export const acceptView = (bible) => `${ACCEPT_VIEW} The person is meant `
  + `to be ${bible.age}: if they read more than about five years older or `
  + 'younger, answer no and say so in "change". Whatever the age asked, '
  + 'answer no for any face that could read as under 18.';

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
