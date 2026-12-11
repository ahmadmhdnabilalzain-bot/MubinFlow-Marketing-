// Every "section N" in the operating protocol must point at a heading
// that exists, headings must be unique and in order, and the run
// bound must be defined once (section 2) and only pointed to after.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const file = new URL('../protocol/operating-protocol.md', import.meta.url);
const text = fs.readFileSync(file, 'utf8');

function headings(src) {
  return [...src.matchAll(/^## (\d+[a-z]?)\. /gm)].map((m) => m[1]);
}

// Section numbers named in the text, each with the words before it.
// A reference to another document ("the standard, section 2") is out.
export function references(src) {
  const out = [];
  const re = /\bsections? (\d+[a-z]?(?:(?:,| and| or) \d+[a-z]?)*)/g;
  for (const m of src.matchAll(re)) {
    const before = src.slice(Math.max(0, m.index - 30), m.index);
    if (/(standard|hand-offs\.md),\s*$/i.test(before)) continue;
    for (const n of m[1].match(/\d+[a-z]?/g)) out.push(n);
  }
  return out;
}

test('headings are unique and in order', () => {
  const hs = headings(text);
  assert.equal(new Set(hs).size, hs.length);
  const key = (h) => parseInt(h, 10) * 100 + (h.charCodeAt(h.length - 1) > 57
    ? h.charCodeAt(h.length - 1) - 96 : 0);
  const sorted = [...hs].sort((a, b) => key(a) - key(b));
  assert.deepEqual(hs, sorted);
});

test('every section reference points at a heading', () => {
  const hs = new Set(headings(text));
  const refs = references(text);
  assert.ok(refs.length > 10, 'the protocol names sections');
  for (const r of refs) assert.ok(hs.has(r), `no heading for section ${r}`);
});

test('references to other documents are not checked here', () => {
  assert.deepEqual(references('the standard, section 40 and section 2'), ['2']);
  assert.deepEqual(references('sections 9c and 15'), ['9c', '15']);
});

test('the run bound is defined once, in section 2', () => {
  const at = text.indexOf('**The run bound.**');
  assert.ok(at > 0);
  assert.equal(text.indexOf('**The run bound.**', at + 1), -1);
  const sec2 = text.indexOf('## 2. ');
  const sec3 = text.indexOf('## 3. ');
  assert.ok(at > sec2 && at < sec3);
  const rest = text.slice(sec3);
  for (const m of rest.matchAll(/run bound/g)) {
    const near = rest.slice(m.index, m.index + 40);
    assert.match(near, /^run bound\s+\(section 2\)/);
  }
});
