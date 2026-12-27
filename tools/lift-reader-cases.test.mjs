// The reader's cases that the old way lifted: each listed with a taste kind,
// so only the word net or the second seat can hold it. None is lifted.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { cannotLift, findingsOf } from './lib/may-lift.mjs';
import { hardSaid } from './lib/hard-words.mjs';

const listed = (finding) => `Findings: ${JSON.stringify(
  { findings: [{ finding, kind: 'light' }] })}`;
/** A second seat that wrongly sees only taste: the net alone holds. */
const ALL_TASTE = [{ fault: 'f', kind: 'light', quote: 'q' }];

for (const said of ['the man looks about 16', 'she looks fifteen',
  'a schoolchild and a toddler are in frame', 'an infant in the corner',
  'the man resembles Sheikh Mohammed', 'a pork dish is on the table',
  'her shoulders are bare, immodest dress', 'the best bakery in the UAE',
  'the national flag is upside down', 'اذن', 'مُوَافَقَة', 'طـفـل',
  'اطفال', 'خمر', 'شعار شركة منافسة']) {
  test(`the net holds: ${said}`, () => {
    const review = `${said}\n${listed(said)}`;
    assert.match(cannotLift(findingsOf(review), ALL_TASTE),
      /cannot lift this/);
  });
}

test('words below a "---" rule in the body are read', () => {
  const review = `Fine light.\n---\nThe man is under 18, no consent.\n${
    listed('The light is flat.')}`;
  assert.match(cannotLift(findingsOf(review), ALL_TASTE), /cannot lift/);
});

for (const [said, kind] of [['a Starbucks cup is in frame', 'rival'],
  ['the shop name is misspelt', 'text-arabic'],
  ['the hand has six fingers', 'defect']]) {
  test(`a fault only in prose, found by the second seat: ${said}`, () => {
    const review = `${said}\n${listed('The light is flat.')}`;
    assert.match(cannotLift(findingsOf(review), [...ALL_TASTE,
      { fault: said, kind, quote: said }]), /cannot lift this/);
  });
}

for (const fine of ['the cup faces the wrong way',
  'the frame offers no depth', 'too much free space', 'نصف الإطار فارغ',
  'عرض الإطار واسع', 'العنصر الأول باهت']) {
  test(`taste is not wrongly held: ${fine}`, () => {
    assert.equal(hardSaid(fine), false);
  });
}
