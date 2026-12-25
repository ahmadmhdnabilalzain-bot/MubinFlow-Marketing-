// A reviewer who keeps answering "consult" is not asked for ever: where
// nothing new is said the review stops, held (the real approve()).
import 'tsx';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { run, seats } from './talk-probes/approval-kit.mjs';

const consult = (question = 'Is the tone right?', seat = 'copywriter') =>
  () => ({ verdict: 'consult', reasons: ['one doubt'],
    consult: { seat, question } });

async function review(reviews, over = {}) {
  const log = [];
  const talks = over.talks ?? [];
  const base = seats({ 'creative-director': [...reviews] });
  const ask = async (i) => {
    log.push(`${i.kind}:${i.seat}`);
    // a loop fails the test; it does not hang it
    if (log.length > 60) throw new Error('asked for ever');
    return over[i.kind]?.(i) ?? base(i);
  };
  const r = await run({ talks, ask });
  return { r, log, talks };
}

const stands = (yes) => ({ rule: () => ({ stands: yes,
  words: 'The second line goes.' }) });

test('ruled against and held: the review stops there', async () => {
  const { r, log, talks } = await review([consult()], stands(false));
  assert.equal(r.status, 'held');
  assert.equal(talks.length, 1);
  assert.equal(log.filter((x) => x === 'rule:managing-director').length, 1);
});

test('ruled as standing: the same question is not opened again',
  async () => {
    const { r, talks } = await review([consult()], stands(true));
    assert.equal(r.status, 'held');
    assert.equal(talks.length, 1);
  });

test('a side that will not have the ruling: no more colleague calls',
  async () => {
    const { r, talks } = await review([consult()], { ...stands(false),
      have: () => ({ confirmed: false, words: 'I will not.' }) });
    assert.equal(r.status, 'held');
    assert.equal(talks.length, 1);
  });

test('two colleagues asked in turn, the same questions: it stops',
  async () => {
    const a = consult();
    const b = consult('Does it read in Arabic?', 'arabic-editor');
    let n = 0;
    const { r } = await review([() => (n++ % 2 ? b() : a())]);
    assert.equal(r.status, 'held');
  });

test('after the release, something new on it goes to the manager',
  async () => {
    const { talks } = await review([consult()], stands(true));
    let n = 0;
    const fresh = consult('The price is wrong too, is it not?');
    const later = await review([() => (n++ ? { verdict: 'approve',
      reasons: ['reads well'] } : fresh())], { talks, ...stands(true) });
    const up = talks.find((t) => t.id.includes(':up:'));
    assert.equal(up.to, 'managing-director');
    assert.match(up.turns.map((x) => x.text).join(' ') + up.question,
      /price is wrong/);
    assert.ok(later.log.includes('answer:managing-director'));
    assert.ok(!later.log.includes('consult:copywriter'));
  });
