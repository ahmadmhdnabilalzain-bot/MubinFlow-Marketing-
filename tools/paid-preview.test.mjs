// One preview picture is one place and take, never its words: the real
// makeImage against a stand-in maker. Nothing here reaches the network.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeImage } from './lib/preview-image.mjs';
import { inSlot } from './lib/paid-job.mjs';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import './lib/gate-testkit.mjs';
import { fakeFal, submits } from './lib/paid-kill-fal.mjs';
import { runCardStep } from './lib/card-steps.mjs';
import { cardOrder, standInDeps } from './lib/card-steps-testkit.mjs';
import { PNG } from './lib/preview-testkit.mjs';
import { jobDir, withUsage } from './lib/usage.mjs';

const JOB = 'INT-preview';

function world() {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'paid-preview-'));
  let sends = 0;
  const http = async () => { sends += 1; throw new Error('socket hang up'); };
  const deps = { check: { notes: [], sections: [] }, http };
  const rows = () => {
    const f = path.join(jobDir(root, JOB), 'held.json');
    return fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')) : [];
  };
  const run = (fn, job = JOB) => withUsage({ job, step: 'preview', root },
    fn);
  return { root, deps, rows, run, sent: () => sends };
}

const ask = (w, words, extra = {}) => w.run(() => makeImage({
  prompt: words, refs: [{ label: 'w', bytes: PNG }], planId: 'plan-1',
  ...extra }, w.deps));

test('other words under one take: one send, nothing handed, one row',
  async () => {
    const w = world();
    await assert.rejects(ask(w, 'a red jug', { place: 'o1/card-1#1' }),
      /submit went out/);
    await assert.rejects(ask(w, 'a blue jug', { place: 'o1/card-1#1' }));
    assert.equal(w.sent(), 1);
    assert.equal(w.rows().length, 1);
  });

test('a caller with no place is refused before anything is sent',
  async () => {
    const w = world();
    await assert.rejects(ask(w, 'a red jug'), /place and take/);
    assert.equal(w.sent(), 0);
  });

test('a slot names its order: the same card of two orders is two',
  async () => {
    const w = world();
    for (const order of ['o1', 'o2']) {
      await assert.rejects(inSlot(`${w.root}/${order}/order.json`,
        'card:1', () => ask(w, 'a red jug')));
    }
    assert.equal(w.sent(), 2);
  });

test('one worded place of two orders is two pictures', async () => {
  const w = world();
  for (const job of ['INT-one', 'INT-two']) {
    await assert.rejects(w.run(() => makeImage({ prompt: 'a red jug',
      refs: [{ label: 'w', bytes: PNG }], planId: 'plan-1',
      place: 'card c1, take 1' }, w.deps), job), /submit went out/);
  }
  assert.equal(w.sent(), 2);
});

test('every card picture ask of the card step names its place', async () => {
  const file = cardOrder();
  const places = [];
  const { deps } = standInDeps(file);
  const seam = deps.image;
  deps.image = (a) => (places.push(a.place), seam(a));
  for (const artifact of ['concept-cards', 'card-preview']) {
    await runCardStep(artifact, { file, deps, jobNumber: 'INT-places' });
  }
  assert.ok(places.length > 1);
  assert.ok(places.every(Boolean), JSON.stringify(places));
  assert.equal(new Set(places).size, places.length);
});

/** The stand-in maker answers whole; `kept` says what a run files. */
function made() {
  const w = world();
  const log = path.join(w.root, 'fal.log');
  w.deps.http = fakeFal(log);
  w.sent = () => (fs.existsSync(log) ? submits(log) : 0);
  return w;
}

test('a place asked again after its picture came back buys no other',
  async () => {
    const w = made();
    const at = { place: 'card c1, take 1' };
    const first = await ask(w, 'a red jug', at);
    // the run died before filing: the next one asks the same place
    const again = await ask(w, 'a red jug', at);
    assert.ok(again.png.equals(first.png));
    await assert.rejects(ask(w, 'a blue jug', at), /other words/);
    assert.equal(w.sent(), 1);
  });
