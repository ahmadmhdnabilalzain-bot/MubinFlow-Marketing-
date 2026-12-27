// After a ruled stop a rerun buys nothing: one more take needs a person's
// release on record, and that take's writer is given the ruling's words.
import { wordsOf } from './lib/refused-testkit.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import 'tsx';
import { config, fakeModel } from './lib/gen-loop-testkit.mjs';
import { had, ruled } from './lib/had-testkit.mjs';
import { falDoor } from './lib/people-door.mjs';
import { shootJudged, takeFiles } from './lib/people-shoot.mjs';
import { peopleTalks } from './lib/people-talk.mjs';
import { openGate } from './lib/pre-make.mjs';

const ORDER = 'Turn the face to the window.';
const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'rerun-'));
const talksIn = (dir) => JSON.parse(fs.readFileSync(
  path.join(dir, 'people', 'talks.json'), 'utf8'));
/** A person records one release for the first talk of the folder. */
const release = (dir) => fs.writeFileSync(
  path.join(dir, 'people', 'releases.json'), JSON.stringify([{
    talk: talksIn(dir)[0].id, by: 'A. Person', on: '2026-12-25' }]));

function casting() {
  const dir = tmp();
  const bought = [];
  const written = [];
  const model = fakeModel({ talk: (c) => (String(c.task).includes('"stands"')
    ? ruled(ORDER, false) : had('I have it.')) });
  const door = () => falDoor({ job: 'J1', dir, check: {},
    config: config(false), premake: openGate(),
    media: { makeUpload: (_k, label) => ({ label }),
      planFalEndpoint: () => ({}) },
    small: async () => ({ text: '{"people":true,"under21":false}' }),
    ask: (c) => (written.push(String(c.task)), model({ ...c,
      segments: [...String(c.carried).matchAll(/## segment (\S+)/g)]
        .map((m) => ({ id: m[1] })) })),
    judge: async () => ({ believed: false, change: 'Waxy skin.',
      words: 'Waxy skin.' }),
    run: async () => (bought.push(1), { ok: true,
      files: [Buffer.from(`p${bought.length}`)], cost: 1 }) });
  const go = () => door().person({ id: 'c1', who: 'owner', sex: 'man',
    age: 40, dress: 'smart-modest', sheet: 'One adult, slim.' });
  return { dir, bought, written, go };
}

test('casting: two takes, five reruns buy none; a release buys one',
  async () => {
    const w = casting();
    await assert.rejects(w.go(), /releases\.json/);
    assert.equal(w.bought.length, 2);
    for (let n = 0; n < 5; n += 1) await assert.rejects(w.go(), /ruled/);
    assert.equal(w.bought.length, 2);
    release(w.dir);
    const before = w.written.length;
    await assert.rejects(w.go(), /not accepted/);
    assert.equal(w.bought.length, 3);
    assert.ok(w.written.slice(before).some((t) => t.includes(ORDER)));
    await assert.rejects(w.go());
    assert.equal(w.bought.length, 3);
  });

function shooting() {
  const dir = tmp();
  const talk = peopleTalks({ job: 'J1', dir, ask: async (q) => ({
    text: q.task.includes('"stands"') ? ruled(ORDER, false)
      : had('I have it.') }) });
  const made = [];
  const take = (how, words) => {
    made.push([how, words]);
    return { bytes: Buffer.from(`${made.length}`), prompt: 'p' };
  };
  const go = () => shootJudged({ files: takeFiles(dir, 'one'),
    gate: () => talk.gate('k'), spent: () => talk.spent({ key: 'k' }),
    first: (words) => take('first', words),
    change: (_t, words) => take('change', words),
    fresh: () => take('fresh'), faceless: () => take('faceless'),
    judge: async (bytes) => ({ believed: false, change: `tell ${bytes}`,
      words: `Verdict ${bytes}.` }),
    heard: (read) => talk.heard({ key: 'k', ...read }) });
  return { dir, made, go };
}

test('a shot stopped under a ruling is never bought again unasked',
  async () => {
    const w = shooting();
    await assert.rejects(w.go(), /releases\.json/);
    const first = w.made.length;
    for (let n = 0; n < 5; n += 1) await assert.rejects(w.go());
    assert.equal(w.made.length, first);
    release(w.dir);
    await assert.rejects(w.go());
    assert.equal(w.made.length, first + 1);
    assert.equal(w.made.at(-1)[0], 'change');
    assert.ok(w.made.at(-1)[1]);
  });

test('a take whose writer never had the ruling is not its act',
  async () => {
    const dir = tmp();
    const talk = peopleTalks({ job: 'J1', dir, ask: async (q) => ({
      text: q.task.includes('"stands"') ? ruled(ORDER, false)
        : had('I have it.') }) });
    const refused = (bytes) => talk.heard({ key: 'k', bytes, carried: null,
      verdict: { believed: false, words: `Verdict ${bytes}.` } });
    for (const b of ['a', 'b', 'c']) await refused(b);
    assert.equal(wordsOf(talk.gate('k').order), ORDER);
    assert.equal(wordsOf(await refused('d')), ORDER);
    assert.equal(talksIn(dir)[0].acted, undefined);
    await talk.heard({ key: 'k', bytes: 'e', carried: talk.gate('k').order,
      verdict: { believed: true, words: 'Real.' } });
    assert.ok(talksIn(dir)[0].acted);
  });

test('a new shot under a ruling, with nothing filed, buys nothing',
  async () => {
    const dir = tmp();
    const talk = peopleTalks({ job: 'J1', dir, ask: async (q) => ({
      text: q.task.includes('"stands"') ? ruled(ORDER, false)
        : had('I have it.') }) });
    for (const b of ['a', 'b', 'c']) {
      await talk.heard({ key: 'k', bytes: b,
        verdict: { believed: false, words: `Verdict ${b}.` } });
    }
    await talk.spent({ key: 'k' });
    let bought = 0;
    const take = () => ({ bytes: Buffer.from(`${bought += 1}`), prompt: 'p' });
    await assert.rejects(shootJudged({ gate: () => talk.gate('k'),
      first: take, change: take, fresh: take, faceless: take,
      judge: async () => ({ believed: true, words: 'Real.' }),
      heard: (read) => talk.heard({ key: 'k', ...read }) }), /releases/);
    assert.equal(bought, 0);
  });
