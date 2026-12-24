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
  for (const w of ['buttons', 'navigation', 'calm', 'bold']) {
    assert.match(n, new RegExp(w));
  }
  // no family of scenes drawn in code is offered (5bc)
  for (const w of ['world', 'lighting', 'finish']) {
    assert.doesNotMatch(n, new RegExp(`\\b${w}\\b`), w);
  }
});

test('a scene family drawn in code picks nothing', async () => {
  const r = await pickLines({ elementFamily: 'lighting',
    elementMood: 'calm' });
  assert.doesNotMatch(r.text ?? '', /scene\//);
});

test('the maker input holds only the concept family', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ce-'));
  const cf = path.join(dir, 'c.json');
  const c = { id: 'c1', centralIdea: 'one idea', palette: ['112233'],
    layout: ['hero'], heroTreatment: 'glass', lookAndFeel: 'calm',
    elementFamily: 'buttons', elementMood: 'bold' };
  fs.writeFileSync(cf, JSON.stringify({ body: { landingConcepts: [c] } }));
  const order = { client: 'c', brand: { kind: 'existing' }, picks: [],
    records: [{ artifact: 'website-concept', files: [cf] }] };
  const r = await makersFor({ live: false })['website-concept-pictures'](
    { order, file: path.join(dir, 'o.json'), jobNumber: 'j' });
  const lines = r.plan.task.split('[DATA elements')[1].split('\n')
    .filter((l) => l.startsWith('- '));
  assert.ok(lines.length > 0);
  for (const l of lines) assert.match(l, /\(buttons\)/);
});

// the style and look kinds (gap-lib-style): optional unless the order
// places a style system or a shader, then required
import { neededFields } from './lib/concept-elements.mjs';

test('style and look are required only where the order places one', () => {
  assert.deepEqual(neededFields({}), ['elementFamily', 'elementMood']);
  assert.deepEqual(neededFields({ blocks: ['style-system'] }),
    ['elementFamily', 'elementMood', 'styleFamily']);
  assert.deepEqual(neededFields({ blocks: ['shader-ink', { id: 'hero' }] }),
    ['elementFamily', 'elementMood', 'lookFamily']);
  const both = neededFields({ blocks: ['style-system', 'shader-ink'] });
  assert.deepEqual(both.slice(2), ['styleFamily', 'lookFamily']);
});

test('a style or look family is checked, required when placed',
  async () => {
  const st = (await pickLines({})).ok;
  assert.equal(st, true);
  const none = elementAskFaults([ok], {});
  assert.deepEqual(none, []);
  const need = elementAskFaults([ok], { blocks: ['style-system',
    'shader-ink'] }).join('\n');
  assert.match(need, /concept c1: name styleFamily, one of/);
  assert.match(need, /concept c1: name lookFamily, one of/);
  const bad = elementAskFaults([{ ...ok, styleFamily: 'zoos',
    lookFamily: 'fog' }], {}).join('\n');
  assert.match(bad, /styleFamily "zoos" is not held/);
  assert.match(bad, /lookFamily "fog" is not held/);
});

test('a style and a look reach the maker input', async () => {
  const sf = (await import(
    '../packages/ui-library/src/style-catalogue.ts'));
  const lf = (await import(
    '../packages/shader-library/src/look-catalogue.ts'));
  const styleFam = sf.marketingStyleFamilies()[0];
  const lookFam = lf.lookFamilies()[0];
  const r = await pickLines({ elementFamily: 'buttons', styleFamily:
    styleFam, lookFamily: lookFam });
  assert.equal(r.ok, true, r.message);
  assert.match(r.text, /ui-elements\//);
  assert.match(r.text, new RegExp(`style/\\S+ \\(${styleFam}\\)`));
  assert.match(r.text, new RegExp(`look/\\S+ \\(${lookFam}\\)`));
  assert.match(elementNote(), /styleFamily.*lookFamily/s);
});
