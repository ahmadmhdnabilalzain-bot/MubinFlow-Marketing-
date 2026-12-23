// 4zd: what no filed line proves never reaches a client, our own drafts
// are no proof, and no check can be stalled by a long text.
import './lib/ts-load.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { memoryRecords }
  from '../packages/worker-service/src/records.ts';
import { textClaims, withoutClaims } from './lib/social-claims.mjs';
import { positionedBrief, shaped } from './lib/social-buyer-profile.mjs';
import { OURS } from './lib/client-dossier-positioning.mjs';
import { listFaults } from './lib/social-piece-faults.mjs';
import { safe } from './lib/social-safe.mjs';

const brief = { business: 'Rafi Motors', sector: 'car repair in Ajman',
  offer: 'Car repair' };
const drafted = () => positionedBrief({ records: memoryRecords(),
  client: 'rafi', order: 'o1', brief,
  draft: async ({ missing }) => shaped({ buyer: 'Drivers in Ajman',
    today: ['They wait 3 days'], cost: ['No car'],
    difference: ['The best in town, done in 2 hours'] }, missing) });

test('a line we drafted is no proof of a figure or a rank', async () => {
  const b = await drafted();
  assert.equal(b.positioning.difference[0].source, OURS);
  const got = textClaims('The best in town. Done in 2 hours.',
    b.positioning, b).join();
  assert.match(got, /"2"[\s\S]*the best/i);
});

test('the figures and ranks of the brief, in both languages', () => {
  const p = { difference: [{ say: 'One workshop', source: 'brief' }] };
  for (const t of ['Trusted by 500 families.', 'Saves you 10 hours.',
    'The best in town.', 'النظام الوحيد والأفضل', 'أكثر من ٣٠٠ عميل']) {
    assert.ok(textClaims(t, p, brief).length, t);
  }
  assert.deepEqual(textClaims('Bring the car in today.', p, brief), []);
});

test('a text that is only a claim is left empty, never put back', () => {
  const out = withoutClaims({ caption: { en: 'The best in town.' },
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
  const got = safe(piece('Brakes that bite', 'Bring it in. The best in '
    + 'town.'), brief, { langs: ['en'] });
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
