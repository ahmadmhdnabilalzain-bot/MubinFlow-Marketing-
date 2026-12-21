// The rival-gaps intake (W-CAP-INTAKE): groups map to services, rows
// get the aspect "capability", untouched bytes stay, a second run changes
// nothing, a bad row is refused with its reason.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import { ASPECTS, CAPABILITY_ASPECT, GAPS_DIR, fileProblems, readGaps }
  from './lib/rival-gaps.mjs';
import { appendRows, intake, pendingFiles, rowText, serviceOf }
  from './rival-gaps-intake.mjs';

const row = (id, over = {}) => ({ id, rival: 'higgsfield',
  aspect: 'last-frame',
  theirBest: { url: 'https://higgsfield.ai', what: ['A clip.'],
    evidence: ['read 2026-12-20'] },
  ours: ['Our path.'], gap: ['No code.'], unit: 'u-1', status: 'open',
  ...over });

function sandbox(group, rows) {
  const dir = fs.mkdtempSync(`${os.tmpdir()}/intake-`);
  fs.mkdirSync(`${dir}/pending`);
  for (const f of fs.readdirSync(GAPS_DIR)) {
    if (f.endsWith('.json')) fs.copyFileSync(`${GAPS_DIR}/${f}`, `${dir}/${f}`);
  }
  fs.writeFileSync(`${dir}/pending/${group}.json`,
    JSON.stringify({ note: ['n'], service: group, rows }, null, 1));
  return { gapsDir: dir, pendingDir: `${dir}/pending` };
}

test('groups map to their service', () => {
  assert.equal(serviceOf('web-a'), 'website');
  assert.equal(serviceOf('web-c'), 'website');
  assert.equal(serviceOf('video-a'), 'social-content');
  assert.equal(serviceOf('video-b'), 'social-content');
  assert.equal(serviceOf('social-static'), 'social-content');
  assert.equal(serviceOf('logo'), undefined);
  assert.equal(serviceOf(undefined), undefined);
});

test('capability is an aspect a row may carry, not one to cover', () => {
  assert.equal(CAPABILITY_ASPECT, 'capability');
  assert.ok(!ASPECTS.includes('capability'));
});

test('rows are appended; the bytes before them stay', () => {
  const sb = sandbox('video-a', [row('video-a.higgsfield.unit-test')]);
  const before = fs.readFileSync(`${sb.gapsDir}/social-content.json`, 'utf8');
  const r = intake(sb);
  assert.deepEqual(r.problems, []);
  assert.equal(r.added['social-content'], 1);
  const after = fs.readFileSync(`${sb.gapsDir}/social-content.json`, 'utf8');
  const cut = before.lastIndexOf('\n ]\n}');
  assert.equal(after.slice(0, cut), before.slice(0, cut));
  const filed = { ...row('video-a.higgsfield.unit-test'),
    aspect: 'capability' };
  // the file's own ending stays: a trailing newline is kept when it has one
  const tail = before.endsWith('\n') ? '\n' : '';
  assert.ok(after.endsWith(`${rowText(filed)}\n ]\n}${tail}`));
  assert.equal(JSON.parse(after).rows.at(-1).aspect, 'capability');
  assert.deepEqual(pendingFiles(sb.pendingDir), []);
});

test('a file with a trailing newline keeps it', () => {
  const t = '{\n "rows": [\n  {\n   "id": "a"\n  }\n ]\n}\n';
  assert.equal(appendRows(t, []), t);
  assert.equal(appendRows(t, [{ id: 'b' }]), '{\n "rows": [\n  {\n'
    + '   "id": "a"\n  },\n  {\n   "id": "b"\n  }\n ]\n}\n');
});

test('a second run changes nothing', () => {
  const sb = sandbox('video-a', [row('video-a.higgsfield.unit-test')]);
  intake(sb);
  const one = fs.readFileSync(`${sb.gapsDir}/social-content.json`, 'utf8');
  const again = intake(sb);
  assert.equal(fs.readFileSync(`${sb.gapsDir}/social-content.json`, 'utf8'),
    one);
  assert.equal(again.files.length, 0);
  // the same rows filed again are taken in without a duplicate
  fs.writeFileSync(`${sb.pendingDir}/video-a.json`, JSON.stringify(
    { service: 'video-a', rows: [row('video-a.higgsfield.unit-test')] }));
  const third = intake(sb);
  assert.deepEqual(third.problems, []);
  assert.equal(third.added['social-content'], 0);
  assert.equal(fs.readFileSync(`${sb.gapsDir}/social-content.json`, 'utf8'),
    one);
  assert.deepEqual(pendingFiles(sb.pendingDir), []);
});

test('a bad row is refused with its reason and nothing moves', () => {
  const sb = sandbox('web-a', [row('web-a.good', { rival: 'lovable' }),
    row('web-a.bad', { rival: 'Not A Slug' })]);
  const before = fs.readFileSync(`${sb.gapsDir}/website.json`, 'utf8');
  const r = intake(sb);
  assert.ok(r.problems.some((m) => m.includes('unknown rival Not A Slug')));
  assert.equal(fs.readFileSync(`${sb.gapsDir}/website.json`, 'utf8'), before);
  assert.deepEqual(pendingFiles(sb.pendingDir), ['web-a.json']);
});

test('a capability row may name a rival outside the service list', () => {
  const sb = sandbox('video-a', [row('video-a.fal.x', { rival: 'fal' })]);
  assert.deepEqual(intake(sb).problems, []);
});

test('an empty field in a row is refused', () => {
  const sb = sandbox('video-a', [row('video-a.fal.y', { gap: '' })]);
  assert.ok(intake(sb).problems.some((m) => m.includes('gap is empty')));
});

test('a row with its own capability text keeps it, with no aspect', () => {
  const sb = sandbox('web-a', [row('web-a.cap', { rival: 'lovable',
    capability: ['Particles'] })]);
  assert.deepEqual(intake(sb).problems, []);
  const d = JSON.parse(fs.readFileSync(`${sb.gapsDir}/website.json`, 'utf8'));
  const got = d.rows.find((r) => r.id === 'web-a.cap');
  assert.equal(got.aspect, undefined);
  assert.deepEqual(got.capability, ['Particles']);
});

test('a bad file is refused whole; a good file still goes in', () => {
  const sb = sandbox('web-a', [row('web-a.bad', { rival: 'Not A Slug' })]);
  fs.writeFileSync(`${sb.pendingDir}/video-b.json`, JSON.stringify(
    { service: 'video-b', rows: [row('video-b.fal.unit-test')] }));
  const r = intake(sb);
  assert.ok(r.refused > 0);
  assert.equal(r.added['social-content'], 1);
  assert.deepEqual(pendingFiles(sb.pendingDir), ['web-a.json']);
});

test('an unmapped group and a duplicate id are refused', () => {
  const a = intake(sandbox('logo', [row('logo.x')]));
  assert.ok(a.problems.some((m) => m.includes('maps to no service')));
  const two = [row('video-b.dup'), row('video-b.dup')];
  const b = intake(sandbox('video-b', two));
  assert.ok(b.problems.some((m) => m.includes('duplicate video-b.dup')));
});

test('the filed lists stay valid after an intake', () => {
  const sb = sandbox('web-b', [row('web-b.lovable.x', { rival: 'lovable' })]);
  intake(sb);
  const d = JSON.parse(fs.readFileSync(`${sb.gapsDir}/website.json`, 'utf8'));
  assert.deepEqual(fileProblems('website', d), []);
  assert.deepEqual(readGaps('website').service, 'website');
});

test('--check exits 1 while a pending file waits', async () => {
  const { spawnSync } = await import('node:child_process');
  const run = () => spawnSync('node', ['tools/rival-gaps-intake.mjs',
    '--check'], { encoding: 'utf8' });
  const waiting = pendingFiles().length > 0;
  assert.equal(run().status, waiting ? 1 : 0);
});
