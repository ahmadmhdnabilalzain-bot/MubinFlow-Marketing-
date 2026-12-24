// What only bends or lights a picture stays only over a real one (5bc):
// the mount must hold an <img> of a file of the order.
import test from 'node:test';
import assert from 'node:assert/strict';
import { drawnFaults } from './lib/drawn-objects.mjs';

const lens = (cursor, inner) => ({ id: 'cursor-piece', inner,
  propsText: JSON.stringify({ cursor }) });
const over = (id, inner) => ({ id, inner, propsText: '{}' });
const IMG = '<img src="media/shop.png" alt="The shop">';
const MOUNTS = (inner) => [over('stylise-picture', inner),
  over('distort-feedback', inner), over('stylise-picture', inner),
  lens('liquid-glass', inner), lens('liquid-glass-trail', inner),
  lens('shockwave', inner)];

test('over a real picture of the order, the effect is kept', () => {
  assert.deepEqual(drawnFaults(MOUNTS(IMG), { files: ['media/shop.png'] }),
    []);
});

test('over words alone, or a picture not of the order, it is refused', () => {
  for (const ctx of [[MOUNTS('<p>Words</p>'), ['media/shop.png']],
    [MOUNTS(IMG), []]]) {
    const faults = drawnFaults(ctx[0], { files: ctx[1] });
    assert.equal(faults.length, ctx[0].length);
    for (const f of faults) assert.match(f, /without a real picture/);
  }
});
