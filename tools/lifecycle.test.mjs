import { test } from 'node:test';
import assert from 'node:assert/strict';
import { checkLifecycle } from './lib/lifecycle.mjs';

const ORG = { stages: [{ id: 's1' }, { id: 's2' }],
  supportStages: [{ id: 'sup' }] };
const ARTS = [
  { id: 'a', stage: 's1' }, { id: 'b', stage: 's1' },
  { id: 'c', stage: 's2' },
];
const entry = (needs = [], more = {}) =>
  ({ needs, cadence: 'once', clientApproval: 'none', ...more });
const need = (artifact, status = 'draft') => ({ artifact, status });
const good = () => ({
  artifacts: { a: entry(), b: entry([need('a')]),
    c: entry([need('b', 'signed-off')]) },
  order: { s1: ['a', 'b'], s2: ['c'], sup: [] },
});
const run = (fn) => {
  const lc = good();
  fn(lc);
  return checkLifecycle(lc, ARTS, ORG);
};
const has = (out, needle) =>
  assert.ok(out.some((p) => p.includes(needle)), `${needle} in ${out}`);

test('a consistent lifecycle passes', () => {
  assert.deepEqual(run(() => {}), []);
});

test('a missing artifact fails', () => {
  has(run((l) => { delete l.artifacts.c; }), 'artifact c: no entry');
});

test('an unknown artifact fails', () => {
  has(run((l) => { l.artifacts.z = entry(); }), 'artifact z: not in');
});

test('a need on an unknown artifact fails', () => {
  has(run((l) => { l.artifacts.a.needs = [need('ghost')]; }),
    'needs "ghost"');
});

test('a need with an unknown status fails', () => {
  has(run((l) => { l.artifacts.b.needs = [need('a', 'done')]; }),
    'status "done"');
});

test('needsV2 is checked for unknown artifacts', () => {
  has(run((l) => { l.artifacts.a.needsV2 = [need('ghost')]; }),
    'needsV2 "ghost"');
});

test('a cadence outside the list fails', () => {
  has(run((l) => { l.artifacts.a.cadence = 'daily'; }),
    'cadence "daily"');
});

test('a cycle in needs fails', () => {
  has(run((l) => { l.artifacts.a.needs = [need('c')]; }), 'cycle');
});

test('an order that omits an artifact fails', () => {
  has(run((l) => { l.order.s1 = ['a']; }), 'stage s1: "b" is missing');
});

test('an order that repeats an artifact fails', () => {
  has(run((l) => { l.order.s1 = ['a', 'b', 'a']; }),
    'stage s1: "a" is repeated');
});

test('an order with a foreign artifact fails', () => {
  has(run((l) => { l.order.s1 = ['a', 'b', 'c']; }),
    'stage s1: "c" is not in it');
});

test('an order before a need in the same stage fails', () => {
  has(run((l) => { l.order.s1 = ['b', 'a']; }),
    'stage s1: "b" comes before "a"');
});

test('a stage without an order fails', () => {
  has(run((l) => { delete l.order.s2; }), 'stage s2: no order');
});

test('clientApproval outside the list fails', () => {
  has(run((l) => { l.artifacts.a.clientApproval = 'maybe'; }),
    'clientApproval "maybe"');
});

test('feeds with an unknown artifact fails', () => {
  has(run((l) => { l.artifacts.a.feeds = ['ghost']; }),
    'feeds "ghost"');
});

test('feeds do not make a cycle', () => {
  assert.deepEqual(run((l) => { l.artifacts.a.feeds = ['c']; }), []);
});

test('clientApproved must be true when present', () => {
  has(run((l) => {
    l.artifacts.b.needs = [{ ...need('a'), clientApproved: false }];
  }), 'clientApproved is not true');
  assert.deepEqual(run((l) => {
    l.artifacts.b.needs = [{ ...need('a'), clientApproved: true }];
  }), []);
});

const when = (artifact, status = 'draft', w = 'the asset carries it') =>
  ({ artifact, status, when: w });

test('needsWhen with a known artifact passes', () => {
  assert.deepEqual(run((l) => {
    l.artifacts.a.needsWhen = [when('c')];
  }), []);
});

test('needsWhen with an unknown artifact fails', () => {
  has(run((l) => { l.artifacts.a.needsWhen = [when('ghost')]; }),
    'needsWhen "ghost"');
});

test('needsWhen with an unknown status fails', () => {
  has(run((l) => { l.artifacts.a.needsWhen = [when('b', 'done')]; }),
    'needsWhen status "done"');
});

test('needsWhen without a when fails', () => {
  has(run((l) => { l.artifacts.a.needsWhen = [when('b', 'draft', ' ')]; }),
    'needsWhen "b" has no when');
});

test('needsWhen is left out of the cycle check', () => {
  assert.deepEqual(run((l) => { l.artifacts.a.needsWhen = [when('c')]; }),
    []);
});

test('needsWhen is left out of the order check', () => {
  assert.deepEqual(run((l) => { l.artifacts.a.needsWhen = [when('b')]; }),
    []);
});

test('a need that another artifact may meet passes when it is known', () => {
  assert.deepEqual(run((l) => {
    l.artifacts.c.needs = [{ ...need('b', 'signed-off'),
      anyOf: [need('a')] }];
  }), []);
});

test('an alternative on an unknown artifact or status fails', () => {
  has(run((l) => {
    l.artifacts.c.needs = [{ ...need('b'), anyOf: [need('ghost')] }];
  }), 'anyOf "ghost" is not an artifact');
  has(run((l) => {
    l.artifacts.c.needs = [{ ...need('b'), anyOf: [need('a', 'seen')] }];
  }), 'anyOf status "seen" is not allowed');
  has(run((l) => {
    l.artifacts.c.needs = [{ ...need('b'), anyOf: need('a') }];
  }), 'anyOf is not a list');
});
