// 5bb as settled: the design names the pages that carry the depth, the
// plan keeps them, and a render never counts as a film.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { richTask } from './lib/rich-ask.mjs';
import { planFromRecords, richProblems }
  from './lib/rich-media-record.mjs';

const refs = ['https://example.com'];
const live = [{ kind: 'live-3d', why: 'x' }];

test('5bb: the design step is asked which pages carry it', () => {
  assert.match(richTask({}), /"pages"/);
});

test('5bb: a design may name pages, never a policy or a form', () => {
  const at = (pages) => richProblems({ routes: live, references: refs,
    pages }).join();
  assert.equal(at(undefined), '');
  assert.equal(at(['projects', 'marketing']), '');
  for (const p of ['privacy', 'terms', 'contact', 'booking', 'checkout']) {
    assert.match(at([p]), /needs none/, p);
  }
  assert.match(at('projects'), /list of page names/);
});

const built = (pages, files) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'pages-'));
  fs.mkdirSync(path.join(dir, 'en'));
  for (const f of files) fs.writeFileSync(path.join(dir, 'en', f),
    'canvas.getContext("webgl2"); load("m.glb")');
  fs.writeFileSync(path.join(dir, 'm.glb'), 'a supplied model');
  const order = { records: [{ artifact: 'website-design', kind: 'make',
    richMedia: { routes: live, references: refs, pages } }] };
  return planFromRecords(order, dir);
};

test('5bb: the plan keeps the named pages', () => {
  const r = built(['projects'], ['index.html', 'projects.html']);
  assert.deepEqual(r.problems, []);
  assert.deepEqual(r.plan.pages, ['projects']);
});

test('5bb: a named page the build lacks is refused', () => {
  assert.match(built(['projects'], ['index.html']).problems.join(),
    /names the page projects and the build holds none/);
});

test('5bb: a file rendered from a model is no film', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'film-'));
  const src = path.join(dir, 'r.mp4');
  fs.writeFileSync(src, 'x');
  const order = { records: [{ artifact: 'website-motion', kind: 'make',
    files: [src], renderedFrom: 'm.glb' }, { artifact: 'website-design',
    kind: 'make', richMedia: { references: refs,
      routes: [{ kind: 'film', why: 'x' }] } }] };
  assert.match(planFromRecords(order, dir).problems.join(),
    /no film file made for this order/);
});
