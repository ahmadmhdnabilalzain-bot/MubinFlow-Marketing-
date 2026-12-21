// LIB-11: the concept step chooses elementFamily and elementMood from
// what the registered catalogues hold. Free: no model call.
import './lib/gate-testkit.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { register } from 'tsx/esm/api';
import { elementAskFaults, elementNote } from './lib/concept-elements.mjs';
import { makersFor, pickLines } from './lib/website-makers.mjs';

register();
const ok = { id: 'c1', elementFamily: 'buttons', elementMood: 'calm' };

test('a concept that names a held family and mood passes', () => {
  assert.deepEqual(elementAskFaults([ok]), []);
});

test('an invalid or missing value is refused in words', () => {
  const f = elementAskFaults([{ id: 'c2', elementFamily: 'sofas',
    elementMood: 'loud' }, { id: 'c3' }]).join('\n');
  assert.match(f, /concept c2: elementFamily "sofas" is not held/);
  assert.match(f, /concept c2: elementMood "loud" is not held/);
  assert.match(f, /concept c3: name elementFamily, one of/);
  assert.match(f, /concept c3: name elementMood, one of/);
});

test('the writer is told the valid values of both kinds', () => {
  const n = elementNote();
  for (const w of ['buttons', 'navigation', 'world', 'lighting',
    'finish', 'calm', 'bold']) assert.match(n, new RegExp(w));
});

test('the scene kind is registered and answers by family', async () => {
  const r = await pickLines({ elementFamily: 'lighting',
    elementMood: 'calm' });
  assert.equal(r.ok, true);
  assert.match(r.text, /scene\/lighting\.\w+ \(lighting\)/);
  assert.doesNotMatch(r.text, /ui-elements\//);
});

test('the maker input holds only the concept family', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ce-'));
  const cf = path.join(dir, 'c.json');
  const c = { id: 'c1', centralIdea: 'one idea', palette: ['112233'],
    layout: ['hero'], heroTreatment: 'glass', lookAndFeel: 'calm',
    elementFamily: 'finish', elementMood: 'bold' };
  fs.writeFileSync(cf, JSON.stringify({ body: { landingConcepts: [c] } }));
  const order = { client: 'c', brand: { kind: 'existing' }, picks: [],
    records: [{ artifact: 'website-concept', files: [cf] }] };
  const r = await makersFor({ live: false })['website-concept-pictures'](
    { order, file: path.join(dir, 'o.json'), jobNumber: 'j' });
  const lines = r.plan.task.split('[DATA elements')[1].split('\n')
    .filter((l) => l.startsWith('- '));
  assert.ok(lines.length > 0);
  for (const l of lines) assert.match(l, /^- scene\/finish\.\w+ \(finish\)/);
});
