// A refused picture's other models are the ones the craft table and the
// allow-list name, and each is rendered through its own typed fal door.
// The network is a stand-in: nothing is paid.
import './lib/gate-testkit.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { craftMap } from './lib/craft-handover.mjs';
import { FIRST_MODEL, otherModels, PICTURE_MODELS }
  from './lib/picture-models.mjs';
import { makeImage } from './lib/preview-image.mjs';
import { makersFor } from './lib/website-makers.mjs';

const PNG = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJ'
  + 'AAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==', 'base64');

test('the models come from the table, its default first', () => {
  const craft = craftMap();
  assert.equal(FIRST_MODEL, craft.defaultModel.picture);
  assert.equal(PICTURE_MODELS[1], craft.pictureModels.people.model);
  assert.deepEqual([...PICTURE_MODELS].sort(),
    ['flux_3_1', 'muse_image_2', 'nano_banana_3']);
  assert.deepEqual(otherModels(), PICTURE_MODELS.slice(1));
});

test('each model is asked at its own edit door', async () => {
  const doors = { nano_banana_3: 'google/nano-banana-3/edit',
    flux_3_1: 'blackforestlabs/flux-3.1/edit-image',
    muse_image_2: 'meta/muse-image-2/edit' };
  for (const model of PICTURE_MODELS) {
    let endpoint;
    await makeImage({ model, prompt: 'A warm bakery counter at dawn, soft '
      + 'window light from the left, shallow focus.', refs: [{
      label: 'wordmark', bytes: PNG }] }, { check: { notes: [],
      sections: [] }, run: async (_c, op) => {
      endpoint = op.endpoint;
      return { ok: true, files: [PNG], cost: 1 };
    } });
    assert.equal(endpoint, doors[model]);
  }
});

test('the website maker has a door for every listed model', async () => {
  const make = makersFor({})['website-visuals'];
  for (const model of otherModels()) {
    const r = await make({ model, order: { records: [] }, step:
      'website-visuals', file: '/nowhere/order.json' });
    assert.doesNotMatch(r.message, /no picture seam/);
  }
});
