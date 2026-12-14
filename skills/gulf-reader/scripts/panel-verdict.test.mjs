import test from 'node:test';
import assert from 'node:assert/strict';
import { panelVerdict } from './panel-verdict.mjs';

const r = (a, b, c) => ({ editor: a, gulf: b, back: c });

test('all pass is a pass; a split goes to the usage check', () => {
  assert.equal(panelVerdict({ readers: r('passed', 'passed', 'passed') })
    .verdict, 'passed');
  const s = panelVerdict({ readers: r('passed', 'failed', 'passed') });
  assert.equal(s.verdict, 'unsure');
  assert.equal(s.rung, 2);
});

test('edge: risky never passes; third round of unsure goes plain', () => {
  const k = panelVerdict({ risky: true, readers: r('passed', 'passed',
    'passed') });
  assert.equal(k.verdict, 'refused-risky');
  const u = panelVerdict({ round: 3, readers: r('passed', 'unsure',
    'passed') });
  assert.equal(u.rung, 3);
  const t = panelVerdict({ round: 3, readers: r('passed', 'failed',
    'passed') });
  assert.equal(t.rung, 3);
  assert.throws(() => panelVerdict({ readers: { a: 'passed' } }));
  assert.throws(() => panelVerdict({ readers: r('x', 'passed', 'passed') }));
});
