// Two makes, plus one for each distinct release of a ruling against the
// piece: counted over all its talks, as the makes are.
import test from 'node:test';
import assert from 'node:assert/strict';
import { mostMakes, releasesOn } from './lib/make-count.mjs';
import { PAID_TRIED } from './lib/talk-held.mjs';

const ruling = { kind: 'ruling', text: 'Change it.' };
const release = { kind: 'event', released: true, text: 'Again.' };
const tried = { kind: 'event', text: PAID_TRIED };
const against = (...turns) => ({ stands: false, turns });

test('four releases over two talks buy four', () => {
  const first = against(ruling, release, tried, release, tried);
  assert.equal(mostMakes([first]), 4);
  // the refused take opened the piece's next talk, not yet ruled
  const open = { turns: [release, tried, release] };
  assert.equal(mostMakes([first, open]), 6);
  assert.equal(releasesOn([first, against(ruling, release, tried,
    release)]), 4);
});

test('a release read again before any try is the same one', () => {
  assert.equal(releasesOn([against(ruling, release, release)]), 1);
  assert.equal(releasesOn([against(ruling, release, tried, release)]), 2);
});

test('a release before the first ruling buys nothing', () => {
  assert.equal(releasesOn([{ turns: [release] }, against(release,
    ruling)]), 0);
  assert.equal(releasesOn([{ stands: true, turns: [ruling, release] }]), 0);
});

test('one talk, or none, as a caller has it', () => {
  assert.equal(releasesOn(against(ruling, release)), 1);
  assert.equal(releasesOn(undefined), 0);
});

test('a release that answers a changed file buys nothing more', () => {
  const changed = { kind: 'event', changed: true };
  const talk = (turns) => ({ stands: false, turns: [{ kind: 'ruling' },
    ...turns] });
  const released = { kind: 'event', released: true };
  assert.equal(releasesOn(talk([changed, released])), 0);
  // the next release, with no file held, buys its one as ever
  assert.equal(releasesOn(talk([changed, released,
    { kind: 'event', text: PAID_TRIED },
    released])), releasesOn(talk([released])));
});
