import test from 'node:test';
import assert from 'node:assert/strict';
import { mixFloor } from './mix-floor.mjs';

test('AED 15,000 across search and a small social test passes', () => {
  const r = mixFloor({ budget: 15000, channels: [
    { name: 'search', share: 0.7, floor: 6000 },
    { name: 'social', share: 0.3, floor: 4000 }] });
  assert.equal(r.ok, true);
  assert.equal(r.maxChannels, 3);
});

test('outdoor under its floor is flagged and fails the mix', () => {
  const r = mixFloor({ budget: 15000, channels: [
    { name: 'search', share: 0.6, floor: 6000 },
    { name: 'outdoor', share: 0.4, floor: 20000 }] });
  assert.equal(r.ok, false);
  assert.deepEqual(r.below, ['outdoor']);
});

test('edge: shares that do not sum to 1 and empty input fail', () => {
  assert.match(mixFloor({ budget: 10000, channels: [
    { name: 'a', share: 0.5, floor: 1000 }] }).reason, /not 1/);
  assert.equal(mixFloor({ budget: 0, channels: [] }).ok, false);
});

test('max channels is the budget over the smallest floor', () => {
  const r = mixFloor({ budget: 6000, channels: [
    { name: 'a', share: 0.5, floor: 2000 },
    { name: 'b', share: 0.5, floor: 2000 }] });
  assert.equal(r.maxChannels, 3);
  assert.equal(r.ok, true);
});
