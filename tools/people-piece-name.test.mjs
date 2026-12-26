// A remade picture is the same piece for its seat's talks: the name never
// comes from the picture's bytes.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import './lib/ts-load.mjs';
import { actionContext, withActions } from './lib/actions.mjs';
import './lib/open-hold-for-tests.mjs';
import { translateLines } from './lib/brief-arabic.mjs';
import { judgeOf } from './lib/people-verdict.mjs';
import { partsPorts } from './lib/social-genfilm-parts-ports.mjs';
import { fakeCommand, openTalkWorld } from './lib/open-talk-testkit.mjs';
import { useSpawn } from './lib/claude-spawn.mjs';
import { makePeopleSet } from './lib/social-people.mjs';
import { sceneSet } from './lib/social-scenes.mjs';
import { withUsage } from './lib/usage.mjs';

const named = async (bytes, more, piece, at = 'pieceId') => {
  const seen = new Set();
  const o = { job: 'INT-x', d: { ask: async () => {
    seen.add(actionContext()[at]);
    return { text: '{"believed":true,"words":"real","boxes":[]}' };
  } } };
  const run = () => judgeOf(o, Buffer.from(bytes), { ...more,
    cut: () => [{ name: 'c.png', bytes: Buffer.from('c') }] });
  await (piece ? withActions({ pieceId: piece }, run) : run());
  return [...seen];
};

test('two takes of one item carry one name', async () => {
  assert.deepEqual(await named('take 1', { item: 'ali-face' }, 'p1'),
    ['p1/ali-face']);
  assert.deepEqual(await named('take 2', { item: 'ali-face' }, 'p1'),
    ['p1/ali-face']);
  assert.deepEqual(await named('take 2', {}), [undefined]);
});

// the crops a seat cuts move from run to run: the picture is the version
test('the version is the picture, and a remake is another', async () => {
  const of = (bytes) => named(bytes, { item: 'f' }, 'p1', 'pieceVersion');
  const [one] = await of('take 1');
  assert.ok(one);
  assert.deepEqual(await of('take 1'), [one]);
  assert.notDeepEqual(await of('take 2'), [one]);
});

test('a line said again keeps its own place in the brief', async () => {
  const seen = [];
  const deps = { ask: async () => {
    seen.push(actionContext().pieceId);
    return { text: '["سطر"]' };
  } };
  await translateLines(['a'], deps);
  await translateLines(['c'], deps, '', [70]);
  assert.deepEqual(seen, ['brief-lines-0', 'brief-lines-70']);
});

test('a film candidate is its own place', async () => {
  const seen = [];
  const parts = partsPorts({ job: 'INT-x', dir: os.tmpdir(), ask: async () => {
    seen.push(actionContext().pieceId);
    throw new Error('seen');
  } }, {});
  await assert.rejects(parts.judge({ kind: 'cast', name: 'try-2',
    bytes: Buffer.from('p') }), /seen/);
  assert.deepEqual(seen, ['try-2']);
});

const CHARACTER = { id: 'c1', dress: 'smart casual', sheet: 'A person.' };

// two frames of one set under one step; the first judge asks back and dies
test('two frames of a set are two pieces', async () => {
  const w = openTalkWorld();
  const verdict = '{"believed":true,"words":"real","boxes":[]}';
  let judged = 0;
  useSpawn(fakeCommand((c) => {
    if (c.agent === 'creative-director') return 'ANSWER';
    if (c.task.includes('## Your talks')) throw new Error('the run dies');
    if (c.task.includes('to check') || !c.task.includes('believed')) {
      return verdict;
    }
    judged += 1;
    return judged > 1 ? verdict : JSON.stringify({ ask: {
      to: 'creative-director', question: 'Is the sign meant to show?' } });
  }, [], 'generation-specialist'));
  const edit = async ({ scene }) => {
    await judgeOf({ job: w.job, d: {} }, Buffer.from(scene), {
      cut: () => [{ name: 'c.png', bytes: Buffer.from('c') }] });
    return { bytes: Buffer.from(scene) };
  };
  try {
    await withUsage({ job: w.job, root: w.root }, () => makePeopleSet({
      character: CHARACTER, scenes: ['a shop', 'an office'], edit,
      person: async () => ({ id: 'c1', refs: [] }) }));
  } finally { useSpawn(null); }
  const dir = path.join(w.dir, 'talks');
  const talks = fs.readdirSync(dir).filter((f) => f.endsWith('.json'))
    .flatMap((f) => JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')));
  assert.equal(talks.length, 1, 'a judge seat opens a talk');
  assert.equal(talks[0].replacedBy, undefined, 'frame 2 ended frame 1');
  assert.notEqual(talks[0].state, 'confirmed');
});

test('two slides of one carousel are two pieces', async () => {
  const seen = [];
  await withActions({ pieceId: 'p1' }, () => sceneSet({
    w: { picture: 'cover', design: { slides: [{ picture: 'a desk' },
      { picture: 'a door' }] } }, cover: Buffer.from('c'),
    who: { business: 'A cafe', order: 'o1' },
    doors: { read: async () => ({ people: false, under21: false }) },
    keep: (_n, _k, make) => make(),
    edit: async () => {
      seen.push(actionContext().pieceId);
      return { bytes: Buffer.from('s') };
    } }));
  assert.deepEqual(seen.sort(), ['p1/scene-2', 'p1/scene-3']);
});
