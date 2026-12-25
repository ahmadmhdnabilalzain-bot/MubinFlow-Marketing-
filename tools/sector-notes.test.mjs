// LEDGER 4pf: reference videos are described on demand, only those of
// the order's exact sector, once each; a run over the whole clone or
// outside the sector is refused.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { SECTORS } from './lib/reference-index.mjs';
import { SECTIONS } from './lib/motion-notes.mjs';
import {
  ensureSectorNotes, OWN_FILMS, refusal, sectorVideos,
} from './lib/sector-notes.mjs';
import { parseArgs } from './motion-notes.mjs';

const [A, B] = SECTORS;
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'sector-notes-'));
const clone = path.join(tmp, 'clone');
const clip = (rel, colour) => {
  const f = path.join(tmp, 'repo', rel);
  fs.mkdirSync(path.dirname(f), { recursive: true });
  execFileSync('ffmpeg', ['-y', '-v', 'error', '-f', 'lavfi', '-i',
    `color=c=${colour}:size=160x120:rate=5`, '-t', '2', '-pix_fmt',
    'yuv420p', f]);
  return f;
};
const raw = { entries: [
  { id: 'a1', sectors: [A], aspects: { motion: { video: 'v/a1.mp4' } } },
  { id: 'a2', sectors: [A, B], aspects: { motion: { video: 'v/a2.mp4' } } },
  { id: 'b1', sectors: [B], aspects: { motion: { video: 'v/b1.mp4' } } },
  { id: 'g1', sectors: ['general'], aspects: { motion: {
    video: 'v/g1.mp4' } } },
  { id: 'a3', sectors: [A], aspects: {} }] };
const words = (n) => Array.from({ length: n }, (_, i) => `w${i}`).join(' ');
const answer = () => ({ timeline: [{ start: 0, end: 2, what: words(30),
  direction: words(30), speed: words(30), easing: words(30),
  smooth: true }], sections: Object.fromEntries(SECTIONS.map((k) => [k,
  k === 'music' ? `${words(30)} estimated` : words(30)])),
archetypes: [{ kind: 'commercial', from: 0, to: 2 }],
sheet: Object.fromEntries(['continuity', 'performance', 'cinematography',
  'realism'].map((k) => [k, words(30)])) });

test('4pf: only the videos of exactly the sector are listed', () => {
  assert.deepEqual(sectorVideos(A, raw).map((v) => v.id), ['a1', 'a2']);
  assert.deepEqual(sectorVideos(B, raw).map((v) => v.id), ['a2', 'b1']);
  assert.throws(() => sectorVideos('no-such-sector', raw), /unknown sector/);
});

test('4pf: the sector\'s films with no note are described once each',
  async () => {
    clip('v/a1.mp4', 'red'); clip('v/a2.mp4', 'green');
    clip('v/b1.mp4', 'blue'); clip('v/g1.mp4', 'white');
    const notesRoot = path.join(tmp, 'notes');
    const asked = [];
    const askFn = async (bytes) => {
      asked.push(bytes.length);
      return { answer: answer(), model: 'm' };
    };
    const o = { raw, root: path.join(tmp, 'repo'), refDir: clone,
      notesRoot, usage: {}, date: 'd', askFn };
    const first = await ensureSectorNotes(A, o);
    assert.deepEqual(first.described, ['a1', 'a2']);
    assert.equal(asked.length, 2); // not b1, not g1
    const again = await ensureSectorNotes(A, o);
    assert.deepEqual(again.described, []);
    assert.deepEqual(again.kept, ['a1', 'a2']);
    assert.equal(asked.length, 2); // once each, kept by sha256
    const other = await ensureSectorNotes(B, o);
    assert.deepEqual(other.described, ['b1']); // a2 already noted
    assert.equal(asked.length, 3);
    assert.equal(fs.readdirSync(path.join(notesRoot, 'org/motion-notes'))
      .length, 3);
  });

test('4pf: a video not held is named, nothing skipped', async () => {
  const raw2 = { entries: [{ id: 'x', sectors: [A],
    aspects: { motion: { video: 'v/missing.mp4' } } }] };
  await assert.rejects(ensureSectorNotes(A, { raw: raw2,
    root: path.join(tmp, 'repo'), refDir: clone, usage: {}, date: 'd',
    askFn: async () => assert.fail('no call') }),
  /references missing.*missing\.mp4/);
});

test('4pf: a run over the whole clone, or a folder, is refused', () => {
  fs.mkdirSync(path.join(clone, 'lab'), { recursive: true });
  assert.match(refusal([clone], A, { raw, refDir: clone }), /folder/);
  assert.match(refusal([path.join(clone, 'lab')], A,
    { raw, refDir: clone }), /not described in bulk/);
});

test('4pf: a reference outside the order\'s sector is refused', () => {
  const f = (rel) => path.join(clone, rel);
  assert.equal(refusal([f('v/a1.mp4')], A, { raw, refDir: clone }), null);
  assert.match(refusal([f('v/b1.mp4')], A, { raw, refDir: clone }),
    /outside the order's sector/);
  assert.match(refusal([f('v/g1.mp4')], A, { raw, refDir: clone }),
    /outside the order's sector/);
  assert.match(refusal([f('v/a1.mp4')], undefined, { raw, refDir: clone }),
    /\(none given\)/);
});

test('4pf: the owner\'s films pass, not a file outside the clone',
  () => {
  const own = path.join(clone, OWN_FILMS, 'videos/x.mp4');
  assert.equal(refusal([own], undefined, { raw, refDir: clone }), null);
  assert.match(refusal(['/elsewhere/client.mp4'], undefined,
    { raw, refDir: clone }), /outside the reference clone/);
});

test('4pf: the tool takes --sector with no video', () => {
  assert.equal(parseArgs(['--sector', A]).sector, A);
  assert.throws(() => parseArgs([]), /--sector/);
});

test('4pf: the flow describes the sector\'s films when a job names it',
  async () => {
    await import('./lib/open-hold-for-tests.mjs');
    const { ensureReferences } = await import('./lib/ensure-references.mjs');
    const repo = path.join(tmp, 'repo');
    const notesRoot = path.join(tmp, 'notes-flow');
    const asked = [];
    const askFn = async (bytes) => {
      asked.push(bytes.length);
      return { answer: answer(), model: 'm' };
    };
    await assert.rejects(ensureReferences({ videoNotes: { sector: A } },
      { root: repo, env: {} }), /need the order's sector and job/);
    await ensureReferences({ videoNotes: { sector: B, job: 'INT-flow' } },
      { root: repo, env: { MF_JOBS_ROOT: path.join(tmp, 'jobs') },
        sectorOpts: { raw, refDir: clone, notesRoot, askFn } });
    assert.equal(asked.length, 2); // a2 and b1; a1, g1 left alone
  });
