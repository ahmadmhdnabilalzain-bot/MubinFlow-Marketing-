// LEDGER 4tj: we sell no templates, theme packs or ready-made sector
// sites; every design is made for its client from the brief. The
// website makers never offer a stored layout as a deliverable: no
// order-facing code reaches the template package, and a maker with no
// filed concept makes nothing instead of falling back on a layout.
import './lib/gate-testkit.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { makersFor, conceptOf } from './lib/website-makers.mjs';
import { buildMaker } from './lib/website-build-maker.mjs';

const root = new URL('..', import.meta.url).pathname;
const WALK_SKIP = new Set(['node_modules', '.next', 'dist']);

function files(dir, ok) {
  const out = [];
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const f = path.join(dir, e.name);
    if (e.isDirectory()) {
      if (!WALK_SKIP.has(e.name)) out.push(...files(f, ok));
    } else if (ok(f)) out.push(f);
  }
  return out;
}

/** Order-facing code: makers, steps, delivery, the client app. */
const REACH = [
  ['tools/lib',
    (f) => /(website|concept|council|preview|visual-flow)[^/]*\.mjs$/
      .test(f)],
  ['packages/worker-service/src', (f) => f.endsWith('.ts')],
  ['packages/marketing/src/marketing/services',
    (f) => /(zip|council|concept|first-shot|make|order)[^/]*\.ts$/.test(f)],
  ['apps/web/src', (f) => /\.tsx?$/.test(f) && !f.includes('/gallery/')],
];
const STORED = new RegExp('page-templates|MARKETING_TEMPLATES|'
  + 'marketingTemplate(?:ById|Render|Parts|Controls)');

test('no order-facing code reaches the stored template package', () => {
  const hits = [];
  for (const [dir, ok] of REACH) {
    for (const f of files(path.join(root, dir), ok)) {
      if (STORED.test(fs.readFileSync(f, 'utf8'))) {
        hits.push(path.relative(root, f));
      }
    }
  }
  assert.deepEqual(hits, []);
});

const ORDER = { records: [], picks: [], spend: null };
const ctx = { order: ORDER, jobNumber: 'J', file: '/tmp/x/order.json' };

test('every maker with no filed concept makes nothing', async () => {
  for (const [step, make] of Object.entries(makersFor({ live: true,
    ask: async () => { throw new Error('asked'); } }))) {
    if (step === 'floor-guidelines') continue;
    const r = await make(ctx);
    assert.equal(r.ok, false, step);
    assert.equal(r.records, undefined, step);
  }
});

test('a dry maker plans from the concept and files no layout', async () => {
  const concept = { id: 'c1', centralIdea: 'one idea', palette: ['112233'],
    layout: ['hero'], heroTreatment: 'glass', lookAndFeel: 'calm' };
  const read = () => ({ body: { landingConcepts: [concept] } });
  const order = { records: [{ artifact: 'website-concept',
    files: ['c.json'] }], picks: [{ concept: 'c1' }] };
  assert.equal(conceptOf(order, read).id, 'c1');
  const r = await buildMaker({ live: false, read })({ ...ctx, order });
  assert.equal(r.ok, false);
  assert.equal(r.records, undefined);
  assert.match(r.plan.task, /one idea/);
  // The carried bans may name templates ("- No ... template cards");
  // the task itself must not point the maker at one.
  const own = r.plan.task.split('\n').filter((l) => !/^- No /.test(l));
  assert.doesNotMatch(own.join('\n'), /template/i);
});

test('planted: the scan would catch a template import', () => {
  assert.ok(STORED.test("import x from '@payroll/page-templates'"));
  assert.ok(STORED.test('marketingTemplateById(id)'));
  assert.equal(STORED.test('const concept = conceptOf(order)'), false);
});
