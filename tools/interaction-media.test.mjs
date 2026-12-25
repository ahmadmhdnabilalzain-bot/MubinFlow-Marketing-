// The rehearsal's holes: the model is filed with a licence line, the
// opening has one hook, and a design is offered only what can be made.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { hookFaults, liveModel, makeableKinds }
  from './lib/interaction-media.mjs';
import { askRich, richTask } from './lib/rich-ask.mjs';

const tmp = (t) => {
  const d = fs.mkdtempSync(path.join(os.tmpdir(), 'media-'));
  t.after(() => fs.rmSync(d, { recursive: true, force: true }));
  return d;
};

test('only live 3D is offered until a motion maker is joined', async () => {
  assert.deepEqual(await makeableKinds({}), ['live-3d']);
  assert.ok((await makeableKinds({ motionLive: true, motionRender: 1,
    blenderClean: 1 })).includes('made-3d'));
});

test('planted: a design naming what nothing can make is refused', async () => {
  const film = async () => ({ text: JSON.stringify({ routes: [{ kind: 'film',
    why: 'a film of the room' }], pages: [], references: ['https://a.ae'] }) });
  const got = await askRich({}, film, undefined, ['live-3d']);
  assert.match(got.refusal, /no step can make film|design/);
  assert.doesNotMatch(richTask({}, undefined, ['live-3d']), /film,/);
});

test('planted: no hook, or two, is a fault', (t) => {
  const file = path.join(tmp(t), 'index.html');
  const plan = { needsModule: [{ what: 'x' }] };
  for (const [body, ok] of [['', false], ['<div data-mf-opening></div>', true],
    ['<div data-mf-opening></div><div data-mf-opening></div>', false]]) {
    fs.writeFileSync(file, body);
    assert.equal(hookFaults(file, plan).length === 0, ok, body);
  }
  assert.deepEqual(hookFaults(file, { needsModule: [] }), []);
});

test('the model the plan asks for is filed and carries its licence',
  async (t) => {
    const dir = tmp(t);
    const file = path.join(dir, 'model.glb');
    fs.writeFileSync(path.join(dir, 'model.record.json'), JSON.stringify({
      madeBy: 'the road', licence: { route: 'fal' } }));
    const got = await liveModel({ file: path.join(dir, 'o.json'), order: {} },
      { approved: () => [], modelsFor: async () => ({ models: [file],
        costUsd: 1 }), jobsRoot: dir }, { blender: ['a frame'] }, {});
    assert.match(got.note, /assets\/model\.glb \(licence: fal/);
    assert.deepEqual([got.files, got.costUsd], [[file], 1]);
  });

test('planted: no Blender on the host refuses, never invents a model',
  async (t) => {
    const got = await liveModel({ file: path.join(tmp(t), 'o.json'),
      order: {} }, { approved: () => [], findBpy: async () => null },
    { blender: ['a frame'] }, {});
    assert.match(got.refusal.message, /no Blender/);
  });
