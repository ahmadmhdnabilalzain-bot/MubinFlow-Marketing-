import { test } from 'node:test';
import assert from 'node:assert/strict';
import { checkWaivedBy } from './lib/waived.mjs';

const ARTS = [
  { id: 'copy', producer: 'writer', signOff: 'boss' },
  { id: 'art', producer: 'maker', signOff: 'boss' },
  { id: 'plan', producer: 'boss', signOff: null },
];
const STANDING = [{ id: 'calendar' }, { id: 'flow' }, { id: 'paid' }];
const CLASSES = [
  { id: 'a', owner: 'writer', standing: 'calendar' },
  { id: 'b', owner: 'boss', standing: 'calendar' },
  { id: 'c', owner: 'boss', standing: 'paid' },
  { id: 'd', owner: 'other', standing: 'flow' },
  { id: 'e', owner: 'writer', standing: null },
];
const life = () => ({ artifacts: {
  copy: { clientApproval: 'unless-standing', waivedBy: ['calendar'] },
  art: { clientApproval: 'unless-standing', waivedBy: ['calendar', 'paid'] },
  plan: { clientApproval: 'always' } } });
const run = (fn = () => {}) => {
  const l = life();
  fn(l.artifacts);
  return checkWaivedBy(l, ARTS, STANDING, CLASSES);
};
const has = (out, needle) =>
  assert.ok(out.some((p) => p.includes(needle)), `${needle} in ${out}`);

test('a consistent set passes', () => {
  assert.deepEqual(run(), []);
});

test('waivedBy on a row that is not unless-standing fails', () => {
  has(run((a) => { a.plan.waivedBy = ['calendar']; }),
    'artifact plan: waivedBy on a row that is not unless-standing');
});

test('an unless-standing row needs a waivedBy', () => {
  has(run((a) => { delete a.copy.waivedBy; }),
    'artifact copy: unless-standing needs waivedBy');
});

test('an empty waivedBy fails', () => {
  has(run((a) => { a.copy.waivedBy = []; }),
    'artifact copy: unless-standing needs waivedBy');
});

test('waivedBy must be a list', () => {
  has(run((a) => { a.copy.waivedBy = 'calendar'; }),
    'artifact copy: unless-standing needs waivedBy');
});

test('an id that is not a standing release fails', () => {
  has(run((a) => { a.copy.waivedBy = ['nothing']; }),
    'waivedBy "nothing" is not in standing.json');
});

test('an id no class of the producer names fails', () => {
  has(run((a) => { a.copy.waivedBy = ['flow']; }),
    'waivedBy "flow" is named by no class of writer or boss');
});

test('a class of the producer is enough', () => {
  assert.deepEqual(run((a) => { a.copy.waivedBy = ['calendar']; }), []);
});

test('a class of the sign-off agent is enough', () => {
  assert.deepEqual(run((a) => { a.art.waivedBy = ['paid']; }), []);
});

test('a class with no standing cell names nothing', () => {
  has(run((a) => { a.copy.waivedBy = ['flow']; }), 'no class');
});

test('a list that repeats an id fails', () => {
  has(run((a) => { a.copy.waivedBy = ['calendar', 'calendar']; }),
    'waivedBy "calendar" is listed twice');
});
