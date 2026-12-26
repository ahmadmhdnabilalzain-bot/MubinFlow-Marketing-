import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { fileProblems, scan, scanRaw, walk } from './lib/door-scan.mjs';

const tree = () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'scan-'));
  const put = (f, t) => {
    fs.mkdirSync(path.dirname(path.join(root, f)), { recursive: true });
    fs.writeFileSync(path.join(root, f), t);
  };
  return { root, put };
};

const RAW = 'await fetch("https://queue.fal.run/x");\n';

test('a file whose name starts like a skipped folder is scanned', () => {
  const { root, put } = tree();
  for (const n of ['labels.ts', 'distil.ts', 'testkit.ts']) {
    put(`packages/a/src/${n}`, 'spawnClaude(args);\n');
  }
  assert.equal(scan(root).filter((p) => /outside gatedCommand/.test(p))
    .length, 3);
  put('tools/distil.mjs', RAW);
  assert.equal(scanRaw(root).length, 1);
});

test('the skipped folders themselves stay skipped', () => {
  const { root, put } = tree();
  for (const d of ['node_modules', 'dist', 'tests', 'test', 'lab', '.next']) {
    put(`src/${d}/x.ts`, 'x\n');
  }
  assert.deepEqual(walk(path.join(root, 'src')), []);
});

test('the scripted 3D kit is exempt only while tests alone use it', () => {
  const root = new URL('..', import.meta.url).pathname;
  const kit = 'tools/lib/motion-model-testkit.mjs';
  assert.deepEqual(fileProblems(kit, fs.readFileSync(path.join(root, kit),
    'utf8')), []);
  const users = ['tools', 'packages', 'engines', 'apps']
    .flatMap((d) => walk(path.join(root, d)))
    .filter((f) => !/\.test\./.test(f)
      && /from ['"][^'"]*motion-model-testkit/.test(fs.readFileSync(f,
        'utf8')));
  assert.deepEqual(users, []);
});
