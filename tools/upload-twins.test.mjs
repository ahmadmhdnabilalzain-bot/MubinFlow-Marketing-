// A clause that says "the png favicon is unreadable" is about the png,
// not its twin favicon.svg that was read (same stem, other extension).
import test from 'node:test';
import assert from 'node:assert/strict';
import { register } from 'tsx/esm/api';

register();
const m = await import('../packages/marketing/src/marketing/index.ts');
const at = '2026-12-16T09:00:00.000Z';
const f = (name, read) => ({ name, ref: name, read, summary: 'x', at });

test('twin files are told apart by their extension word', () => {
  const files = [f('favicon.png', false), f('favicon.svg', true)];
  const say = 'The png favicon is unreadable, so the svg one covers it.';
  assert.deepEqual(m.marketingUploadFaults(say, files, 2), []);
});

test('a twin said unread by its own extension is still a fault', () => {
  const files = [f('favicon.png', false), f('favicon.svg', true)];
  const say = 'The svg favicon is unreadable.';
  assert.equal(m.marketingUploadFaults(say, files, 2).length, 1);
});
