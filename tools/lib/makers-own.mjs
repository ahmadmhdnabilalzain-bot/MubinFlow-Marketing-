// What the makers of pictures and films, and their judges, are given of
// the owner's own words: the people rule (4zi) in plain lines, and the
// owner's film and motion-graphics guide of 23 December (5ax), whole.
import fs from 'node:fs';
import path from 'node:path';

export const OWNER_GUIDE = 'docs/briefs/attachments/owner-film-guide.md';

export const PEOPLE_LINES = 'Where a person appears (4zi): one particular '
  + 'person, never a type, with an age, a build, marks of their own and '
  + 'hair as it sits today; worn clothes in a used place, no matching '
  + 'outfits; one moment under way, nobody posing for the camera. Nothing '
  + 'may read as made: no waxy skin, glassy eyes, too-even teeth, cut-out '
  + 'hair edge, fused fingers, light with no source or perfect centring.';

const PEOPLE = new RegExp('^(picture-person|picture-edit|talking-person|'
  + 'film-shot|film-prepare)$');
const FILM = /^(film-(prepare|shot|script)|talking-person|motion-)/;

/** The blocks of a call of these action ids ('judge:' counts too). */
export function ownBlocks(ids, root) {
  const bare = ids.map((id) => id.replace(/^judge:/, ''));
  const out = [];
  if (bare.some((id) => PEOPLE.test(id))) {
    out.push({ files: [], text: PEOPLE_LINES });
  }
  if (bare.some((id) => FILM.test(id))) out.push(ownerGuide(root));
  return out;
}

/** The owner's guide as a block. */
export const ownerGuide = (root) => ({ files: [OWNER_GUIDE],
  text: `### from ${OWNER_GUIDE}\n${
    fs.readFileSync(path.join(root, OWNER_GUIDE), 'utf8').trim()}` });

/** What a maker's page set says of its kind: a video maker's write gets
 * the guide, a picture or video write the people lines. */
export const ownForMaker = (guides, root) => [
  ...(guides.some((f) => /\/(picture|video)-/.test(f)) ? [PEOPLE_LINES] : []),
  ...(guides.some((f) => /\/video-/.test(f))
    ? [ownerGuide(root).text] : [])];
