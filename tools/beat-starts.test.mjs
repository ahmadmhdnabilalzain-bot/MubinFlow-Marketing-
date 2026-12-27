// The logo and pack beats really judge a row where the verdicts folder is
// already there, as it is on any run after the first: stand-in judges and
// pictures, nothing paid.
import './lib/ts-load.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { judgeOne as logo } from './logo-beat.mjs';
import { judgeOne as pack } from './pack-beat.mjs';

const still = (name) => [{ name, bytes: new Uint8Array([1]) }];

function env(t) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'beat-starts-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const verdicts = path.join(dir, 'verdicts');
  fs.mkdirSync(verdicts);
  const judged = [];
  const logoPairJudge = async (_d, o) => {
    judged.push(o.row);
    return { row: o.row, logo: o.logo, round: o.round, outcome: 'win',
      oursOverall: 9, oursOriginality: 9, rivalOriginality: 8, falls: [],
      costUsd: 0, version: 'v1', reasons: { verdict: ['it wins'] } };
  };
  return { judged, verdicts, env: { dir: verdicts, out: dir,
    shuffler: () => (x) => x, judge: () => null, logoPairJudge,
    say: async () => assert.fail('a win asks no talk'),
    files: async () => ({ dir, ours: still('ours-1.png'),
      theirs: still('rival-1.png') }),
    rivals: () => still('rival-1.png'),
    lib: { marketingBrandPack: async () => ({ spec: { kind: 'deck' },
      files: [{ path: 'slides/01.png', data: new Uint8Array([1]) }] }) } } };
}

test('the logo beat judges a row beside an existing verdicts folder',
  async (t) => {
    const w = env(t);
    await logo(w.env, { slug: 'amber-bird', url: 'u' }, 'finch',
      { round: 1 });
    assert.deepEqual(w.judged, ['amber-bird']);
    assert.ok(fs.existsSync(path.join(w.verdicts, 'amber-bird.json')));
  });

test('the pack beat judges a row beside an existing verdicts folder',
  async (t) => {
    const w = env(t);
    await pack(w.env, { id: 'b' }, 'deck-row', { round: 1 });
    assert.deepEqual(w.judged, ['deck-row']);
    assert.ok(fs.existsSync(path.join(w.verdicts, 'deck-row.json')));
  });
