// A piece made outside the program: after "does not stand" one open row, on
// the clock, names the maker, the ruling whole and the command that hands
// the new piece in; the talk stays open until it comes, then the row goes.
import './lib/ts-load.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { had, ruled } from './lib/had-testkit.mjs';
import { noNewPiece } from './lib/pair-talk.mjs';
import { fileBeat } from './templates-beat.mjs';

const RULING = 'Do not let it stand: move the named thing. THE-LAST-WORDS.';
const STILLS = [{ name: 'ours.png', bytes: new Uint8Array([1]) }];
const say = async (_who, c) => {
  if (c.task.startsWith('The manager ruled')) {
    return '{"takes":true,"words":"I will."}';
  }
  if (c.task.startsWith('Rule on')) return ruled(RULING, false);
  return c.task.includes('"settled"')
    ? '{"settled":true,"words":"Right."}' : had('I have it');
};
const round = (n, more) => ({ template: 't', round: n, rival: { slug: 'r' },
  outcome: 'lose', reasons: { verdict: ['weak type'] }, version: 'v1',
  ...more });

test('a ruled template waits on one row until a new one is handed in',
  async (t) => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'hand-in-'));
    t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
    process.env.MF_JOBS_ROOT = path.join(dir, 'jobs');
    const file = path.join(dir, 'v.json');
    const held = path.join(dir, 'jobs', 'internal',
      'INT-templates-beat', 'held.json');
    const rows = () => (fs.existsSync(held)
      ? JSON.parse(fs.readFileSync(held, 'utf8')) : []);
    const flat = (x) => JSON.stringify(x);
    for (let n = 1; n <= 4; n += 1) {
      await fileBeat(file, round(n), say, STILLS);
    }
    assert.equal(rows().length, 1, flat(rows()));
    const [row] = [rows()[0].rows ?? rows()[0]].flat();
    for (const part of ['web-developer', RULING, 'Hand it in with: cd ']) {
      assert.ok(row.why.includes(part), row.why);
    }
    assert.equal(row.clock, true);
    await fileBeat(file, round(5, { outcome: 'win', version: 'v2' }), say,
      STILLS);
    process.exitCode = 0;
    assert.deepEqual(rows(), [], flat(rows()));
  });

test('a ruled piece that is unchanged or empty never reaches the judge',
  async (t) => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'no-new-'));
    t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
    process.env.MF_JOBS_ROOT = path.join(dir, 'jobs');
    const file = path.join(dir, 'v.json');
    for (let n = 1; n <= 4; n += 1) {
      await fileBeat(file, round(n), say, STILLS);
    }
    process.exitCode = 0;
    const of = (version, pictures) => noNewPiece(file, { version, pictures,
      piece: 't--r' });
    assert.match(of('v1', STILLS), /no new piece/);
    assert.match(of('v2', [{ name: 'a.png', bytes: new Uint8Array() }]),
      /empty/);
    assert.equal(of('v2', STILLS), '');
  });
