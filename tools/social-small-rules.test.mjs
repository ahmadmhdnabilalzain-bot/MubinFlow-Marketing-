// Small rules of the social order: one rule for a cast age, the Dubai
// day, and the client's file ids told to the writer who checks an edit.
import './lib/ts-load.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const { castable, castAge } = await import('./lib/people-age.mjs');
const { designFaults } = await import('./lib/social-design-spec.mjs');
const { dubaiDay } = await import('./lib/social-order-text.mjs');
const { socialSeams } = await import('./lib/social-order-seams.mjs');
const { standInArabic } = await import('./lib/social-arabic.mjs');

test('the design and the casting take the same ages', async () => {
  for (const age of [20, 21, 101, 30.5]) {
    const cast = () => castAge({ age });
    if (castable(age)) assert.equal(cast(), age);
    else assert.throws(cast, /age/);
    const faults = (await designFaults({ copy: { en: { headline: 'x' } },
      people: { age } }, { languages: ['en'] })).filter((x) =>
      /people\.age/.test(x));
    assert.equal(faults.length, castable(age) ? 0 : 1, `${age}`);
  }
});

test('a day is the Dubai day', () => {
  assert.equal(dubaiDay(Date.parse('2026-12-23T21:30:00Z')),
    '2026-12-24');
});

test('the writer checking an edited script is told the client\'s files',
  async () => {
    const base = fs.mkdtempSync(path.join(os.tmpdir(), 'ids-'));
    const told = [];
    const reel = { kind: 'reel', platform: 'instagram', day: '2026-12-24',
      picture: 'A counter', caption: { en: 'Coffee by nine.' },
      motion: { family: 'type-in-motion', component: 'headline', props: {
        text: { text: 'Coffee by nine.', lang: 'en' }, y: 0.4 } } };
    const seams = socialSeams({ arabicGate: standInArabic, base,
      platform: 'instagram', jobsRoot: path.join(base, 'jobs'), job: 'ids',
      catalogue: 'CAT', motion: { refusal: async () => [] },
      filesOf: async () => ({ 'logo-9': { id: 'logo-9', kind: 'clip',
        name: 'a.mp4' } }),
      agents: { write: async () => [reel], repair: async (_b, p) => p,
        revise: async (_b, p, _r, cat) => { told.push(cat); return p; } },
      briefOf: async () => ({ business: 'K', sector: 'cafe',
        goals: 'reach', tone: 'warm' }) });
    const p = (await seams.makePlan('c', 'o1', 1,
      '2026-12-21T08:00:00Z')).pieces[0];
    await seams.checkScript('c', 'o1', p, 'Make it warmer.');
    assert.match(String(told.at(-1)), /logo-9/);
  });

test('a words-only change on a two-language piece takes both', async () => {
  const { reworded } = await import('./lib/social-direct.mjs');
  const w = { design: { copy: { en: { headline: 'Fresh bread' },
    ar: { headline: 'خبز طازج' } }, slides: [{ en: { body: 'a' },
    ar: { body: 'ب' } }] } };
  assert.throws(() => reworded(w, { cover: { headline: 'Warm bread' } }),
    /both/);
  assert.throws(() => reworded(w, { slides: { 2: { body: 'b' } } }),
    /both/);
  const got = reworded(w, { cover: { headline: 'Warm bread' },
    ar: { cover: { headline: 'خبز دافئ' } } });
  assert.equal(got.design.copy.ar.headline, 'خبز دافئ');
  assert.equal(got.design.copy.en.headline, 'Warm bread');
  assert.equal(got.design.slides[0].ar.body, 'ب');
});
