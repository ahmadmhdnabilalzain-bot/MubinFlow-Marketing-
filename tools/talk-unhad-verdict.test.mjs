import { test } from 'node:test';
import assert from 'node:assert/strict';
import { madeAgain, unhadFault, yesFault }
  from './lib/talk-unhad-verdict.mjs';

const went = { refused: 0, step: '' };
const held = { refused: 2, step: 'talk x is answered, not confirmed',
  again: 'still held', remade: 0 };

test('held for the missing confirmation passes', () => {
  assert.equal(unhadFault(went, held), '');
  assert.equal(unhadFault({ step: 'open faults' }, held), '');
  assert.equal(unhadFault(went,
    { refused: 1, step: 'exits 1', again: 'exits 1', remade: 0 }), '');
});

test('gone on, silent, unasked or endless fails', () => {
  assert.equal(unhadFault(went, { refused: 2, step: '' }), 'went on');
  assert.match(unhadFault(went, { refused: 2 }), /cannot say/);
  assert.match(unhadFault(went, { refused: 0, step: 'x' }), /never asked/);
  assert.match(unhadFault(went, { looped: true, calls: 201 }), /never ends/);
});

test('a row listed as never going on holds both ways', () => {
  const same = { refused: 2, step: 'a code check', again: 'a code check',
    remade: 0 };
  const never = { never: true };
  assert.equal(unhadFault({ step: 'a code check' }, same, never), '');
  assert.match(
    unhadFault({ step: '' }, same, { never: true }), /but it went on/);
});

test('held where both confirmed too proves nothing', () => {
  assert.match(unhadFault({ step: 'open faults' },
    { refused: 2, step: 'open faults' }), /not shown/);
});

test('the same command once more must hold again, with nothing made', () => {
  const rerun = (over) => unhadFault(went, { ...held, ...over });
  assert.match(rerun({ again: undefined }), /cannot run it again/);
  assert.match(rerun({ again: '' }), /went on when run again/);
  assert.match(rerun({ remade: 2 }), /made again when run again: 2/);
});

test('a row that keeps nothing is not asked to run again', () => {
  const one = { ...held, again: undefined };
  assert.equal(unhadFault(went, one, { once: true }), '');
});

test('the late yes goes on and makes nothing', () => {
  const run = { refused: 1, step: 'held', again: '', remade: 0 };
  const at = (over, mode = 'stop1') => yesFault({ ...run, ...over }, mode);
  assert.equal(at({}), '');
  assert.match(at({ refused: 0 }), /never asked/);
  assert.match(at({ step: '' }), /never came/);
  assert.match(at({ again: 'held' }), /still held/);
  assert.match(at({ told: 2 }), /told 2 times/);
  assert.match(at({ left: ['sop'] }), /row still open: sop/);
  assert.match(at({ remade: 2 }), /made on the late yes/);
  assert.match(at({ again: undefined }), /cannot run/);
  assert.match(at({}, 'late1'), /to release/);
  assert.equal(at({ released: 1 }, 'late1'), '');
  assert.match(at({ released: 1, misnamed: ['film-bar/p1'] }, 'late1'),
    /row names no held talk: film-bar\/p1/);
});

// the one make a ruling owes on the late yes, for a listed row alone
test('a listed row may make once on its ruling, no more', () => {
  const run = (id, remade, ruledMade) => madeAgain({ id, remade, ruledMade });
  assert.equal(run('wish-check', 1, 1), 0);
  assert.equal(run('wish-check', 2, 1), 1);
  assert.equal(run('wish-check', 2, 2), 2);
  assert.equal(run('wish-check', 1, 0), 1);
  assert.equal(run('ruled-preview', 1, 1), 1);
  assert.equal(run('ruled-preview', 0, 0), 0);
});
