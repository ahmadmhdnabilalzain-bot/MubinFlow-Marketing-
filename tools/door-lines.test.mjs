// The Arabic gate's writer: the door's size-word rule judges the lines it
// returns, not its commentary; every other check reads the whole answer.
import test from 'node:test';
import assert from 'node:assert/strict';
import { parseRewrite, rewriteTask }
  from '../packages/arabic-gate/src/protocol.ts';
import { answerFaults, rewriteLines } from './lib/door-lines.mjs';

const check = async (text) => [
  ...(/misspelling|صغيرة/.test(text) ? ['copyAmbitionFaults: size'] : []),
  ...(/certified/.test(text) ? ['otherRule: claim'] : [])];
const COMMENT = 'I will correct only a misspelling.\n';

test('commentary beside the lines is not copy', async () => {
  const c = { answers: 'lines' };
  assert.deepEqual(await answerFaults(c, `${COMMENT}LINE a: نص`, check), []);
  assert.match((await answerFaults(c, `${COMMENT}LINE a: شركة صغيرة`,
    check)).join(), /copyAmbition/);
  assert.match((await answerFaults(c, 'certified.\nLINE a: نص', check))
    .join(), /otherRule/);
  // no record, or another seat: the whole answer is judged
  assert.equal((await answerFaults(c, COMMENT, check)).length, 1);
  assert.equal((await answerFaults({}, `${COMMENT}LINE a: نص`, check))
    .length, 1);
});

test('the lines judged are the ones the gate reads', () => {
  const text = 'Note.\n- LINE [a]: أول\nLINE b : ثان\nmore words';
  const got = parseRewrite(text, [{ id: 'a', ar: 'x' },
    { id: 'b', ar: 'y' }]);
  assert.equal(rewriteLines(text), got.map((l) => l.ar).join('\n'));
  assert.match(rewriteTask([{ id: 'a', ar: 'x' }], []), /no explanation/);
});

test('the notes on an adjusted draft are not copy; the draft is',
  async () => {
    const say = (draft, note) => JSON.stringify({ outcomes: [{ index: 0,
      status: 'applied', reason: note }], text: draft });
    const inner = JSON.stringify([{ en: { caption: 'one misspelling' } }]);
    assert.deepEqual(await answerFaults({}, say('ok', 'a misspelling'),
      check), []);
    assert.equal((await answerFaults({}, say(inner, 'fine'), check)).length,
      1);
    // every other rule still reads the whole answer
    assert.equal((await answerFaults({}, say('ok', 'certified'), check))
      .length, 1);
    assert.equal((await answerFaults({}, '{"text":"misspelling"}', check))
      .length, 1);
  });

test('a bound on the facts lowers nothing; a limited product does',
  async () => {
    const { copyAmbitionFaults } = await import('./lib/ambition-gate.mjs');
    assert.deepEqual(copyAmbitionFaults('Product statements are limited to '
      + 'the facts in the brief.'), []);
    assert.equal(copyAmbitionFaults('The product is limited.').length, 1);
  });

test('an answer that broke a rule is reworded; earlier work is kept',
  async () => {
    const { readAnswer } = await import('./lib/gen-loop-answer.mjs');
    const asked = [];
    const breach = () => Object.assign(new Error('rule breach'),
      { faults: ['the rule'], text: 'bad words' });
    const ask = async (t) => { asked.push(t);
      if (asked.length === 1) throw breach();
      return 'good words'; };
    assert.equal(await readAnswer(ask, 'the task', (x) => x), 'good words');
    assert.match(asked[1], /bad words[\s\S]*the rule/);
    let n = 0;
    await assert.rejects(readAnswer(async () => { n += 1; throw breach(); },
      't', (x) => x), /rule breach/);
    assert.equal(n, 3);
    await assert.rejects(readAnswer(async () => { throw new Error('net'); },
      't', (x) => x), /net/);
  });
