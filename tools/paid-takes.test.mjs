// An ask is one take of one place: the same words asked for the next take
// are a new buy, and every caller of a paid door hands the job's record on
// to whoever files the piece, so it can be let go.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { seed } from './lib/paid-kill-roads.mjs';
import { submits } from './lib/paid-kill-fal.mjs';

const RUN = new URL('./lib/paid-kill-run.mjs', import.meta.url).pathname;
const LIB = new URL('./lib/', import.meta.url).pathname;

test('two candidates with the same words are two buys', () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'paid-takes-'));
  seed(path.join(root, 'work'));
  const got = spawnSync(process.execPath, ['--import', 'tsx', RUN, 'people',
    root, '0'], { env: process.env, encoding: 'utf8' });
  const out = JSON.parse(got.stdout.split('@@')[1]);
  assert.equal(out.ok, true, out.why);
  assert.equal(submits(path.join(root, 'fal.log')), 2);
  const dir = path.join(root, 'work', 'jobs', 'internal', 'INT-kill');
  assert.notDeepEqual(fs.readFileSync(path.join(dir, 'candidate-0.png')),
    fs.readFileSync(path.join(dir, 'candidate-1.png')));
  fs.rmSync(root, { recursive: true, force: true });
});

// A file that calls a paid door, and what it must say about the record.
const DOOR = /\b(runFalOp|renderPeople|falRun|scribeRun|falCall|postAudio)\b/;
const VOICE = /\beleven(Voice|Music)\b/;
// why a caller that passes no record on is sound
const OWN = {
  'preview-image.mjs': 'keeps its own record (paidImage)',
  'motion-voice.mjs': 'reads a transcript: the same sound, the same words',
  'gen-loop-scan.mjs': 'names the doors, calls none',
};

test('every caller of a paid door passes its record on', () => {
  const callers = fs.readdirSync(LIB, { recursive: true })
    .map(String).filter((n) => n.endsWith('.mjs')
      && !/(^|\/)paid-|testkit|fakes/.test(n))
    .filter((n) => {
      const code = fs.readFileSync(path.join(LIB, n), 'utf8')
        .replace(/^\s*(\/\/|\/\*\*|\*).*$/gm, '')
        .replace(/^(import|export)[^;]*;/gm, '');
      return DOOR.test(code) || VOICE.test(code);
    });
  assert.ok(callers.length >= 6, callers.join(' '));
  const drops = callers.filter((n) => !OWN[path.basename(n)]
    && !/paidRecords/.test(fs.readFileSync(path.join(LIB, n), 'utf8')));
  assert.deepEqual(drops, []);
});
