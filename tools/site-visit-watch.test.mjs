// Watching a recording, with a stand-in for Gemini: parts small enough
// to send, frames every half second and at each cut, usage on record.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { ask, MODEL, PROMPT, watch } from './lib/visit/watch.mjs';
import { doorRefusal } from './lib/gemini-door.mjs';
import { MOTION_ROLE } from './lib/gemini-role.mjs';

const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'watch-'));
process.env.MF_JOBS_ROOT = dir;

test('frames every half second and at the cut, and an account', async () => {
  const file = path.join(dir, 'rec.mp4');
  execFileSync('ffmpeg', ['-v', 'error', '-f', 'lavfi', '-i',
    'color=c=red:s=320x240:d=2:r=30', '-f', 'lavfi', '-i',
    'color=c=blue:s=320x240:d=2:r=30', '-filter_complex',
    '[0][1]concat=n=2', file]);
  const sent = [];
  const r = await watch(file, { asker: async (part, usage) => {
    sent.push([fs.statSync(part).size, usage]);
    return '00:00 to 00:02 red, then blue';
  } });
  assert.equal(r.cuts, 1);
  assert.ok(sent[0][0] < 1e7);
  assert.equal(sent[0][1].role, MOTION_ROLE);
  assert.equal(sent[0][1].job, 'INT-site-visit');
  assert.match(fs.readFileSync(r.account, 'utf8'), /red, then blue/);
  const names = fs.readdirSync(r.frames);
  assert.ok(names.filter((f) => f.startsWith('half-')).length >= 8);
  assert.ok(names.some((f) => f.startsWith('cut-')));
});

test('the request passes the Gemini door', () => {
  assert.equal(doorRefusal({ url: `https://x/models/${MODEL}`,
    body: JSON.stringify({ text: PROMPT }) }), null);
  assert.equal(typeof ask, 'function');
});
