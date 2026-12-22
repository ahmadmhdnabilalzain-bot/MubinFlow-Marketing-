// 4zm: the two added picture models are priced by their own rows; another
// Flux, or a size with no row, is never priced as 3.1.
import test from 'node:test';
import assert from 'node:assert/strict';
import { estimateCall } from './lib/usage-meter.mjs';

const call = (path, json) => estimateCall({ provider: 'fal', method: 'POST',
  url: `https://queue.fal.run/${path}`, host: 'queue.fal.run',
  path: `/${path}`, json });

test('Flux 3.1 and Muse Image 2 are priced by their rows', () => {
  const flux = call('blackforestlabs/flux-3.1/edit-image',
    { resolution: '2k' });
  assert.equal(flux.micros, 60000);
  assert.equal(call('meta/muse-image-2/edit', {}).micros, 10000);
});

test('an unknown Flux or size falls to no-row, never 3.1\'s price', () => {
  for (const [p, json] of [['blackforestlabs/flux-3.2/text-to-image', {}],
    ['blackforestlabs/flux-3.10/text-to-image', {}],
    ['blackforestlabs/flux-3.1/text-to-image', { resolution: '8k' }]]) {
    const got = call(p, json);
    assert.equal(got.basis, 'no-row', p);
    assert.equal(got.micros, null, p);
  }
});

test('Nano Banana 3 is priced by the size asked', () => {
  const at = (resolution, n = 1) => call('google/nano-banana-3',
    { num_images: n, ...(resolution ? { resolution } : {}) });
  for (const [size, tokens] of [[undefined, 1120], ['1K', 1120],
    ['2K', 1680], ['4K', 3780], ['8K', 11340]]) {
    assert.equal(at(size).units.images, tokens, String(size));
    assert.ok(Math.abs(at(size).micros - tokens * 35.294) < 1, size);
  }
  assert.equal(at('2K', 2).units.images, 3360);
  assert.equal(at('16K').basis, 'no-row');
});
