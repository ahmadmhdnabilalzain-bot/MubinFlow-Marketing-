// LEDGER 4k on every road that buys: side by side, through a crash, for a
// film's pictures and for a film shot whatever its words.
import './lib/ts-load.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { config, fakeModel } from './lib/gen-loop-testkit.mjs';
import { had, ruled } from './lib/had-testkit.mjs';
import { openGate } from './lib/pre-make.mjs';

const { shootJudged, takeFiles } = await import('./lib/people-shoot.mjs');
const { falDoor } = await import('./lib/people-door.mjs');
const { paidOnce } = await import('./lib/social-genfilm-paid.mjs');
const { drawCast, drawPlaces } = await import(
  './lib/social-genfilm-draw.mjs');
const { peopleTalks } = await import('./lib/people-talk.mjs');

const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'path-'));
const talks = (dir) => peopleTalks({ job: 'J1', dir, ask: async (q) => ({
  text: q.task.includes('"stands"') ? ruled('Hands only.', false)
    : had('I have it.') }) });
const no = async () => ({ believed: false, change: 'waxy', words: 'Waxy.' });

test('4k: two runs of one place shot at once buy two takes, not four',
  async () => {
    const dir = tmp();
    let bought = 0;
    const model = fakeModel({ talk: (c) => (String(c.task).includes('"stands"')
      ? ruled('Hands only.', false) : had('I have it.')) });
    const door = () => falDoor({ job: 'J1', dir, check: {},
      config: config(false), premake: openGate(),
      media: { makeUpload: (_k, label) => ({ label }),
        planFalEndpoint: () => ({}) },
      look: async () => ({ ok: true, youngest: 40 }),
      small: async () => ({ text: '{"people":false,"under21":false}' }),
      ask: (c) => model({ ...c, segments: [...String(c.carried).matchAll(
        /## segment (\S+)/g)].map((m) => ({ id: m[1] })) }),
      judge: no, run: async () => (bought += 1, { ok: true,
        files: [Buffer.from(`p${bought}`)], cost: 1 }) });
    const go = () => door().make({ prompt: 'a desk', ratio: '4:5',
      people: false });
    const both = await Promise.allSettled([go(), go()]);
    for (const r of both) assert.match(String(r.reason), /releases/);
    assert.equal(bought, 2);
  });

test('4k: a take paid for and lost before its record counts as a take',
  async () => {
    const dir = tmp();
    const talk = talks(dir);
    let bought = 0;
    const take = () => ({ bytes: Buffer.from(`${bought += 1}`), prompt: 'p' });
    const real = takeFiles(dir, 'one');
    const crash = { ...real, file: () => { throw new Error('disk full'); } };
    const go = (files) => shootJudged({ files, gate: () => talk.gate('k'),
      first: take, change: take, fresh: take, faceless: take, judge: no,
      spent: () => talk.spent({ key: 'k' }),
      heard: (got) => talk.heard({ key: 'k', ...got }) });
    for (let n = 0; n < 4; n += 1) await assert.rejects(go(crash));
    assert.equal(bought, 2);
    await assert.rejects(go(real), /a paid take left no result/);
    assert.equal(bought, 2);
  });

function film(people) {
  const dir = tmp();
  const bought = [];
  const k = { id: 'p1', dir, film: {}, made: people, keep: () => {},
    pay: () => {}, d: { parts: { talk: talks(dir), judge: no,
      picture: async (a) => (bought.push(a),
        { bytes: Buffer.from(`${bought.length}`) }) } } };
  return { k, bought };
}

test('4k: a film picture and a lead\'s face get two takes over five runs',
  async () => {
    const place = film({ places: [{ name: 'shop' }] });
    for (let n = 0; n < 5; n += 1) await assert.rejects(drawPlaces(place.k));
    assert.equal(place.bought.length, 2);
    const lead = film({ cast: [{ role: 'baker', lead: true }] });
    for (let n = 0; n < 5; n += 1) await assert.rejects(drawCast(lead.k));
    assert.equal(lead.bought.length, 2);
  });

test('4k: a film shot is counted by the shot, whatever its words, over '
  + 'restarts', async () => {
  const dir = tmp();
  let bought = 0;
  const talk = talks(dir);
  const run = () => paidOnce({ talk, shot: async () => ({
    bytes: Buffer.from(`${bought += 1}`), costUsd: 1 }) }, dir, 'p1');
  const ask = (words) => run().shot({ shot: 's1', seconds: 3,
    prompt: words });
  await ask('one');
  await ask('two');
  for (const w of ['three', 'four', 'five']) {
    await assert.rejects(ask(w), /4k/);
  }
  assert.equal(bought, 2);
});
