// A logo order has an end: its rounds are set, the most it can call is
// written before the first call, and the call past it is refused.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import './lib/logo-tsx.mjs';
import { MOST, ROUNDS, roundMeter } from './lib/logo-rounds.mjs';
import { judgePort, picturePort } from './lib/logo-symbol-ports.mjs';
import { buildSymbolRequest } from './lib/logo-symbol.mjs';
import { shapePicture, standInGuide, standInIdea, standInSymbols } from
  './lib/logo-symbol-sample.mjs';
import { standInRoutes } from './lib/logo-standin-routes.mjs';
import { makeRoutes } from './lib/logo-routes.mjs';
import { config } from './lib/pre-make.mjs';
import { config as loop, emptyReview } from './lib/gen-loop-testkit.mjs';

const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'rounds-'));
const written = (dir) => JSON.parse(fs.readFileSync(
  path.join(dir, 'order-file', 'rounds.json'), 'utf8'));

test('the most an order may call is far below the old 1,216', () => {
  assert.equal(ROUNDS.lettering, 2);
  assert.ok(MOST.calls < 400, String(MOST.calls));
  assert.ok(MOST.pictures <= 36, String(MOST.pictures));
});

test('the worst case is on disk before the first call is made',
  async () => {
    const dir = tmp();
    const ask = async () => {
      assert.deepEqual(written(dir).most, MOST);
      return { text: '{"verdict":"approve","reasons":[]}' };
    };
    await judgePort({ dir, d: { ask } })({ idea: {}, rubric: 'r' });
    assert.equal(written(dir).made.calls, 1);
  });

test('the call past the most is refused and not made', () => {
  const dir = tmp(), take = roundMeter(dir);
  for (let i = 0; i < MOST.calls; i++) take('calls');
  assert.throws(() => take('calls'), /rounds are used up/);
  assert.throws(() => roundMeter(dir)('calls'), /rounds are used up/);
});

test('one prompt is written for an idea, then each candidate is drawn',
  async () => {
    const asked = [], ran = [];
    const { request } = buildSymbolRequest(standInIdea(0), 'nano_banana_3',
      standInGuide(tmp()));
    const ask = async (c) => {
      asked.push(c.step);
      return c.step === 'review' && c.carried ? emptyReview(c)
        : { text: request.body.prompt, model: c.model };
    };
    const picture = picturePort({ job: 'C-1-J1', dir: tmp(), maxUsd: 1,
      d: { ask, loop: loop(false),
        premake: { ...config(), visualMaking: { paused: false } },
        run: async (o) => { ran.push(o);
          return { bytes: shapePicture(0), costUsd: 0.06 }; } } });
    await picture(request);
    const first = asked.length;
    await picture(request);
    assert.equal(asked.length, first);
    assert.equal(ran.length, 2);
    assert.notEqual(ran[0].planId, ran[1].planId);
  });

test('a set wrong in its words pays for no picture', async () => {
  let pictures = 0;
  const base = standInSymbols(standInGuide(tmp()));
  const routes = standInRoutes(1).routes.map((r) => ({ ...r,
    palette: { ...r.palette, primary: '#cc3333' } }));
  const got = await makeRoutes({ brief: {}, name: 'Olive',
    ask: async () => JSON.stringify({ routes }),
    symbols: { ...base, picture: async (q) => { pictures++;
      return base.picture(q); } } });
  assert.equal(got.ok, false);
  assert.match(got.problems.join(), /colour world/);
  assert.equal(pictures, 0);
});
