// People in a social picture (LEDGER 4vy, unit cm-ss-picture-pipe): the
// prompt of an AI character, never a real person, and one character
// kept across a set. The first frame is made from the character sheet;
// every later frame goes through the `/edit` function of Nano Banana 3
// with the first frame as its reference, so the face and the build hold.
// Dress is modest (UAE audience). Refusals come back in words, before
// any call is made. Every part that reaches fal is replaceable (`d`).
import { createHash } from 'node:crypto';
import { youngWord } from './people-age.mjs';
import { nationalDressFault } from './national-dress.mjs';
import { drinkFault } from './scene-drink.mjs';
import { standInPng } from './social-pictures.mjs';
import { atPlace } from './talk-piece.mjs';

export const DRESS = {
  'smart-modest': 'their own long-sleeved shirt or blouse and trousers, '
    + 'modest cut, creased from the day',
  'casual-modest': 'a soft long-sleeved shirt and long trousers, worn in',
  headscarf: 'an ordinary headscarf with modest everyday clothes',
  apron: 'a work apron with marks of use over a long-sleeved top',
};
// what makes a face one person's and not a catalogue's
const MARKS = ['a small mole on one cheek', 'slightly uneven eyebrows',
  'faint marks of old acne', 'tired shadows under the eyes',
  'a slightly crooked nose', 'reading glasses with a smudge'];
const BUILDS = ['slim', 'medium build', 'broad-shouldered'];
const HAIR = ['short dark hair', 'dark hair tied back', 'short grey-flecked'
  + ' hair', 'neat dark hair'];
const AGES = ['in their late twenties', 'in their thirties',
  'in their early forties'];

/** The tail of every people prompt: the safety rules in plain words. */
export const TAIL = ' Photograph. No lettering, logos or watermarks, and '
  + 'every object unbranded. Everyone shown is an invented adult, nobody '
  + 'known, dressed modestly.';

const CUE = new RegExp('\\b(?:named|called|starring|featuring|'
  + 'resembling|lookalike of|likeness of|version of)\\s+(?:the\\s+)?'
  + '[A-Z][a-z]+(?:\\s+[A-Z][a-z]+)+');
const REAL = new RegExp('\\b(?:looks? like|look-?alike|likeness|resembl'
  + '\\w*|celebrit\\w*|famous|influencer|footballer|actor|actress|'
  + 'singer|politician|president|minister|sheikh|sheikha|ruler|royal|'
  + 'police|soldier|uniform|passport|id card)\\b', 'i');
const IMMODEST = new RegExp('\\b(?:swimwear|swimsuit|bikini|lingerie|'
  + 'underwear|shirtless|topless|low-cut|cleavage|sleeveless|shorts|'
  + 'miniskirt)\\b', 'i');

/** The faults of a scene's words; [] when it may be made. */
export function sceneFaults(scene, { drink = false } = {}) {
  const out = [];
  if (typeof scene !== 'string' || !scene.trim()) {
    return ['the scene is empty'];
  }
  if (CUE.test(scene) || REAL.test(scene)) out.push('the scene names or '
    + 'imitates a real person; a people picture shows an invented AI '
    + 'character only');
  const dress = nationalDressFault(scene);
  if (dress) out.push(dress);
  if (youngWord(scene) !== undefined) {
    out.push('a people picture shows adults only');
  }
  if (IMMODEST.test(scene)) out.push('dress stays modest: the scene asks '
    + 'for dress the audience would not expect');
  if (!drink && drinkFault(scene)) out.push(`no drink that reads as `
    + `alcohol: ${drinkFault(scene)}`);
  return out;
}

/** The AI character of an order: the same id and sheet every time for
 * the same business, order and dress. `brief.person` or any named person
 * is refused: the character is invented from a hash, never from a face. */
export function characterOf(brief) {
  if (brief?.person || brief?.likeness || brief?.photo) return { ok: false,
    why: 'a real person cannot be the character: the character is '
      + 'invented (no name, likeness or photograph is taken)' };
  const dress = brief?.dress ?? 'smart-modest';
  if (!(dress in DRESS)) return { ok: false, why: `dress "${dress}" is not`
    + ` one of ${Object.keys(DRESS).join(', ')}` };
  const h = createHash('sha256').update(`${brief?.business ?? ''}|${
    brief?.order ?? ''}|${dress}`).digest();
  const sheet = `One adult, ${AGES[h[0] % AGES.length]}, `
    + `${BUILDS[h[1] % BUILDS.length]}, ${HAIR[h[2] % HAIR.length]}, `
    + `${MARKS[h[3] % MARKS.length]}, wearing ${DRESS[dress]}.`;
  return { ok: true, character: { id: `char-${h.toString('hex')
    .slice(0, 8)}`, dress, sheet } };
}

/** The prompt of one frame, or the reason it is refused. Frame 0 is made
 * from the sheet; a later frame says to keep the person of the reference. */
export function peoplePrompt({ character, scene, frame = 0 }) {
  const faults = sceneFaults(scene);
  if (faults.length) return { ok: false, why: faults.join('; ') };
  const keep = frame > 0 ? 'Keep the same person as in the reference '
    + 'picture: the same face, hair, build and dress. New scene: ' : '';
  return { ok: true, prompt: `${keep}${character.sheet} ${scene.trim()}`
    + TAIL };
}

/** A set of people frames with one character. `make({ prompt, ratio })`
 * and `edit({ prompt, ratio, refs })` return `{ bytes, standIn?, costUsd }`
 * or throw. Nothing is made when any scene is refused. With `person`
 * (the real door), the person is cast, made, accepted and kept first,
 * and every frame is edited from their views (4zi): no finished scene
 * is a reference. Without it the first frame is the reference; frames
 * after a stand-in first frame are stand-ins. */
export async function makePeopleSet({ character, scenes, ratio = '4:5',
  make, edit, person, pieces = [] }) {
  const prompts = scenes.map((scene, frame) => peoplePrompt({ character,
    scene, frame: person ? 0 : frame }));
  const bad = prompts.find((p) => !p.ok);
  if (bad) return { ok: false, why: bad.why };
  const cast = person && await person(character, scenes.join(' '))
    .catch((e) => {
      if (e?.held) throw e;
      return { why: String(e?.message ?? e) };
    });
  const frames = [];
  for (const [i, p] of prompts.entries()) {
    let got;
    try {
      // each frame is its own piece for the talks of its judges
      got = await atPlace(`frame-${i + 1}`, () => frameOf({ i, p, ratio,
        cast, first: frames[0], make, edit, scene: scenes[i],
        piece: pieces[i] }));
    } catch (e) {
      if (e?.held) throw e;
      got = { standIn: true, bytes: frames[0]?.bytes ?? standInPng(),
        why: String(e?.message ?? e) };
    }
    frames.push({ ...got, id: `${character.id}-f${i + 1}`,
      characterId: character.id, standIn: !!got.standIn,
      costUsd: got.costUsd ?? 0 });
  }
  return { ok: true, character, frames };
}

function frameOf({ i, p, ratio, cast, first, make, edit, scene, piece }) {
  if (cast) {
    if (!cast.refs) throw new Error(`no accepted person: ${cast.why}`);
    // the door adds the accepted person's own views
    return edit({ prompt: p.prompt, ratio, refs: [], scene, piece,
      character: cast.id });
  }
  if (i === 0) return make({ prompt: p.prompt, ratio, piece });
  if (first.standIn) return { standIn: true, bytes: first.bytes };
  return edit({ prompt: p.prompt, ratio, piece, refs: [{
    label: 'character-frame', bytes: first.bytes }] });
}

// the real door lives beside the loop and the judge
export { falDoor } from './people-door.mjs';
