import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import './lib/logo-tsx.mjs';
import {
  buildSymbolRequest, clicheHits, ideaFaults, modelFaults, symbolFaults,
} from './lib/logo-symbol.mjs';
import { makeSymbol } from './lib/logo-symbol-road.mjs';
import { makeRoutes } from './lib/logo-routes.mjs';
import {
  shapePicture, standInGuide, standInIdea, standInSymbols,
} from './lib/logo-symbol-sample.mjs';

const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'symbol-'));
const ports = () => standInSymbols(standInGuide(tmp()));
const idea = standInIdea(0);

test('an idea says what, why and what rivals use, and names no cliché',
  () => {
    assert.deepEqual(ideaFaults(idea), []);
    assert.equal(ideaFaults({}).length, 4);
    // a cliche word is a note to the reader, not a fault (5br)
    const rocket = { ...idea, subject: 'a rocket over a cup' };
    assert.deepEqual(ideaFaults(rocket), []);
    assert.match(clicheHits(rocket.subject).map((c) => c.tag).join(),
      /rocket/);
    assert.match(ideaFaults({ ...idea, subject:
      'shape M10 10L20 20 30 30Z of a door' }).join(), /paths/);
  });

test('no model without a complete guide record is asked (5aw)', () => {
  const root = tmp();
  for (const m of ['nano_banana_3', 'flux_3_1', 'muse_image_2']) {
    assert.match(modelFaults(m, root).join(), /guide record/);
  }
  assert.equal(buildSymbolRequest(idea, 'nano_banana_3', root).ok, false);
});

test('the request asks one flat one-colour symbol, no letters', () => {
  const r = buildSymbolRequest(idea, 'nano_banana_3', standInGuide(tmp()));
  assert.equal(r.ok, true);
  const p = r.request.body.prompt;
  assert.match(p, /single solid black colour/);
  assert.match(p, /plain white ground/);
  assert.doesNotMatch(p, /gradient|mock|letter|text/i);
  assert.equal(r.request.endpoint, 'google/nano-banana-3');
  assert.ok(r.request.costUsd > 0);
});

test('a symbol with no request behind it is refused', async () => {
  const made = await makeSymbol(idea, { ports: ports() });
  assert.equal(made.ok, true, made.faults?.join());
  const s = made.symbol;
  assert.deepEqual(symbolFaults(s), []);
  assert.match(symbolFaults({ ...s, request: undefined }).join(),
    /no picture request/);
  assert.match(symbolFaults({ master: { d: 'M0 0L9 9Z' } }).join(),
    /refused/);
  assert.match(symbolFaults({ ...s, master: { ...s.master,
    d: 'M0 0L9 9Z' } }).join(), /drawn as paths/);
});

test('no paid picture without a judge; a figure only flags (4ys)', async () => {
  let asked = 0;
  const p = { ...ports(), picture: async () => { asked += 1;
    return { bytes: shapePicture(0) }; } };
  const no = await makeSymbol(idea, { ports: { ...p,
    judge: async () => ({ verdict: 'reject', reasons: ['ban 3'] }) } });
  assert.equal(no.ok, false);
  assert.equal((await makeSymbol(idea, { ports: { ...p,
    judge: undefined } })).ok, false);
  assert.equal(asked, 0);
  await makeSymbol(idea, { ports: { ...p, maxUsd: 0 } });
  assert.ok(asked > 0);
});

test('a picture that fails its checks is not kept', async () => {
  const made = await makeSymbol(idea, { ports: { ...ports(),
    read: async () => 'ZC' } });
  assert.equal(made.ok, false);
  assert.match(made.faults.join(), /letters/);
});

test('routes are refused when no picture maker is wired', async () => {
  const r = await makeRoutes({ brief: {}, name: 'x',
    ask: async () => assert.fail('no call') });
  assert.equal(r.ok, false);
  assert.match(r.problems.join(), /5be/);
});
