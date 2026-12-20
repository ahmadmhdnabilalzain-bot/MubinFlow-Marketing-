import assert from 'node:assert/strict';
import test from 'node:test';
import { cafeSheet } from './lib/logo-fixture.mjs';
import { LINES, MIN_LINE, stampFiles } from './lib/logo-stamp.mjs';

test('no line of a stamp is thinner than 1.5% of its width', () => {
  for (const [k, w] of [['round', LINES.round.inner],
    ['round', LINES.round.outer], ['rect', LINES.rect.frame]]) {
    assert.ok(w / LINES[k].size >= MIN_LINE, `${k} ${w}`);
  }
});
test('the four stamps are made, each in its own ink', () => {
  const f = stampFiles(cafeSheet());
  assert.deepEqual(f.map((x) => x.path).sort(), [
    'stamp/stamp-rect-black.svg', 'stamp/stamp-rect-blue.svg',
    'stamp/stamp-round-black.svg', 'stamp/stamp-round-blue.svg']);
  assert.match(String(f[0].bytes), /#1d3f8f/);
  assert.match(String(f[1].bytes), /#111111/);
});
test('no stamp without a cleared wording and a confirmed licence', () => {
  const s = cafeSheet(); s.wordingCleared = false;
  assert.throws(() => stampFiles(s), /not cleared/);
  const t = cafeSheet(); t.licence.number.status = 'to-confirm';
  assert.throws(() => stampFiles(t), /not confirmed/);
});
