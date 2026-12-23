// The deploy installs what the reframe step and the captions need: the
// pinned requirement files hold OpenCV and pysubs2, and the runbook
// names every file and variable. A test here fails when a pin or a
// runbook line is dropped.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { missingNeeds, needText } from './lib/py-need.mjs';

const root = new URL('..', import.meta.url).pathname;
const read = (f) => fs.readFileSync(root + f, 'utf8');
const book = read('docs/plan/deploy-runbook.md');

test('the pinned requirements hold OpenCV and pysubs2', () => {
  const t = read('tools/py/requirements.txt');
  assert.match(t, /^opencv-python-headless==\d/m);
  assert.match(t, /^pysubs2==\d/m);
});

test('the runbook installs each file and sets each variable', () => {
  for (const f of ['tools/py/requirements.txt',
    'packages/captions/py/requirements.txt',
    'packages/video-tools/py/requirements.txt']) {
    assert.ok(fs.existsSync(root + f), f);
    assert.ok(book.includes(`pip install -r ${f}`), `runbook: ${f}`);
  }
  for (const v of ['REFRAME_PYTHON', 'CAPTIONS_PYTHON',
    'VIDEO_TOOLS_PYTHON']) assert.ok(book.includes(v), v);
  assert.ok(book.includes('marketing-studio assets'));
});

test('a missing package is named in words with its install line', () => {
  const w = missingNeeds('/nonexistent/python', ['opencv', 'pysubs2']);
  assert.equal(w.length, 2);
  assert.match(w[0], /opencv-python-headless .*pip install -r tools\/py/);
  assert.match(w[1], /pysubs2/);
  assert.match(needText(w), /lacks what the test needs/);
});

test('the deploy image installs them too, and sets the variables', () => {
  const t = read('packages/host-prod/deploy/Dockerfile');
  // each pip install command, its continued lines joined
  const installs = t.replace(/\\\n\s*/g, ' ').split(/\n|&&/)
    .filter((c) => /\/pip install /.test(c));
  for (const f of ['tools/py/requirements.txt',
    'packages/captions/py/requirements.txt',
    'packages/video-tools/py/requirements.txt']) {
    assert.ok(installs.some((c) => c.includes(` -r ${f} `)),
      `Dockerfile: ${f}`);
  }
  for (const v of ['REFRAME_PYTHON', 'CAPTIONS_PYTHON',
    'VIDEO_TOOLS_PYTHON']) assert.match(t, new RegExp(`${v}=/opt/`), v);
  assert.ok(t.includes('marketing-studio assets'));
});
