// A logo candidate has one paid name, whether the loop draws it or it is
// drawn of the words the loop already passed. Nothing reaches the network.
import './lib/gate-testkit.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { register } from 'tsx/esm/api';
import { picturePort } from './lib/logo-symbol-ports.mjs';
import { buildSymbolRequest } from './lib/logo-symbol.mjs';
import { standInGuide, standInIdea } from './lib/logo-symbol-sample.mjs';
import { config, emptyReview, withFixed } from './lib/gen-loop-testkit.mjs';
import { openGate } from './lib/pre-make.mjs';
import { placeNow } from './lib/paid-place.mjs';
import { standInPng } from './lib/social-pictures.mjs';
import { jobDir, writeCap } from './lib/usage.mjs';

register();

test('each candidate is asked under its own piece, both roads', async () => {
  const jobs = fs.mkdtempSync(path.join(os.tmpdir(), 'logo-place-'));
  const dir = jobDir(jobs, 'INT-logo');
  fs.mkdirSync(dir, { recursive: true });
  writeCap(dir, 3);
  const { request } = buildSymbolRequest(standInIdea(0), 'nano_banana_3',
    standInGuide(path.join(dir, 'guide')));
  const places = [];
  const port = picturePort({ job: 'INT-logo', dir, maxUsd: 3,
    model: 'nano_banana_3', d: { premake: openGate(), loop: config(false),
      ask: async (c) => ({ text: c.step === 'review'
        ? (await emptyReview(c)).text : withFixed(c.task,
          request.body.prompt), model: c.model, callId: `c-${c.step}`,
      costUsd: 0 }),
      run: async () => {
        places.push(placeNow());
        return { bytes: standInPng(), costUsd: 0, paidRecords: [] };
      } } });
  await port(request);
  await port(request);
  assert.deepEqual(places, [1, 2].map((n) =>
    `logo/INT-logo/${request.id}/${n}`));
});
