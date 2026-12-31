// Whether a point of a message says anything to act on, by the one list
// (org/talk-content.json). Tools and the contract package both read it
// here; it imports the list alone, as the web app bundles it.
import DATA from '../../org/talk-content.json' with { type: 'json' };

/** How often a seat is asked for what can be taken, in all. H's ASKS in
 * the contract takes this constant's place once it is joined. */
export const ASKINGS = 3;

/** What every ask of a seat's words says. */
export const FULL = 'Give everything the other needs to do the work: each '
  + 'point, in full.';

const bare = (v) => v.trim().toLowerCase().replace(/[.!]+$/, '');

/** Words, and none of the stand-ins for none. */
export const said = (v) => typeof v === 'string'
  && !DATA.empty.words.includes(bare(v));

const WISHES = new Set(DATA.wishes.words);
/** True where a value says nothing to act on: empty, or a wish alone. */
export const hollow = (v) => !said(v)
  || (bare(v).match(/[\p{L}\p{N}]+/gu) ?? []).every((w) => WISHES.has(w));
