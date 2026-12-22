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
