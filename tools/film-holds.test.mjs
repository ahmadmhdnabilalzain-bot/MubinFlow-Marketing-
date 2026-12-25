// A still the film means to hold (an end card) is named on its shot, so
// the frame-rate check knows it from a freeze.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { holdsOf, holdFault } from './lib/film-holds.mjs';
import { filmRefusal } from './lib/social-genfilm-plan.mjs';

const film = (hold) => ({ shots: [{ scene: 'a shelf of cups', seconds: 4 },
  { scene: 'the cup on a counter', seconds: 5, ...(hold ? { hold } : {}) }] });

test('a named hold is the end of its shot, in the film\'s time', () => {
  assert.deepEqual(holdsOf(film({ name: 'end card', seconds: 2 }), [4, 9]),
    [{ from: 7, to: 9, name: 'end card' }]);
  assert.deepEqual(holdsOf(film(), [4, 9]), []);
});

test('a hold with no name, or longer than its shot, is refused', () => {
  for (const hold of [{ seconds: 2 }, { name: 'end card' },
    { name: 'end card', seconds: 6 }, { name: '', seconds: 1 }, 'end']) {
    assert.match(holdFault(film(hold).shots[1]), /hold is \{ name/);
    assert.match(filmRefusal(film(hold)).join(), /shot 2: hold is/);
  }
  assert.doesNotMatch(filmRefusal(film({ name: 'end card', seconds: 2 }))
    .join(), /hold/);
});
