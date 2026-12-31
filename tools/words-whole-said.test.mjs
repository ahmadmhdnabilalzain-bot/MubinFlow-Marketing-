// Words a client or a seat said are kept whole in the tools: the reading
// of a comment, the profile, a lesson, directions and the plan sheet.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { marketingDossierApproved, marketingEmptyDossier, MarketingDossier,
  MarketingLesson } from '../packages/contract/src/index.ts';
import { fileLessons } from './lib/app-lessons.mjs';
import { sanitise } from './lib/comment-reading.mjs';
import { sheetText } from './lib/plan-sheet.mjs';
import { parseDirections } from './lib/social-directions.mjs';

const long = (head, n = 700) => `${head} ${'and the rest '.repeat(n)}END`;

test('a reading keeps every word the seat wrote', () => {
  const say = long('Use short lines');
  const got = sanitise({ stand_on: say, facts: [long('We open daily')],
    about_piece: [long('The colour')],
    questions: [{ q: long('Which size'), answer: long('The large one') }],
    wishes: [{ say }] });
  for (const x of [got.standOn, got.facts[0], got.aboutPiece[0],
    got.questions[0].q, got.questions[0].answer, got.wishes[0].say]) {
    assert.ok(x.endsWith('END'), x.slice(-40));
  }
});

test('the profile keeps an approved piece whole', () => {
  const say = long('The concept');
  const at = '2026-12-20T10:00:00Z';
  const d = marketingDossierApproved(marketingEmptyDossier('a-client'),
    { id: 'p1', service: 'website', order: 'J1', say, at,
      seat: 'account-manager' });
  assert.equal(MarketingDossier.parse(d).approved[0].say, say);
});

test('a lesson keeps the comment it came from whole', async () => {
  const kept = new Map();
  const records = { list: async () => [], get: async () => null,
    put: async (_c, id, row) => { kept.set(id, row); } };
  const comment = long('Never hide the price', 40);
  await fileLessons(records, [{ judge: 'idea-check', ground: 'taste',
    rule: 'Do show the price on the first screen.', what: 'w',
    missed: 'm' }], { client: 'a-client', service: 'website', comment,
    terms: [], at: '2026-12-20T10:00:00Z', order: 'J1' });
  const [row] = [...kept.values()];
  assert.ok(MarketingLesson.parse(row.lesson).evidence.endsWith('END'));
});

test('directions and the plan sheet carry the words whole', () => {
  const o = (h) => ({ say: long(h, 30), why: long(`why ${h}`, 30) });
  const got = parseDirections(JSON.stringify({ pick: 1, options: [
    o('Harbour lights'), o('Kitchen mornings'), o('Desert roads')] }));
  assert.ok(got.options.every((x) => x.say.endsWith('END')
    && x.why.endsWith('END')));
  const text = sheetText({ rows: [{ shot: 1, says: long('A boat', 20),
    plan: { scene: long('A quay', 20), line: long('Welcome', 20) },
    status: 'made', measure: { length: { made: 4, asked: 4 } } }] });
  assert.equal(text.match(/END/g).length, 3);
});
