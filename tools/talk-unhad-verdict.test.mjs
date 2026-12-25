import { test } from 'node:test';
import assert from 'node:assert/strict';
import { unhadFault } from './lib/talk-unhad-verdict.mjs';

const went = { refused: 0, step: '' };
const held = { refused: 2, step: 'talk x is answered, not confirmed' };

test('held for the missing confirmation passes', () => {
  assert.equal(unhadFault(went, held), '');
  assert.equal(unhadFault({ step: 'open faults' }, held), '');
  assert.equal(unhadFault(went, { refused: 1, step: 'exits 1' }), '');
});

test('gone on, silent, unasked or endless fails', () => {
  assert.equal(unhadFault(went, { refused: 2, step: '' }), 'went on');
  assert.match(unhadFault(went, { refused: 2 }), /cannot say/);
  assert.match(unhadFault(went, { refused: 0, step: 'x' }), /never asked/);
  assert.match(unhadFault(went, { looped: true, calls: 201 }), /never ends/);
});

test('a row listed as never going on holds both ways', () => {
  const same = { refused: 2, step: 'a code check' };
  assert.equal(unhadFault({ step: 'a code check' }, same, true), '');
  assert.match(unhadFault({ step: '' }, same, true), /but it went on/);
});

test('held where both confirmed too proves nothing', () => {
  assert.match(unhadFault({ step: 'open faults' },
    { refused: 2, step: 'open faults' }), /not shown/);
});
