// LEDGER 5cd: the card names four moments, the builder gets all four
// whole, and a build that lacks one is refused with its name.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { cardMomentFaults, momentFaults, MOMENTS }
  from './lib/opening-moments.mjs';
import { momentsFor, MOMENTS_DOC } from './lib/opening-look.mjs';

const one = { does: 'the frame tilts a little', phone: 'a tap tilts it too',
  reduced: 'it stays still', figure: '2 s' };
const all = Object.fromEntries(MOMENTS.map((m) => [m, one]));

test('planted: a card that leaves a moment unnamed is told which', () => {
  const full = ['Arrival:', 'Pointer:', 'Hover:', 'Press:']
    .map((l) => `${l} 2 s, phone same.`).join(' ');
  assert.deepEqual(cardMomentFaults(full), []);
  assert.match(cardMomentFaults(full.replace('Press:', '')).join(), /Press/);
});

test('planted: a missing moment or a figure left out is named', () => {
  assert.deepEqual(momentFaults(all), []);
  const { press, ...three } = all;
  assert.match(momentFaults(three).join(), /"on press" moment is miss/);
  assert.match(momentFaults({ ...all, press: { ...press, figure: 'soon' } })
    .join(), /on press.*no figure/);
});

test('nothing moves stands only with its reason', () => {
  assert.match(momentFaults({ ...all, pointer: { nothing: true } })
    .join(), /say why/);
  assert.deepEqual(momentFaults({ ...all, pointer: { nothing: true,
    reason: 'a phone-first page with no pointer to follow' } }), []);
});

test('planted: a build whose filed moments lack one is refused',
  async (t) => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'moments-'));
    t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
    const at = path.join(dir, MOMENTS_DOC);
    fs.mkdirSync(path.dirname(at), { recursive: true });
    const { press: gone, ...three } = all;
    fs.writeFileSync(at, JSON.stringify({ moments: three }));
    const got = await momentsFor({ order: {}, file: path.join(dir, 'o.json') },
      { live: true, momentsAsk: async () => assert.fail('asked') }, 'build');
    assert.ok(gone);
    assert.match(got.refusal.message, /"on press" moment is missing/);
  });

test('4px: the moments call carries the one order context', async (t) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'moments-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const intake = path.join(dir, 'signed-intake.json');
  fs.writeFileSync(intake, JSON.stringify({ brief: { Scope: 'Brief X.' },
    deliverables: { list: ['Home page deliverable.'] } }));
  let asked = '';
  await momentsFor({ order: { intake: { kind: 'chat', file: intake },
    records: [] }, file: path.join(dir, 'o.json') }, { live: true,
    momentsAsk: async (x) => {
      asked = x.task;
      return { text: JSON.stringify({ moments: all }), costUsd: 0 };
    } }, 'build');
  assert.match(asked, /Home page deliverable/);
});
