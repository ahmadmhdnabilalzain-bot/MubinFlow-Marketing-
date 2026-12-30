import { test } from 'node:test';
import assert from 'node:assert/strict';
import { scan, norm } from './sector-claims-scan.mjs';

test('finds a cure claim and an urgency line with line numbers', () => {
  const r = scan('علاج نهائي للصداع\nالكمية محدودة جدًا');
  assert.deepEqual(r.hits.map((h) => [h.id, h.lineNo, h.level]),
    [['health-cure', 1, 2], ['health-urgency', 2, 2]]);
  assert.equal(r.top, 2);
  assert.deepEqual(r.bySector, { health: 2 });
});

test('sharia-product rules fire only when the product is flagged', () => {
  const t = 'تمويل بفائدة منخفضة وأقساط شهرية';
  assert.equal(scan(t).count, 0);
  assert.deepEqual(scan(t, { islamic: true }).hits.map((h) => h.id),
    ['interest-islamic']);
  assert.deepEqual(scan(t, { takaful: true }).hits.map((h) => h.id),
    ['interest-islamic', 'takaful-premium']);
});

test('marks and spelling variants do not hide a claim', () => {
  assert.equal(norm('ابتسامةٌ'), 'ابتسامه');
  const r = scan('ابتسامةٌ مضمونةٌ من أوّل جلسة');
  assert.equal(r.hits[0].id, 'health-result');
});

test('clean text and empty text give no hits and no level', () => {
  const r = scan('احجز استشارتك اليوم');
  assert.equal(r.count, 0);
  assert.equal(r.top, null);
  assert.equal(scan('').count, 0);
});

test('a warning act and a logarithm slip are ranked', () => {
  const r = scan('إنذار أخير بلوغاريتمات متقدمة');
  assert.deepEqual(r.hits.map((h) => [h.id, h.level]),
    [['warning-act', 4], ['logarithm', 2]]);
});
