// HorizonX full study, part b (lab/w-hx-b): the rows in
// org/horizonx-catalogue/b.json must each say what we hold or what is
// missing, name only files that exist, and point at captures that are
// in the private references list. Part c owns the all-parts test.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseList } from './lib/references.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)),
  '..');
const FAMILIES = new Set(['template', 'section', 'component',
  'design-system', 'dashboard', 'ui-kit', '3d-site', 'texture', 'shader',
  'mockup', 'image-effect', 'cursor', 'orb', 'sound', 'icon', 'logo',
  'game-asset', 'tool-editor', 'agent-interface', 'docs', 'other']);
const BASE = 'https://horizonx.so/explore/';

/** Problems in rows; `exists` and `listed` are injected for tests. */
export function problems(rows, exists, listed) {
  const bad = [];
  const seen = new Set();
  for (const r of rows) {
    const id = r.slug || '(no slug)';
    if (!r.slug) bad.push(`${id}: no slug`);
    if (seen.has(r.slug)) bad.push(`${id}: twice`);
    seen.add(r.slug);
    if ([].concat(r.url).join('') !== BASE + r.slug) {
      bad.push(`${id}: url is not ${BASE}<slug>`);
    }
    if (!FAMILIES.has(r.family)) bad.push(`${id}: family ${r.family}`);
    const held = Array.isArray(r.ours) && r.ours.length > 0;
    if (!held && !r.gap) bad.push(`${id}: neither ours nor gap`);
    if (r.gap && !(r.gap.reason && r.gap.unit)) {
      bad.push(`${id}: gap without reason and unit`);
    }
    for (const f of r.ours || []) {
      if (!exists(f)) bad.push(`${id}: held file missing: ${f}`);
    }
    const c = r.capture || {};
    if (!c.notSeen && !(c.files && c.files.length)) {
      bad.push(`${id}: capture has neither files nor a reason`);
    }
    for (const f of c.files || []) {
      if (!listed.has(`lab/w-hx-b/shots/${r.slug}/${f}`)) {
        bad.push(`${id}: capture not in shots.sha256: ${f}`);
      }
    }
  }
  return bad;
}

const rows = JSON.parse(fs.readFileSync(
  path.join(ROOT, 'org/horizonx-catalogue/b.json'), 'utf8'));
const listPath = 'lab/w-hx-b/shots.sha256';
const listed = new Set(parseList(fs.readFileSync(
  path.join(ROOT, listPath), 'utf8'), listPath).map((e) => e.path));
const exists = (f) => fs.existsSync(path.join(ROOT, f));

test('part b rows are complete and honest', () => {
  assert.ok(rows.length > 3000, `rows: ${rows.length}`);
  assert.deepEqual(problems(rows, exists, listed), []);
});

test('the checker catches each planted fault', () => {
  const one = { slug: 'x', url: [BASE, 'x'], family: 'sound',
    ours: ['README.md'], capture: { notSeen: 'why' } };
  const run = (change) => problems([{ ...one, ...change }], exists, listed);
  assert.deepEqual(run({}), []);
  assert.match(run({ ours: [], gap: undefined })[0], /neither/);
  assert.match(run({ ours: ['no/such/file.ts'] })[0], /missing/);
  assert.match(run({ family: 'pictures' })[0], /family/);
  assert.match(run({ capture: {} })[0], /neither files nor/);
  assert.match(run({ capture: { files: ['a.png'] } })[0],
    /not in shots/);
  assert.match(run({ url: 'https://horizonx.so/other' })[0], /url/);
});
