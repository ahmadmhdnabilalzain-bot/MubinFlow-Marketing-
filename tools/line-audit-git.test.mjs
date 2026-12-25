import test from 'node:test';
import assert from 'node:assert/strict';
import { parts } from './lib/line-audit-git.mjs';

test('git output is read part by part, as split would give it', () => {
  const text = ':1 2 a b M\0skills/é.md\0\0last';
  assert.deepEqual([...parts(Buffer.from(text))], text.split('\0'));
  assert.deepEqual([...parts(Buffer.from('a\0b\0'))], ['a', 'b']);
  assert.deepEqual([...parts(Buffer.alloc(0))], []);
});

test('a buffer longer than a string may be is still read', () => {
  // asked for whole it throws; each part of it is short
  const big = Buffer.alloc(2 ** 29 + 16);
  big.write('first', 0);
  assert.throws(() => big.toString('latin1'), /string longer/);
  assert.equal(parts(big).next().value, 'first');
});
