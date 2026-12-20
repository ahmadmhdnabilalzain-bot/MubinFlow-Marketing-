// The image-gateway gate (4sg) reads host names built from parts so the
// scans of 4pa, 4pc and 4pq do not read its own file as a call site; a
// real call site is still caught. The planted sites are built from parts
// for the same reason.
import test from 'node:test';
import assert from 'node:assert/strict';
import { scanText } from './check-ui-bans.mjs';

const P = (...a) => a.join('');
const G = P('https://generative', 'language.google', 'apis.com/v1/models/');
const I = P('https://api.ideo', 'gram.ai/generate');
const F = P('https://queue.fal', '.run/some/endpoint');
const rules = (text) => scanText('tools/x.mjs', text)
  .map((f) => f.rule);

test('a direct Google image call is still caught', () => {
  assert.deepEqual(rules(`fetch('${G}imagen-4:predict');`),
    ['image-gateway']);
});

test('a direct call to another image host is still caught', () => {
  assert.deepEqual(rules(`fetch('${I}');`), ['image-gateway']);
  assert.deepEqual(rules(`fetch('${F}');`), ['image-gateway']);
});

test('the gateway package itself is not flagged, a plain file is clean',
  () => {
    assert.deepEqual(scanText('packages/media-gen/src/a.ts',
      `fetch('${F}');`), []);
    assert.deepEqual(rules('const x = 1;'), []);
  });
