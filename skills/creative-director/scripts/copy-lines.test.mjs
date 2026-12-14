import test from 'node:test';
import assert from 'node:assert/strict';
import { checkLine, checkSet, parse } from './copy-lines.mjs';

test('a short line with an Arabic original passes', () => {
  const f = checkLine({ id: 'a', en: 'Pay in four, see every cost',
    ar: 'ادفع على أربع دفعات وشاهد كل تكلفة' });
  assert.deepEqual(f, []);
});

test('claims, direction words and a long English line are flagged', () => {
  const f = checkLine({ id: 'b', en: 'The best plan on the right, '
    + 'with more words than a headline should ever carry here',
    ar: 'أفضل خطة' });
  assert.ok(f.some((x) => x.startsWith('English has')));
  assert.ok(f.some((x) => x.includes('best')));
  assert.ok(f.some((x) => x.includes('on the right')));
});

test('edge: English left in the Arabic slot, and no Arabic at all', () => {
  assert.ok(checkLine({ id: 'c', en: 'Book now', ar: 'Book now' })
    .includes('Arabic line has no Arabic letters'));
  assert.ok(checkLine({ id: 'd', en: 'Book now', ar: '' })
    .includes('no Arabic line'));
});

test('edge: one opener three times is reported; noise is skipped', () => {
  const rows = parse('x | Save more | وفر أكثر\nnotes\n'
    + 'y | Save time | وفر وقتك\nz | Save fuss | وفر عناء');
  assert.equal(rows.length, 3);
  const r = checkSet(rows);
  assert.deepEqual(r.repeatedOpeners, ['save']);
  assert.equal(r.ok, false);
});
