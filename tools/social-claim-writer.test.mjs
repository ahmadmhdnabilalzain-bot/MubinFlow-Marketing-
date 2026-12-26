// 4zd: a piece whose words nothing proves goes back to its writer with
// the finding. Code writes no words of its own; a writer that cannot
// mend it leaves the piece held for our team. No model, nothing paid.
import './lib/ts-load.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { tempDir } from './lib/cards-test-kit.mjs';
import { keepingDoors } from './lib/social-order-keep.mjs';

const brief = { languages: ['en'], business: 'Rafi Motors',
  sector: 'car repair in Ajman', offer: 'Car repair' };
const piece = (headline, caption) => ({ kind: 'post', seat: 'copywriter',
  day: '2026-12-24', picture: 'A car on a lift',
  campaign: { things: [] }, caption: { en: caption },
  design: { copy: { en: { headline } } } });
const BAD = () => piece('The best in town', 'Saves 10 hours.');

function doors(answers) {
  const asked = [];
  const root = tempDir('claim-writer-');
  const k = keepingDoors({ jobsRoot: root, jobOf: () => 'INT-claim',
    dir: () => root, filed: () => {}, written: () => ({}),
    briefOf: async () => brief, langsOf: async () => ['en'],
    gated: async (_c, _o, w) => w, catalogue: null,
    door: (_step, _role, _c, _o, run) => run(),
    agents: { repair: async (_b, was, why) => {
      asked.push({ was, why });
      return answers.shift()();
    } } });
  return { k, asked };
}

test('the finding goes back to the writer, whose words are kept',
  async () => {
    const good = piece('Brakes that bite', 'Bring it in.');
    const { k, asked } = doors([() => structuredClone(good)]);
    const w = BAD();
    await k.held('rafi', 'o1', 'p1', w);
    assert.equal(asked.length, 1);
    assert.match(asked[0].why.join(), /"10"/);
    assert.equal(w.seat, 'copywriter');
    assert.equal(w.caption.en, 'Bring it in.');
    assert.match(w.left.join(), /"10".*written again/);
  });

test('a writer that cannot mend it leaves the piece held', async () => {
  const { k, asked } = doors([BAD, BAD]);
  const w = BAD();
  await assert.rejects(k.held('rafi', 'o1', 'p1', w),
    /p1: .*held for our team.*"10"/);
  assert.equal(asked.length, 2);
  assert.equal(w.caption.en, 'Saves 10 hours.');
});
