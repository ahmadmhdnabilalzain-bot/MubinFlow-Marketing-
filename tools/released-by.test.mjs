import { test } from 'node:test';
import assert from 'node:assert/strict';
import { checkReleasedBy } from './lib/released-by.mjs';

const ARTS = [{ id: 'report', producer: 'analyst' },
  { id: 'plan', producer: 'boss' }];
const CLASSES = [{ id: 'tell', kind: 'shown-to-client', owner: 'analyst' }];
const life = () => ({ artifacts: {
  report: { release: true, releasedBy: 'show', clientApproval: 'none' },
  plan: { release: true, releasedBy: 'person', clientApproval: 'always' },
  note: { release: false, clientApproval: 'none' } } });
const run = (fn = () => {}, classes = CLASSES) => {
  const l = life();
  fn(l.artifacts);
  return checkReleasedBy(l, ARTS, classes);
};
const has = (out, needle) =>
  assert.ok(out.some((p) => p.includes(needle)), `${needle} in ${out}`);

test('a consistent set passes', () => {
  assert.deepEqual(run(), []);
});

test('a released row needs person or show', () => {
  has(run((a) => { delete a.plan.releasedBy; }), 'releasedBy "undefined"');
  has(run((a) => { a.plan.releasedBy = 'robot'; }), 'releasedBy "robot"');
});

test('a row that is not released has no releasedBy', () => {
  has(run((a) => { a.note.releasedBy = 'person'; }), 'not released');
});

test('show needs no client approval', () => {
  has(run((a) => { a.report.clientApproval = 'always'; }),
    'needs clientApproval none');
});

test('show needs a shown-to-client class for the producer', () => {
  has(run(() => {}, []), 'no shown-to-client class');
  assert.deepEqual(run(() => {}, [{ id: 't', kind: 'shown-to-client',
    owner: 'account-manager' }]), []);
});
