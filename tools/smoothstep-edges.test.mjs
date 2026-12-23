// smoothstep with reversed edges is undefined in GLSL ES (follow-ups
// 3B, item 1). Written as two number literals, a reversed pair fails.
import test from 'node:test';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { reversedEdges, reversedEdgesInPackages }
  from './lib/smoothstep-edges.mjs';

test('detector: a reversed pair of literals is found', () => {
  const r = reversedEdges('float a=smoothstep(.9,.1,x);');
  assert.equal(r.length, 1);
  assert.match(r[0].call, /smoothstep\(\.9,\.1/);
});

test('detector: negatives, spaces and new lines are read', () => {
  assert.equal(reversedEdges('smoothstep( 0. , -.5 ,x)').length, 1);
  assert.equal(reversedEdges('smoothstep(1.4,\n0.,\nlength(p))').length, 1);
  assert.equal(reversedEdges('smoothstep(.4,.4,x)').length, 1);
});

test('detector: the safe forms are left alone', () => {
  assert.equal(reversedEdges('1.-smoothstep(.1,.9,x)').length, 0);
  assert.equal(reversedEdges('smoothstep(-.4,.9,t)').length, 0);
  assert.equal(reversedEdges('smoothstep(w,w*.4,d)').length, 0);
  assert.equal(reversedEdges('mysmoothstep(.9,.1,x)').length, 0);
});

test('no shader in packages/*/src has reversed literal edges', () => {
  const root = fileURLToPath(new URL('..', import.meta.url));
  assert.deepEqual(reversedEdgesInPackages(root), []);
});
