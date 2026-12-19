// LEDGER 4ny: every entry point that judges or makes a piece is in
// org/reference-consumers.json and calls the ensure function before it
// acts; a new judging or making export not in the list fails here.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  bodyOf, consumerProblems, listProblems, scanProblems,
} from './lib/reference-consumers.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)),
  '..');
const list = JSON.parse(fs.readFileSync(path.join(ROOT,
  'org/reference-consumers.json'), 'utf8'));
const read = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8');
const one = (p, name) => list.consumers.find((c) => c.path === p
  && c.export === name);

test('4ny: every listed entry point calls ensure before acting', () => {
  assert.deepEqual(listProblems(list, ROOT), []);
});

test('4ny: no judging or making export is missing from the list', () => {
  assert.deepEqual(scanProblems(list, ROOT), []);
});

test('4ny: the list names the floor gate, judges, approval, loop', () => {
  const have = new Set(list.consumers.map((c) => `${c.path}`));
  for (const p of ['tools/floor-gate.mjs', 'tools/floor-all.mjs',
    'tools/media-review.mjs', 'tools/effects-beat.mjs',
    'tools/visual-flow.mjs', 'tools/owner-show.mjs',
    'apps/web/src/server/visual-evidence.ts',
    'packages/marketing/src/marketing/services/job-launch.ts',
    'packages/marketing/src/marketing/services/floor-gate.ts']) {
    assert.ok(have.has(p), `${p} is not listed`);
  }
});

test('planted fault: a call removed from an entry point fails', () => {
  for (const c of list.consumers) {
    const src = read(c.path).replace(new RegExp(
      `\\b${c.call}\\(`, 'g'), 'noop(');
    const bad = consumerProblems(c, src);
    assert.ok(bad.some((b) => /does not call/.test(b)),
      `${c.path} ${c.export}: ${bad.join('; ')}`);
  }
});

test('planted fault: the call moved after the paid act fails', () => {
  const c = one('tools/floor-gate.mjs', 'floorVerdict');
  const src = read(c.path);
  const body = bodyOf(src, 'floorVerdict');
  const call = /await ensureReferences\([\s\S]*?\);\n/.exec(body)[0];
  const line = "const { claudeAsk } = await import('./lib/claude-ask.mjs');\n";
  const moved = src.replace(call, '').replace(line, `${line}${call}`);
  assert.match(consumerProblems(c, moved).join(), /comes before/);
});

test('planted fault: a need the call drops fails', () => {
  const c = one('tools/floor-all.mjs', 'main');
  const src = read(c.path).replace('guidelines: true, evidence: true,',
    'evidence: true,');
  assert.match(consumerProblems(c, src).join(),
    /lists need guidelines, call has none/);
});

test('planted fault: a new paid tool not in the list fails the scan', () => {
  const tmp = fs.mkdtempSync(path.join(ROOT, 'lab', 'scan-'));
  try {
    fs.mkdirSync(path.join(tmp, 'tools'));
    fs.writeFileSync(path.join(tmp, 'tools/new-judge.mjs'),
      'await claudeAsk({ model, system, task });\n');
    fs.mkdirSync(path.join(tmp,
      'packages/marketing/src/marketing/services'), { recursive: true });
    assert.match(scanProblems(list, tmp).join(),
      /tools\/new-judge.mjs: makes or judges/);
  } finally { fs.rmSync(tmp, { recursive: true, force: true }); }
});

test('planted fault: a new package judge not in the list fails', () => {
  const tmp = fs.mkdtempSync(path.join(ROOT, 'lab', 'scan-'));
  const dir = path.join(tmp, 'packages/marketing/src/marketing/services');
  try {
    fs.mkdirSync(path.join(tmp, 'tools'));
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, 'new.ts'),
      'export async function marketingLogoJudge(x: number) {\n}\n');
    assert.match(scanProblems(list, tmp).join(),
      /marketingLogoJudge judges or approves/);
  } finally { fs.rmSync(tmp, { recursive: true, force: true }); }
});
