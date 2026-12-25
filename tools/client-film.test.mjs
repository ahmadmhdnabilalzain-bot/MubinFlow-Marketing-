// A client's film is never recorded in the repository (the lead's word
// of 2026-12-25): its note and its 5au claim stay in the order's own
// folder, and the motion-notes tool takes reference films alone.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { clientFilmHeld } from './lib/film-watch-hold.mjs';
import { describeFilm } from './lib/motion-gemini.mjs';
import { main } from './motion-notes.mjs';

const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'cf-'));
const clip = (rate) => {
  const f = path.join(tmp(), 'c.mp4');
  execFileSync('ffmpeg', ['-y', '-v', 'error', '-f', 'lavfi', '-i',
    `testsrc=size=160x120:rate=${rate}`, '-t', '2', '-pix_fmt', 'yuv420p',
    f]);
  return f;
};
/** A repository stand-in where the owner said yes to watching. */
const lifted = () => {
  const root = tmp();
  fs.writeFileSync(path.join(root, 'LEDGER.md'),
    '- **9zz** Owner: "yes, Flash may watch films".\n');
  fs.mkdirSync(path.join(root, 'org'));
  fs.writeFileSync(path.join(root, 'org/film-audits.json'),
    '{ "audits": [] }\n');
  return { root, cfg: { filmWatch: { liftedBy: '9zz' } } };
};
const changed = () => execFileSync('git', ['status', '--porcelain', '--',
  'org', 'docs']).toString();
const paid = () => {
  const ask = async () => { throw new Error('sent'); };
  ask.paidStudy = true;
  return ask;
};

test('a client film leaves org/ and docs/ unchanged', async () => {
  const gate = lifted(), order = tmp(), before = changed();
  const see = (f) => describeFilm(f, { root: order, askFn: paid(), gate });
  await assert.rejects(see(clip(10)), /sent/);
  assert.equal(fs.readFileSync(path.join(gate.root,
    'org/film-audits.json'), 'utf8'), '{ "audits": [] }\n');
  assert.equal(JSON.parse(fs.readFileSync(path.join(order,
    'film-audits.json'), 'utf8')).audits.length, 1);
  assert.equal(changed(), before);
  // 5au still stands: a second film waits for the owner's word
  await assert.rejects(see(clip(12)), /one film's audit is shown/);
});

test('5au counts client films beside the studied ones', () => {
  const g = lifted();
  assert.equal(clientFilmHeld(0, g.cfg, g.root), null);
  assert.match(clientFilmHeld(1, g.cfg, g.root), /5au/);
});

test('motion-notes refuses a file outside the reference clone', async () => {
  const film = clip(10);
  await assert.rejects(main([film, '--cap', '1'], { MF_JOBS_ROOT: tmp() }),
    /refused.*outside the reference clone/);
});

test('5au counts the claims of every order under the jobs folder',
  async () => {
    const gate = lifted(), jobs = tmp(), ask = paid();
    const see = (o, f) => describeFilm(f, { root: path.join(jobs, o,
      'docs'), askFn: ask, gate, usage: { job: 'INT-x', step: 's',
      role: 'r', use: 'u', service: 'website', root: jobs } });
    const one = clip(10);
    await assert.rejects(see('order-1', one), /sent/);
    await assert.rejects(see('order-2', clip(12)), /one film's audit/);
    // the same film asked again is not a second one
    await assert.rejects(see('order-2', one), /sent/);
  });
