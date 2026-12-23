// The order's design direction: one of three, which chooses every block's
// composition, the material's studio and the heading typefaces. The
// design seat names it; when it does not, it is read from the words of
// the picked concept. Never at random: an order draws the same site twice.
import crypto from 'node:crypto';

export const DIRECTIONS = ['precision', 'editorial', 'cinematic'];

export const DIRECTION_RULE = '"direction": "precision" (exact, a '
  + 'product grid, one sans-serif), "editorial" (a magazine: serif '
  + 'headings, large pictures, ruled lines) or "cinematic" (a dark stage, '
  + 'full-width pictures, wide headings), whichever the concept is.';

const words = (...w) => new RegExp(w.join('|'), 'gi');
const WORDS = {
  editorial: words('editorial', 'magazine', 'serif', 'warm', 'craft',
    'paper', 'heritage', 'calm', 'quiet', 'boutique', 'elegan', 'natural'),
  cinematic: words('cinema', 'dark', 'night', 'bold', 'dramatic', 'glow',
    'neon', 'immersive', 'stage', 'luxur', 'premium', 'motion', 'energ'),
  precision: words('precis', 'clean', 'minimal', 'grid', 'technical',
    'clear', 'crisp', 'system', 'data', 'modern', 'sharp', 'engineer'),
};

export function directionOf(concept = {}, system = {}) {
  if (DIRECTIONS.includes(system.direction)) return system.direction;
  const said = [concept.lookAndFeel, concept.heroTreatment,
    concept.centralIdea].join(' ');
  const score = DIRECTIONS.map((d) => (said.match(WORDS[d]) ?? []).length);
  const top = Math.max(...score);
  if (top > 0) {
    // a tie is settled by the concept itself, not by the list's order
    const tied = DIRECTIONS.filter((d, i) => score[i] === top);
    return tied[hashOf(said) % tied.length];
  }
  return DIRECTIONS[hashOf(said) % DIRECTIONS.length];
}

const hashOf = (t) => crypto.createHash('sha256').update(t).digest()[0];
