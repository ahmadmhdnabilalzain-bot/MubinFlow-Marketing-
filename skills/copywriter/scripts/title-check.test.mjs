import test from 'node:test';
import assert from 'node:assert/strict';
import { checkTitle } from './title-check.mjs';

test('a plain label title passes', () => {
  const r = checkTitle('Rimal Roastery Whole Bean Coffee, Medium Roast, 250 g',
    { brand: 'Rimal Roastery' });
  assert.equal(r.ok, true);
  assert.equal(r.length, 53);
});

test('stuffed, shouting, promotional title is flagged four ways', () => {
  const r = checkTitle('BEST SELLER Coffee Beans! Coffee Beans Coffee Beans',
    { brand: 'Rimal' });
  const text = r.findings.join(' | ');
  assert.match(text, /banned characters: !/);
  assert.match(text, /repeated words: coffee, beans/);
  assert.match(text, /promotion words: best seller/);
  assert.match(text, /not first/);
});

test('edge: exactly at the limit passes, one over fails', () => {
  const at = 'a'.repeat(75);
  assert.equal(checkTitle(at).ok, true);
  assert.match(checkTitle(at + 'b').findings[0], /exceeds 75/);
});

test('edge: brand written in capitals is not shouting', () => {
  const r = checkTitle('NESCAFE Gold Instant Coffee 200 g',
    { brand: 'Nescafe' });
  assert.equal(r.ok, true);
});
