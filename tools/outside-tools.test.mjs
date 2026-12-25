// Every outside program a live order needs is named, so a host that
// lacks one says so by name instead of failing an order.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { missingOutside, OUTSIDE_TOOLS } from './lib/outside-tools.mjs';

const all = { run: () => true, answers: async () => true };
const names = async (io, service) => (await missingOutside({ io, service,
  env: {} })).map((m) => m.tool);

test('a host with every tool misses nothing', async () => {
  assert.deepEqual(await names(all), []);
});

test('each missing tool is named', async () => {
  const none = { run: () => false, answers: async () => false };
  assert.deepEqual(await names(none), OUTSIDE_TOOLS.map((t) => t.tool));
  const noLt = { ...all, answers: async () => false };
  assert.deepEqual(await names(noLt), ['languagetool']);
});

test('a website order waits for the Arabic checkers', async () => {
  const none = { run: () => false, answers: async () => false };
  const web = await names(none, 'website');
  for (const t of ['hunspell', 'languagetool', 'camel', 'claude']) {
    assert.ok(web.includes(t), t);
  }
  assert.ok(!web.includes('ghostscript'));
});

// The programs spawned by name from the code a host runs, read from the
// source: a new one must be listed here or among the not-on-a-live-order.
// tar: packs and unpacks the kept search index at setup, on no order
const NOT_LIVE = new Set(['nvidia-smi', 'espeak-ng', 'convert', 'tar']);
// rehearsals of the host and of the social order, no order's step
const REHEARSALS = [':!*smoke*', ':!*rehearsal*'];
// the study's visitor: runs on a rented machine, never in an order
const VISITOR = [':!tools/lib/visit/*'];

test('no spawned program is left off the list', () => {
  const out = execFileSync('git', ['grep', '-hoE',
    "(spawn|spawnSync|execFile|execFileSync)\\([\"'][a-z0-9-]+[\"']",
    '--', 'packages/*/src', 'tools/lib', ':!*cases*', ':!*.test.*',
    ...REHEARSALS, ...VISITOR],
  { encoding: 'utf8' });
  const spawned = [...new Set(out.trim().split('\n')
    .map((l) => /\(["']([a-z0-9-]+)/.exec(l)[1]))];
  const known = new Set([...NOT_LIVE,
    ...OUTSIDE_TOOLS.flatMap((t) => t.programs ?? [])]);
  assert.deepEqual(spawned.filter((p) => !known.has(p)), []);
  assert.ok(fs.existsSync('packages/host-prod/deploy/Dockerfile'));
});

test('each order type waits for what its own steps spawn', async () => {
  const none = { run: () => false, answers: async () => false };
  assert.deepEqual(await names(none, 'social'),
    ['claude', 'node', 'ffmpeg', 'ffprobe']);
  assert.deepEqual(await names(none, 'logo'), ['claude', 'node']);
  assert.deepEqual(await names(none, 'ads'), ['claude', 'node']);
  assert.ok((await names(none, 'video')).includes('blender'));
});

test('asking for a slow package does not stop the process', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'slow-probe-'));
  const slow = path.join(dir, 'python');
  fs.writeFileSync(slow, '#!/bin/sh\nsleep 2\n', { mode: 0o755 });
  // the event loop must keep turning while the slow program runs
  let turns = 0;
  const beat = setInterval(() => { turns++; }, 50);
  const t0 = Date.now();
  await missingOutside({ env: { ARABIC_TOOLS_PYTHON: slow },
    service: 'website' });
  clearInterval(beat);
  fs.rmSync(dir, { recursive: true });
  assert.ok(Date.now() - t0 >= 1500, 'the slow program was not asked');
  assert.ok(turns >= 5, `the loop turned ${turns} times`);
});

test('a business kit waits for the renderer its card QR is read with',
  async () => {
    const none = { run: () => false, answers: async () => false };
    assert.ok((await names(none, 'brand-kit')).includes('poppler'));
    for (const f of ['packages/host-prod/deploy/Dockerfile',
      '.github/actions/checks-setup/action.yml']) {
      assert.match(fs.readFileSync(f, 'utf8'), /\bpoppler-utils\b/, f);
    }
  });
