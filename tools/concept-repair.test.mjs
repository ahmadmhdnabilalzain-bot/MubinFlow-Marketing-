// An answer that cannot be read is repaired, never bought again: the
// wire's create and edit passes and the distinctness judge ask the same
// seat to restate the reply only.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { runWire } from './lib/concept-wire.mjs';
import { judgeSet } from './lib/concept-distinct-judge.mjs';

const direction = (i) => ({ headline: `Line ${i}`, lead: 'A lead',
  buttons: ['Start'], proof: 'A proof', heroVisual: 'A visual',
  layout: 'hero; proof' });
const FIVE = JSON.stringify({ concepts: [1, 2, 3, 4, 5].map(direction) });
const CTX = { job: 'C-0001-J001', ownerJudged: true, vision: 'v',
  leaders: 'l', study: 's', brief: 'b', council: '[]', rules: [],
  facts: {} };
const CFG = { directorLed: false, barRetries: 0 };

/** Answers in turn; `asked` keeps every request. */
function scripted(answers) {
  const asked = [];
  return { asked, ask: async (q) => {
    asked.push(q);
    return { text: answers[asked.length - 1], costUsd: 0.5 };
  } };
}

test('the wire repairs an unreadable answer without redoing the pass',
  async () => {
    const d = scripted(['Here: {"concepts": [oops', FIVE, 'no json', FIVE]);
    const r = await runWire(d, CTX, CFG, { talks: [] });
    assert.equal(r.ok, true, JSON.stringify(r.faults));
    assert.equal(d.asked.length, 4);
    assert.match(d.asked[1].task, /\{"concepts": \[oops/);
    assert.ok(d.asked[1].task.length < d.asked[0].task.length);
    assert.match(d.asked[3].task, /no json/);
    assert.equal(r.costUsd, 2);
  });

test('a repair that is still unreadable fails after that one repair',
  async () => {
    const d = scripted(['nothing', 'still nothing', FIVE]);
    await assert.rejects(runWire(d, CTX, CFG, { talks: [] }), /JSON/);
    assert.equal(d.asked.length, 2);
  });

test('the judge repairs one pair\'s answer, not the ten calls', async () => {
  const five = ['a', 'b', 'c', 'd', 'e'].map((id) => ({ id }));
  const asked = [];
  const ask = async (q) => {
    asked.push(q);
    return { costUsd: 1, text: asked.length === 3 ? 'it is a nine'
      : '{"difference": 9, "reason": "r"}' };
  };
  const rec = await judgeSet(five, ask);
  assert.equal(asked.length, 11);
  assert.match(asked[10].task, /it is a nine/);
  assert.doesNotMatch(asked[10].task, /DATA concept X/);
  assert.equal(rec.pairs.length, 10);
  assert.equal(rec.costUsd, 11);
});
