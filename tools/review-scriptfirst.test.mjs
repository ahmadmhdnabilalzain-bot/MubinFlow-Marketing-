// Review of the client file door and the clip restyle (LEDGER 4xa,
// 4vy; capability reach pu-file-door, f-restyle): planted faults, each
// written to fail before its fix. Free: no model call, no render.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { attachFile, filesOfOrder } from './lib/social-motion-files.mjs';
import { testClip } from './lib/social-motion-files-fixtures.mjs';
import { restyleFilm } from './lib/social-genfilm-restyle.mjs';

const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'rv-'));
const rive = (n = 64) => Buffer.concat([Buffer.from('RIVE'),
  Buffer.alloc(n)]);

test('the file door keeps files inside the base folder', async () => {
  const base = path.join(tmp(), 'base');
  fs.mkdirSync(base);
  for (const [c, o] of [['..', 'x'], ['c', '../../escape'],
    ['a/b', 'o'], ['c', '..']]) {
    const r = await attachFile(base, c, o, { name: 'a.riv',
      bytes: rive() });
    assert.equal(r.ok, false, `${c} / ${o} must be refused`);
  }
  assert.deepEqual(fs.readdirSync(path.dirname(base)), ['base']);
  assert.deepEqual(fs.readdirSync(base), []);
});

test('a name given again with another kind leaves no orphan', async () => {
  const base = tmp();
  const a = await attachFile(base, 'c', 'o', { name: 'Logo.riv',
    bytes: rive() });
  assert.equal(a.ok, true);
  const d = path.join(base, 'files', 'c', 'o');
  // a clip of the same id: refused or replaced, never both kept
  await attachFile(base, 'c', 'o', { name: 'logo.mp4',
    bytes: testClip(5) });
  const kept = Object.values(filesOfOrder(base, 'c', 'o'))
    .map((f) => f.stored).sort();
  const onDisk = fs.readdirSync(d).filter((f) => f !== 'index.json')
    .sort();
  assert.deepEqual(onDisk, kept);
});

const clipFiles = { clip1: { id: 'clip1', kind: 'clip', name: 'c.mp4',
  sha256: 'x', path: '/nonexistent', rights: {}, facts: { seconds: 5 } } };
const film = { from: 'clip1', mode: 'restyle', scene: 'warm gold light' };
const ports = (budget, log) => ({ budget,
  restyle: async () => { log.push('sent'); return { bytes: Buffer.from('x'),
    costUsd: 0.5 }; },
  probe: async () => ({ lengthMs: 5000, frames: 150, width: 1, height: 1 }) });

for (const [name, budget] of [['no budget at all', async () => undefined],
  ['a cap that is not a number', async () => ({ capUsd: NaN,
    spentUsd: 0 })],
  ['a cap that is missing', async () => ({ spentUsd: 0 })],
  ['spend that is not a number', async () => ({ capUsd: 1,
    spentUsd: NaN })]]) {
  test(`no money figure stops a clip: ${name} (4ys)`, async () => {
    const log = [];
    const dir = tmp();
    fs.writeFileSync(path.join(dir, 'c.mp4'), 'x');
    const files = { clip1: { ...clipFiles.clip1,
      path: path.join(dir, 'c.mp4') } };
    const r = await restyleFilm({ film, files, plate: Buffer.from('p'),
      id: 'r', dir: path.join(dir, 'out'), d: ports(budget, log) });
    assert.equal(r.error, undefined, r.error);
    assert.deepEqual(log, ['sent'], 'made, its price recorded');
  });
}

test('a clip is refused in words, not thrown, when it cannot be read',
  async () => {
    const bytes = testClip(5);
    const was = process.env.PATH;
    process.env.PATH = '/nonexistent';
    try {
      const r = await attachFile(tmp(), 'c', 'o', { name: 'a.mp4',
        bytes });
      assert.equal(r.ok, false);
      assert.ok(r.reasons.length > 0);
    } finally { process.env.PATH = was; }
  });
