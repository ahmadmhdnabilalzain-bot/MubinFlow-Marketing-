// 4zd: what no filed line proves never reaches a client, our own drafts
// are no proof, and no check can be stalled by a long text.
import './lib/ts-load.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { memoryRecords }
  from '../packages/worker-service/src/records.ts';
import { rankHits, textClaims, withoutClaims }
  from './lib/social-claims.mjs';
import { positionedBrief, shaped } from './lib/social-buyer-profile.mjs';
import { OURS } from './lib/client-dossier-positioning.mjs';
import { listFaults } from './lib/social-piece-faults.mjs';
import { safe } from './lib/social-safe.mjs';
import { claimFaults } from './lib/social-positioning.mjs';

const brief = { languages: ['en'],
    business: 'Rafi Motors', sector: 'car repair in Ajman',
  offer: 'Car repair' };
const drafted = () => positionedBrief({ records: memoryRecords(),
  client: 'rafi', order: 'o1', brief,
  draft: async ({ missing }) => shaped({ buyer: 'Drivers in Ajman',
    today: ['They wait 3 days'], cost: ['No car'],
    difference: ['The best in town, done in 2 hours'] }, missing) });

test('a line we drafted is no proof of a figure or a rank', async () => {
  const b = await drafted();
  assert.equal(b.positioning.difference[0].source, OURS);
  const text = 'The best in town. Done in 2 hours.';
  assert.match(textClaims(text, b.positioning, b).join(), /"2"/);
  assert.match(rankHits(text).join(), /the best/i); // a note, 5br
});

test('the figures and ranks of the brief, in both languages', () => {
  const p = { difference: [{ say: 'One workshop', source: 'brief' }] };
  for (const t of ['Trusted by 500 families.', 'Saves you 10 hours.',
    'أكثر من ٣٠٠ عميل']) {
    assert.ok(textClaims(t, p, brief).length, t);
  }
  // a rank is a matter of meaning: noted to the reader, not cut (5br)
  for (const t of ['The best in town.', 'النظام الوحيد والأفضل']) {
    assert.ok(rankHits(t).length, t);
    assert.deepEqual(textClaims(t, p, brief), []);
  }
  assert.deepEqual(textClaims('Bring the car in today.', p, brief), []);
});

test('a text that is only a claim is left empty, never put back', () => {
  const out = withoutClaims({ caption: { en: 'Done in 2 hours.' },
    design: { copy: { en: { headline: 'Saves you 10 hours' } } } }, {},
  brief);
  assert.equal(out.caption.en, '');
  assert.equal(out.design.copy.en.headline, '');
});

const piece = (headline, caption, more = {}) => ({ kind: 'post',
  picture: 'A car on a lift', campaign: { things: [] },
  caption: { en: caption }, design: { copy: { en: { headline } } },
  ...more });

test('the offending sentence goes; the rest stands', () => {
  const got = safe(piece('Brakes that bite', 'Bring it in. Done in 2 '
    + 'hours.'), brief, { langs: ['en'] });
  assert.equal(got.way, 'sentences removed');
  assert.equal(got.w.caption.en, 'Bring it in.');
});

test('a text that cannot be saved becomes a plain one from filed facts',
  () => {
    for (const w of [piece('The best in town', 'Saves 10 hours.'),
      piece('Come in', 'Call us.', { picture: 'A cartoon mascot waves' })]) {
      const got = safe(w, brief, { langs: ['en', 'ar'],
        things: ['cartoon mascot'] });
      assert.equal(got.way, 'plain from filed facts');
      assert.equal(got.w.design.copy.en.headline, 'Rafi Motors');
      assert.match(got.w.caption.ar, /Rafi Motors/);
      assert.deepEqual(textClaims(JSON.stringify(got.w.caption), {}, brief),
        []);
      assert.doesNotMatch(got.w.picture, /mascot/);
    }
  });

test('a long text stalls no check', () => {
  const long = ['كلمة '.repeat(4000), 'word '.repeat(4000),
    'a'.repeat(20000), 'ا، '.repeat(7000), 'a, '.repeat(7000),
    '\n'.repeat(20000), '1,'.repeat(10000)];
  for (const t of long) {
    const from = performance.now();
    listFaults({ caption: { en: t, ar: t } });
    textClaims(t, {}, brief);
    assert.ok(performance.now() - from < 100, `${t.slice(0, 8)}: ${
      performance.now() - from} ms`);
  }
});

test('a list said twice is caught in Arabic as in English', () => {
  const ar = 'الفرامل، الزيت، الإطارات والمكيف';
  assert.equal(listFaults({ caption: { ar }, design: { copy: { ar: {
    body: ar } } } }).length, 1);
  const en = 'brakes, oil, tyres and cooling';
  assert.equal(listFaults({ caption: { en }, design: { copy: { en: {
    body: en } } } }).length, 1);
});

const reelOf = (more) => ({ kind: 'reel', day: '2026-12-24',
  picture: 'A car on a lift', caption: { en: 'Bring it in.' }, ...more });
const motion = (props) => ({ family: 'type-in-motion',
  component: 'headline', props });

test('a figure a viewer meets in any film word is read', () => {
  const films = [
    reelOf({ motion: motion({ from: 0, to: 500 }) }),
    reelOf({ film: { shots: [{ scene: 'A bay', line: 'Come in.',
      text: 'Ready in 2 hours' }] } }),
    reelOf({ adScript: { cta: { say: 'Call us.' },
      body: [{ say: 'Fixed in 2 hours.' }] } }),
    reelOf({ adScript: { hooks: { H1: { say: 'Hi.',
      onScreen: '500 cars' } } } })];
  for (const w of films) {
    assert.ok(claimFaults(w, undefined, brief).length, JSON.stringify(w));
  }
});

test('ids, timings and picture notes of a script are no claim', () => {
  const w = reelOf({ adScript: { concept: { format: 'reel, 24 s' },
    person: { thisWeek: 'waited 3 days' }, firstFrame: 'A clock at 8:52',
    proofRefs: [{ id: 'P1', file: 'proof/a.csv' }],
    versions: { name: 'x-V1' }, lead: [{ id: 'e1', scene: 'sc1',
      proof: 'P1', t0: 0, t1: 4, say: 'Come in.', picture: 'Bay 2' }] } });
  assert.deepEqual(claimFaults(w, undefined, brief), []);
});

test('a reel loses the unfiled figure and stays a video', () => {
  const w = reelOf({ film: { shots: [{ scene: 'A bay',
    line: 'Bring it in. Fixed in 2 hours.', text: 'Come in' }] },
  adScript: { proofRefs: [{ id: 'P1' }], body: [{ id: 'b1', proof: 'P1',
    say: 'Come in. 500 cars fixed.' }] } });
  const got = safe(w, brief, { langs: ['en'] });
  assert.equal(got.way, 'sentences removed');
  assert.equal(got.w.kind, 'reel');
  assert.equal(got.w.film.shots[0].line, 'Bring it in.');
  assert.deepEqual(got.w.adScript.body[0], { id: 'b1', proof: 'P1',
    say: 'Come in.' });
  assert.equal(got.w.adScript.proofRefs[0].id, 'P1');
});

test('a reel that cannot lose the figure is held, never a static post',
  () => {
    for (const w of [
      reelOf({ motion: motion({ from: 0, to: 500 }) }),
      reelOf({ film: { shots: [{ scene: 'A bay',
        line: 'Fixed in 2 hours.' }] } }),
      { ...reelOf({ motion: motion({ text: 'Come in' }) }), kind: 'story',
        caption: { en: 'Saves 10 hours.' } }]) {
      const got = safe(w, brief, { langs: ['en'] });
      assert.equal(got.way, 'held', JSON.stringify(w));
      assert.equal(got.w.kind, w.kind);
      assert.match(got.faults.join(), /figure/);
    }
  });
