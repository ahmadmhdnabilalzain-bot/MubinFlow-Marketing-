import test from 'node:test';
import assert from 'node:assert/strict';
import { TABLE, scan, summary } from './dialect-markers.mjs';

test('Egyptian markers block with positions', () => {
  const f = scan('أنا عايز القهوة دي');
  assert.deepEqual(f.map((x) => x.word), ['عايز', 'دي']);
  assert.equal(f[0].variety, 'Egyptian');
  assert.equal(f[0].index, 4);
  assert.ok(summary(f).blocked);
});

test('Levantine markers block; كتير alone only warns', () => {
  assert.ok(summary(scan('تعال هلق')).blocked);
  assert.ok(summary(scan('الأمر هيك')).blocked);
  const k = scan('الطعم كتير لذيذ');
  assert.equal(k[0].severity, 'warn');
  assert.equal(summary(k).blocked, false);
});

test('Gulf markers count as support and never block', () => {
  const f = scan('الحين وايد طازجة، مب قديمة');
  assert.equal(summary(f).gulfSupport, 3);
  assert.equal(summary(f).blocked, false);
});

test('marks and a conjunction prefix are seen through', () => {
  assert.equal(scan('وهَلَق').length, 1);
  assert.equal(scan('بتاعي').length, 0);
});

test('plain Gulf-neutral copy and empty text are clean', () => {
  assert.deepEqual(scan('نحمّص يوم الاثنين وتوصلك يوم الخميس'), []);
  assert.deepEqual(scan(''), []);
});

test('every table entry cites a source id', () => {
  for (const e of TABLE) assert.match(e.src, /^S\d+$/);
});
