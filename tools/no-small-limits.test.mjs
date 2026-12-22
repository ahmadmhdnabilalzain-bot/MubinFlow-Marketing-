// The owner's rule (LEDGER 4za): a limit that makes no sense is removed,
// not raised. In tools/lib a refusal on the length of a text, or a cut of
// faults, reasons or client words, fails here unless the allow list names
// the real reason it stays.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { ALLOW } from './lib/limits-allow.mjs';

const LIB = new URL('./lib/', import.meta.url).pathname;
const SUPPORT = /(-cases|testkit|fixtures?|standins[\w-]*|-fakes)\.mjs$/;
const N = String.raw`[\dA-Z_]+`;
const SLICE = String.raw`\.slice\(0,\s*${N}\)`;
const CUT = [
  new RegExp(String.raw`\b\w*(fault|reason|problem|why|note|said|comment|`
    + String.raw`feedback|brief|answer|message|word|bad|study)\w*\b`
    + String.raw`[^;\n]{0,60}${SLICE}`, 'i'),
  new RegExp(String.raw`(message|\.text|\.line)\b[^;\n]{0,30}${SLICE}`, 'i'),
];
const LEN = [
  // ten or more, or a named ceiling, on anything with a length
  /(\.length|count\([^()]*\))\s*>=?\s*(\d{2,}|\w*(MAX|LIMIT|CAP)\w*)/,
  // any ceiling on a count of words
  /[wW]ords?(Of)?\([^;]{0,40}?\)(\.length)?\s*>=?\s*[\dA-Z_]+/,
];

export function hitsIn(source) {
  return source.split('\n').filter((l) => !/^\s*(\/\/|\*|\/\*)/.test(l)
    && [...CUT, ...LEN].some((re) => re.test(l))).map((l) => l.trim());
}

const files = (dir) => fs.readdirSync(dir, { withFileTypes: true })
  .flatMap((e) => (e.isDirectory() ? files(path.join(dir, e.name))
    : e.name.endsWith('.mjs') && !SUPPORT.test(e.name)
      && e.name !== 'limits-allow.mjs' ? [path.join(dir, e.name)] : []));

const found = () => files(LIB).flatMap((f) => hitsIn(fs.readFileSync(f,
  'utf8')).map((line) => ({ file: path.relative(LIB, f), line })));

const allows = (a, h) => h.file === a.file && h.line.includes(a.has);

test('no new limit on a text or cut of reasons stands in tools/lib', () => {
  const bad = found().filter((h) => !ALLOW.some((a) => allows(a, h)));
  assert.deepEqual(bad.map((h) => `${h.file}: ${h.line}`), [], 'remove the '
    + 'limit, or add it to tools/lib/limits-allow.mjs with its real reason');
});

test('every allow entry still matches a line and names a reason', () => {
  const all = found();
  for (const a of ALLOW) {
    assert.ok(all.some((h) => allows(a, h)), `stale: ${a.file} ${a.has}`);
    assert.ok(a.why.length > 8, `${a.file}: no reason`);
  }
});

test('a planted refusal or silent cut is caught', () => {
  for (const planted of [
    'if (text.length > 120) out.push(\'too long\');',
    'if (words(lead) > 35) out.push(\'lead too long\');',
    'const told = faults.slice(0, 6);',
    'const note = String(client.note).slice(0, 280);',
    'study: p.study.slice(0, CAP),',
  ]) assert.equal(hitsIn(planted).length, 1, planted);
  assert.equal(hitsIn('const day = at.slice(0, 10);').length, 0);
});
