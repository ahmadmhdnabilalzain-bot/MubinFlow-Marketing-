// LEDGER 5cd: the card names four moments, the builder gets all four
// whole, and a build that lacks one is refused with its name.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { cardMomentFaults, cardStudyFaults, momentFaults, MOMENTS }
  from './lib/opening-moments.mjs';
import { holds } from './lib/study-lines.mjs';
import { momentsFor, TAKEN_DOC } from './lib/studies-choice.mjs';

const one = { does: 'the frame tilts a little', phone: 'a tap tilts it too',
  reduced: 'it stays still', study: 's', figure: '2 s' };
const all = Object.fromEntries(MOMENTS.map((m) => [m, one]));
const has = (study, figure) => study === 's' && figure === '2 s';

test('planted: a card that leaves a moment unnamed is told which', () => {
  const full = ['Arrival:', 'Pointer:', 'Hover:', 'Press:']
    .map((l) => `${l} 2 s, phone same.`).join(' ');
  assert.deepEqual(cardMomentFaults(full), []);
  assert.match(cardMomentFaults(full.replace('Press:', '')).join(), /Press/);
});

test('planted: a missing moment or a false figure is named', () => {
  assert.deepEqual(momentFaults(all, has), []);
  const { press, ...three } = all;
  assert.match(momentFaults(three, has).join(), /"on press" moment is miss/);
  assert.match(momentFaults({ ...all, press: { ...press, figure: '9 s' } },
    has).join(), /on press.*not a figure/);
});

test('nothing moves stands only with its reason', () => {
  assert.match(momentFaults({ ...all, pointer: { nothing: true } }, has)
    .join(), /say why/);
  assert.deepEqual(momentFaults({ ...all, pointer: { nothing: true,
    reason: 'a phone-first page with no pointer to follow' } }, has), []);
});

test('planted: a build whose filed moments lack one is refused',
  async (t) => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'moments-'));
    t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
    const at = path.join(dir, TAKEN_DOC);
    fs.mkdirSync(path.dirname(at), { recursive: true });
    const { press: gone, ...three } = all;
    fs.writeFileSync(at, JSON.stringify({ moments: three }));
    const got = await momentsFor({ order: {}, file: path.join(dir, 'o.json') },
      { live: true, studiesAsk: async () => assert.fail('asked') }, 'build');
    assert.ok(gone);
    assert.match(got.refusal.message, /"on press" moment is missing/);
  });

test('planted: a card with an unfiled study or a false figure', () => {
  const studies = new Map([['s', 'a fade of 2 s']]);
  const card = { from: 's: a slow fade', motion: 'Arrival: 2 s' };
  assert.deepEqual(cardStudyFaults(card, studies, holds), []);
  assert.match(cardStudyFaults({ ...card, from: 'x: y' }, studies, holds)
    .join(), /no filed study/);
  assert.match(cardStudyFaults({ ...card, motion: '7 s' }, studies, holds)
    .join(), /"7" is not in the study/);
});
