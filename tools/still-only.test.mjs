// Ruling on the full concept: live 3D with real screens is pictured by
// the opening's still, never redrawn by a maker.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { stillOnly } from './lib/still-only.mjs';
import { passedReview, scoreOf } from './lib/make-rules.mjs';
import { HERO_MAX, withCardWords } from './lib/concept-card-lines.mjs';

const order = { screenAssets: [{ id: 'a' }, { id: 'b' }] };

test('only live 3D with every screen on file waits for the still', () => {
  const live = { depth: 'live-3d', screenIds: ['a', 'b'] };
  assert.equal(stillOnly(live, order), true);
  assert.equal(stillOnly({ ...live, depth: 'flat' }, order), false);
  assert.equal(stillOnly({ ...live, screenIds: ['a', 'x'] }, order), false);
  assert.equal(stillOnly({ ...live, screenIds: [] }, order), false);
});

test('an approval counts only with a score of 90 or more', () => {
  const said = (s) => `VERDICT: approved\n${s}Reasons.`;
  assert.equal(passedReview(said('SCORE: 90/100\n')), true);
  assert.equal(passedReview(said('SCORE: 89/100\n')), false);
  assert.equal(passedReview(said('')), false);
  assert.equal(scoreOf(said('SCORE: 250/100\n')), null);
  assert.equal(passedReview('VERDICT: changes-asked\nSCORE: 95/100'), false);
});

test('a hero text is never cut to fit our label', () => {
  const long = `${'word '.repeat(HERO_MAX / 5)}end.`;
  const out = withCardWords(long, { demo: true });
  assert.ok(out.startsWith(long));
  assert.ok(out.length > HERO_MAX);
});
