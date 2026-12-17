// w-hx-d3: rows of HorizonX study part d, share index i % 3 == 1.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const rows = JSON.parse(fs.readFileSync(
  new URL('../org/horizonx-catalogue/d3.json', import.meta.url), 'utf8'));
const urls = fs.readFileSync(new URL(
  '../lab/w-hx-d3/urls.txt', import.meta.url), 'utf8').split('\n')
  .filter(Boolean);
const mine = urls.filter((_, i) => i % 3 === 1);
const FAMILIES = new Set(['template', 'section', 'component',
  'design-system', 'dashboard', 'ui-kit', '3d-site', 'texture', 'shader',
  'mockup', 'image-effect', 'cursor', 'orb', 'sound', 'icon', 'logo',
  'game-asset', 'tool-editor', 'agent-interface', 'docs', 'other']);

test('the url list is the sorted part d list', () => {
  assert.deepEqual(urls, [...urls].sort());
});

test('every url of the share has exactly one row, and no other', () => {
  assert.deepEqual(rows.map((r) => r.url).sort(), [...mine].sort());
});

test('rows have a known family and a capture or a reason', () => {
  for (const r of rows) {
    assert.ok(FAMILIES.has(r.family), `${r.url}: family ${r.family}`);
    const c = r.capture;
    assert.ok(c && (c.notSeen || c.files?.length), `${r.url}: capture`);
  }
});

test('every row has ours or a gap with a reason and a unit', () => {
  for (const r of rows) {
    const held = Array.isArray(r.ours) && r.ours.length > 0;
    const gap = r.gap?.reason?.length && r.gap?.unit;
    assert.ok(held || gap, `${r.url}: neither ours nor gap`);
  }
});

test('every held file exists in this repository', () => {
  for (const r of rows) {
    for (const f of r.ours || []) {
      assert.ok(fs.existsSync(new URL(`../${f}`, import.meta.url)),
        `${r.url}: ${f} missing`);
    }
  }
});

test('no rival media path is committed', () => {
  const tracked = fs.readFileSync(new URL('../.gitignore',
    import.meta.url), 'utf8');
  assert.match(tracked, /^lab\/w-hx-d3\/shots\/$/m);
});
