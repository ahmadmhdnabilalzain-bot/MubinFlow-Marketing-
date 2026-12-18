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

// LEDGER 4og: effects-beat and the app-screen judge ask before scoring.
import { effectFit } from './effects-beat.mjs';
import { FIT_KINDS, parseArgs as floorAllArgs } from './floor-all.mjs';

const cfg = { fit: { business: 'Majlis Tea House',
  copy: 'Afternoon tea, the slow way' } };
const pair = { effect: 'orb', rival: 'horizonx', piece: 'p' };

test('effects-beat: a picture that does not fit fails the pair', async () => {
  const asked = [];
  const ask = async (task, n) => {
    asked.push(task);
    return n === 'dental.png' ? 'FIT: no\nREASON: a smile in a mirror'
      : 'FIT: yes\nREASON: tea pouring';
  };
  const bad = await effectFit({ pair, cfg, names: ['tea.png',
    'dental.png'], ask });
  assert.deepEqual(bad.lines, ['dental.png: a smile in a mirror']);
  assert.match(asked[0], /Majlis Tea House/);
  const good = await effectFit({ pair, cfg, names: ['tea.png'], ask });
  assert.deepEqual(good.lines, []);
  // a pair may carry its own business and copy
  await effectFit({ pair: { ...pair, business: 'Noor Dental',
    copy: 'Smile' }, cfg, names: ['a.png'], ask });
  assert.match(asked.at(-1), /Noor Dental/);
});

test('effects-beat: no business or copy is an error, not a pass', async () => {
  await assert.rejects(effectFit({ pair, cfg: {}, names: ['a.png'],
    ask: async () => 'FIT: yes\nREASON: x' }), /needs the business/);
});

test('the app-screen judge asks about the picture, an effect does not',
  () => {
    assert.ok(FIT_KINDS.includes('app-screen'));
    assert.ok(!FIT_KINDS.includes('effect'));
    assert.throws(() => floorAllArgs(['--kind', 'app-screen', '--job', 'J',
      '--subject', 's', '--out', 'o', '--ours', 'a.png', '--piece', 'p',
      '--brief', 'b']), /--business and --copy are required/);
  });

test('effects-beat asks about fit before it scores a pair', async () => {
  const fs = await import('node:fs');
  const src = fs.readFileSync(new URL('./effects-beat.mjs',
    import.meta.url), 'utf8');
  const asked = src.indexOf('await effectFit(');
  const scored = src.indexOf('await m.marketingEffectPairJudge(');
  assert.ok(asked > 0 && scored > asked, 'effectFit comes before scoring');
  assert.match(src.slice(asked, scored), /continue;/);
});
