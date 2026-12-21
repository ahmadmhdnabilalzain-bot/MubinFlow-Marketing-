import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import test from 'node:test';
import { buildJson, buildPages, wrap } from './lib/web-blocks-gen.mjs';

const tsx = (file, ...args) => spawnSync('node',
  ['--import', 'tsx', file, ...args],
  { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });

const probe = tsx('tools/web-blocks-probe.mjs');
const report = probe.status === 0 ? JSON.parse(probe.stdout) : null;

test('the probe runs', () => {
  assert.equal(probe.status, 0, probe.stderr);
});

test('every web-b folder and listed package has valid descriptors', () => {
  assert.deepEqual(report.problems, []);
  assert.ok(report.blocks >= 40, `only ${report.blocks} blocks`);
  assert.ok(report.folders.length >= 17);
});

test('the catalogue on disk is what the packages list', () => {
  const r = tsx('tools/gen-web-blocks.mjs', '--check');
  assert.equal(r.status, 0, r.stderr);
});

test('wrap keeps every line within the width', () => {
  const lines = wrap('one two three four five six seven eight nine ten', 14);
  assert.ok(lines.every((l) => l.length <= 14));
  assert.equal(lines.join(' '), 'one two three four five six seven eight '
    + 'nine ten');
});

test('json and pages are stable for the same blocks', () => {
  const d = {
    id: 'demo-block', package: '@x/demo', family: 'demo', kind: 'mount',
    mount: 'mountDemo', what: 'A demonstration block that does one thing '
      + 'and is long enough to wrap onto a second line of the file.',
    props: { type: 'object', properties: {
      n: { type: 'number', default: 1, minimum: 0, maximum: 2,
        description: 'A number' } } },
    budget: { gzipBytes: 100 }, reducedMotion: 'A still.',
    rtl: { supported: true, how: 'Nothing to mirror.' },
    fallback: 'An img.', needs: ['none'],
  };
  const a = buildJson([d]), b = buildJson([d]);
  assert.equal(a, b);
  assert.deepEqual(buildPages([d]), buildPages([d]));
  for (const text of [a, ...Object.values(buildPages([d]))]) {
    for (const l of text.split('\n')) assert.ok(l.length <= 80, l);
  }
  const doc = JSON.parse(a);
  assert.equal(doc.count, 1);
  assert.equal(doc.blocks[0].what.join(' '), d.what);
  assert.equal(doc.blocks[0].props.properties.n.description, undefined);
});

test('blocks are sorted by id in the JSON', () => {
  const mk = (id) => ({ id, package: 'p', family: 'f', kind: 'mount',
    mount: 'm', what: 'w', props: { type: 'object', properties: {} },
    budget: { gzipBytes: 1 }, reducedMotion: 'r',
    rtl: { supported: true, how: 'h' }, fallback: 'f', needs: ['none'] });
  const doc = JSON.parse(buildJson([mk('b-two'), mk('a-one')]));
  assert.deepEqual(doc.blocks.map((b) => b.id), ['a-one', 'b-two']);
});
