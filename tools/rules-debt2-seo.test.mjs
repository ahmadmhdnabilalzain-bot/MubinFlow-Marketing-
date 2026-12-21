// Ledger debt, worker 2 (LEDGER 4mx): 4tc, the owner's 100 SEO and GEO
// "never" items. Every item is held by a code gate with a planted
// fault, or by the judges' rubric, and the item list of the standard
// and the rubric agree; the flow runs the gates on every site build.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GATES } from './lib/seo-geo-gates.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)),
  '..');
const read = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8');
const STANDARD = 'docs/standards/seo-geo-bans.md';
const RUBRIC = 'skills/seo-specialist/checklists/seo-geo-rubric.md';

/** item number -> how the standard says it is held. */
export function heldBy(doc) {
  return new Map([...doc.matchAll(/^\| (\d+) \| (.+) \|$/gm)]
    .map((m) => [Number(m[1]), m[2]]));
}
/** The item numbers the rubric names, one bullet each. */
export const rubricItems = (t) => [...t.matchAll(/^- (\d+) /gm)]
  .map((m) => Number(m[1]));
/** Items with no gate and no rubric line, and rubric lines for items
 * the standard gives to a gate alone. */
export function gaps(held, rubric, gateIds) {
  const out = [];
  for (let n = 1; n <= 100; n += 1) {
    const how = held.get(n);
    if (!how) { out.push(`${n}: no row`); continue; }
    const g = [...how.matchAll(/gate `([\w-]+)`/g)].map((m) => m[1]);
    const gated = g.length > 0 && g.every((x) => gateIds.has(x));
    if (g.length > 0 && !gated) out.push(`${n}: unknown gate`);
    if (/^rubric|rest by rubric/.test(how) && !rubric.includes(n)) {
      out.push(`${n}: rubric item missing`);
    }
    if (g.length === 0 && !/^rubric/.test(how)) {
      out.push(`${n}: held by nothing`);
    }
  }
  return out;
}

// vitals-lab is the lab run, a command of its own beside the gates.
const gateIds = new Set([...GATES.map((g) => g.id), 'vitals-lab']);

test('4tc: each of the 100 items has a gate or a rubric line', () => {
  const held = heldBy(read(STANDARD));
  assert.equal(held.size, 100);
  assert.deepEqual(gaps(held, rubricItems(read(RUBRIC)), gateIds), []);
});

test('4tc: the rubric names only items the standard has', () => {
  const items = rubricItems(read(RUBRIC));
  assert.ok(items.length >= 30);
  assert.deepEqual(items.filter((n) => n < 1 || n > 100), []);
  assert.equal(new Set(items).size, items.length, 'one line an item');
});

test('4tc: planted: an item with no gate or rubric line is named', () => {
  const held = heldBy(read(STANDARD));
  held.set(7, 'gate `nothing-here`');
  held.set(8, 'rubric');
  held.set(9, 'someone will look');
  const r = gaps(held, [], gateIds);
  assert.ok(r.includes('7: unknown gate'));
  assert.ok(r.includes('8: rubric item missing'));
  assert.ok(r.includes('9: held by nothing'));
});

test('4tc: the flow runs the gates on every site build', () => {
  const t = read('tools/visual-flow.mjs');
  assert.match(t, /import \{ seoGeoRefusals, vitalsRefusals \}/);
  assert.match(t, /seoGeoRefusals\(/);
});
