// LEDGER 4og: a picture that does not show the business named in the
// copy fails the piece. Planted fault: a dental picture on a tea-house
// post must come back "no"; with the answer flipped to "yes" the
// misfit check below would not fire, and the test fails.
import './lib/open-hold-for-tests.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  fitTask, misfits, parseFit, pictureFit,
} from './lib/picture-fit.mjs';

const seat = (table) => async (task, file) => table[file];

test('the question names the business and the copy', () => {
  const t = fitTask('Majlis Tea House', 'Afternoon tea');
  assert.match(t, /Majlis Tea House/);
  assert.match(t, /Afternoon tea/);
});

test('a yes and a no are read with their reason', () => {
  assert.deepEqual(parseFit('FIT: yes\nREASON: a tea glass'),
    { fits: true, reason: 'a tea glass' });
  assert.equal(parseFit('FIT: no\nREASON: a smile').fits, false);
  assert.throws(() => parseFit('maybe'), /unreadable/);
});

test('a dental picture on a tea-house post is a misfit', async () => {
  const rows = await pictureFit({ business: 'Majlis Tea House',
    copy: 'Afternoon tea, the slow way',
    files: ['tea.jpg', 'dental.jpg'],
    ask: seat({ 'tea.jpg': 'FIT: yes\nREASON: tea pouring',
      'dental.jpg': 'FIT: no\nREASON: a smile in a hand mirror' }) });
  assert.deepEqual(misfits(rows),
    ['dental.jpg: a smile in a hand mirror']);
});

test('no business or no copy is an error, not a pass', async () => {
  await assert.rejects(pictureFit({ business: '', copy: 'x',
    files: ['a.jpg'], ask: seat({}) }), /needs the business/);
});
