import test from 'node:test';
import assert from 'node:assert/strict';
import { detectStack, summarise, ruleIds } from './detect-stack.mjs';

test('finds three, gsap and next from urls, text and globals', () => {
  const r = detectStack({
    urls: ['https://x.ae/_next/static/a.js', 'https://x.ae/three.module.js'],
    texts: ['new WebGLRenderer({antialias:!0});new BufferGeometry;',
      'gsap.registerPlugin(ScrollTrigger)'],
    globals: ['gsap'],
  });
  const ids = r.map((f) => f.id);
  for (const id of ['three', 'gsap', 'scrolltrigger', 'next']) {
    assert.ok(ids.includes(id), id);
  }
  assert.match(summarise(r), /three\(text\+url\)/);
});

test('empty and unrelated input find nothing and never throw', () => {
  assert.deepEqual(detectStack(), []);
  assert.deepEqual(detectStack({ texts: ['function a(){return 1}'] }), []);
  assert.ok(ruleIds().length > 30);
  // a renderer name alone is not enough to call a page three.js
  const lone = detectStack({ texts: ['class WebGLRenderer{}'] });
  assert.ok(!lone.some((f) => f.id === 'three'));
});
