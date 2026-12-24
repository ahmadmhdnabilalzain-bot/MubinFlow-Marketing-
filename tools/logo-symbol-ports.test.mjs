import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import './lib/logo-tsx.mjs';
import { judgePort, letterPort, picturePort, readPort } from
  './lib/logo-symbol-ports.mjs';
import { buildSymbolRequest } from './lib/logo-symbol.mjs';
import { shapePicture, standInGuide, standInIdea } from
  './lib/logo-symbol-sample.mjs';
import { config } from './lib/pre-make.mjs';

const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'ports-'));
const says = (text) => ({ d: { ask: async () => ({ text }) } });

test('the judge says yes only when it clearly does', async () => {
  const yes = await judgePort(says('{"verdict":"approve","reasons":[]}'))(
    { idea: {}, rubric: 'r' });
  assert.equal(yes.verdict, 'approve');
  const unclear = await judgePort(says('looks fine'))({ idea: {},
    rubric: 'r' });
  assert.equal(unclear.verdict, 'reject');
});

test('the reader sends the picture and refuses an unclear answer',
  async () => {
    let call;
    const read = readPort({ d: { ask: async (c) => { call = c;
      return { text: '{"letters":"AB"}' }; } } });
    assert.equal(await read(Buffer.from('png')), 'AB');
    assert.equal(call.files[0].type, 'image/png');
    await assert.rejects(readPort(says('none'))(Buffer.from('x')),
      /no clear answer/);
  });

test('the picture port plans the fal call, one seed a candidate',
  async () => {
    const dir = tmp(), ran = [];
    const run = async (o) => { ran.push(o);
      return { bytes: shapePicture(0), costUsd: 0.06 }; };
    const open = { ...config(), visualMaking: { paused: false } };
    const { request } = buildSymbolRequest(standInIdea(0), 'nano_banana_3',
      standInGuide(tmp()));
    const picture = picturePort({ job: 'C-1-J1', dir, maxUsd: 1,
      d: { run, premake: open } });
    await picture(request);
    await picture(request);
    assert.notEqual(ran[0].planId, ran[1].planId);
    assert.equal(fs.readdirSync(path.join(dir, 'symbols')).length, 2);
  });

test('the lettering is picked by one seat and judged on the drawing',
  async () => {
    const calls = [];
    const ask = async (call) => {
      calls.push(call);
      return { text: call.files
        ? '{"verdict":"approve","reasons":[]}'
        : `{"choice":"${/^([a-z]+-\d+):/m.exec(call.task)[1]}",`
          + '"why":"it suits the name well"}' };
    };
    const got = await letterPort({ d: { ask } })({ name: 'Mira',
      face: 'poppins', about: 'a cafe' });
    assert.equal(got.ok, true, got.faults?.join());
    assert.equal(calls[1].files[0].type, 'image/png');
    assert.notEqual(calls[0].model, calls[1].model);
  });

test('a lettering the judge does not clearly approve fails closed',
  async () => {
    const ask = async (call) => ({ text: call.files ? 'nice'
      : `{"choice":"${/^([a-z]+-\d+):/m.exec(call.task)[1]}",`
        + '"why":"it suits the name well"}' });
    const got = await letterPort({ d: { ask } })({ name: 'Mira',
      face: 'poppins' });
    assert.equal(got.ok, false);
  });
