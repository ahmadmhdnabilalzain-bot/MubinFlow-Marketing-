// writeOrderFile refuses an order nobody read from its file, so every
// caller is listed with where its order comes from. A new call is red
// until it is listed; a plain read in a caller is red.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { CALLERS } from './order-callers.list.mjs';

const ROOT = new URL('./', import.meta.url);
const SKIP = /\.test\.|testkit|order-callers/;
/** A write of an order: by name, or the flow's injected one. */
const CALL = new RegExp('\\bwriteOrderFile\\(|\\bwriteOrder\\(|'
  + '\\bdeps\\.write\\(|(?<![.\\w])write\\((?=(file|fileName)\\b)', 'g');
/** A file with a writer of its own never reaches writeOrderFile. */
const OWN = /\bconst write = \(\w|\bfunction write\(|\bconst write = async/;
/** Reads that carry no memory of the file. */
const PLAIN = new RegExp('\\breadOrder\\b[^;]*from \'\\./card-record\\.mjs\'|'
  + 'write\\w*\\([^;]*(structuredClone\\(|JSON\\.parse\\()');

const files = ['', 'lib/'].flatMap((d) => fs.readdirSync(new URL(d, ROOT))
  .filter((f) => f.endsWith('.mjs') && !SKIP.test(f)).map((f) => d + f));
const text = (f) => fs.readFileSync(new URL(f, ROOT), 'utf8')
  .replace(/^export function write\w*\(.*$/gm, '')
  .replace(/^\s*(\/\/|\*|\/\*).*$/gm, '');
const calls = () => Object.fromEntries(files.flatMap((f) => {
  const t = text(f);
  const n = [...t.matchAll(CALL)].filter((m) => !(m[0] === 'write('
    && OWN.test(t))).length;
  return n ? [[f, n]] : [];
}));

test('every writer of an order is listed with where its order is from', () => {
  assert.deepEqual(calls(), Object.fromEntries(Object.entries(CALLERS)
    .map(([f, [n]]) => [f, n])));
  for (const [f, [, from]] of Object.entries(CALLERS)) {
    assert.ok(from, `${f}: say where its order is from`);
  }
});

test('no writer of an order takes it from a plain read', () => {
  assert.deepEqual(Object.keys(CALLERS).filter((f) => PLAIN.test(text(f))),
    []);
  assert.match("import { readOrder } from './card-record.mjs';", PLAIN);
  assert.match('writeOrderFile(file, structuredClone(order));', PLAIN);
});
