// 4zm: the two added picture models are priced by their own rows; another
// Flux, or a size with no row, is never priced as 3.1.
import test from 'node:test';
import assert from 'node:assert/strict';
import { register } from 'tsx/esm/api';
import { estimateCall } from './lib/usage-meter.mjs';

// the planner is TypeScript; a plain `node --test` must load it
register();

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

const cost = (out, input = 0) => out * 35.294 + 2000 * 8.82
  + input * 1.764;
const near = (a, b, m) => assert.ok(Math.abs(a - b) < 1, `${m}: ${a} ${b}`);

test('Nano Banana 3 is priced by the size asked', () => {
  const at = (resolution, n = 1) => call('google/nano-banana-3',
    { num_images: n, ...(resolution ? { resolution } : {}) });
  for (const [size, tokens] of [[undefined, 1120], ['1K', 1120],
    ['2K', 1680], ['4K', 3780], ['8K', 11340]]) {
    near(at(size).micros, cost(tokens), String(size));
  }
  near(at('2K', 2).micros, cost(3360), 'two');
  assert.equal(at('16K').basis, 'no-row');
});

test('layers, the 2K defaults and pictures sent in are counted', () => {
  const at = (fn, body) => call(`google/nano-banana-3/${fn}`, body);
  near(at('layer-decomposition', { image_url: 'u' }).micros,
    cost(4 * 1680, 1120), 'four layers at 2K');
  near(at('layer-decomposition', { num_layers: 7, resolution: '1K' })
    .micros, cost(7 * 1120), 'seven');
  for (const fn of ['upsample', 'segment', 'dense-perception']) {
    near(at(fn, {}).micros, cost(1680), fn);
  }
  near(at('edit', { image_urls: ['a', 'b'], prompt: 'abcdefgh' }).micros,
    cost(1120, 2 + 2240), 'edit');
});

test('the meter and the planner give one figure', async () => {
  const { falCost } = await import(
    '../packages/media-gen/src/fal-cost.ts');
  const body = { prompt: 'a desk', resolution: '2K', image_urls: ['a'] };
  const planned = falCost('google/nano-banana-3/edit', body,
    { inputPictures: 1 });
  near(call('google/nano-banana-3/edit', body).micros, planned, 'same');
});
