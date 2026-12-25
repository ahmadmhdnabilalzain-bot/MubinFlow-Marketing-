process.env.MF_USAGE_SERVICE ??= 'website';
// The floor-guidelines step through its tool (LEDGER 4mj, 4lc): scripted
// seats stand in for the two models; the tool must write the page and
// its twin only for an accepted set, and hold a set the checker keeps
// refusing. Planted fault and live proof: lab/w-floor-guide/.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const tool = path.join(root, 'tools/floor-guidelines.mjs');
const FLOOR = 'skills/web-developer/library/floor';
const MODEL = 'claude-sonnet-5-5';
const POINTS = ['type', 'colour', 'layout', 'navigation', 'imagery',
  'motion', 'interaction', 'content', 'speed', 'phone'];

const seats = (dir, refuse) => {
  const f = path.join(dir, 'seats.mjs');
  fs.writeFileSync(f, `
const ids = (p) => [...p.matchAll(/^- (\\S+) \\((\\S+)\\): /gm)]
  .map((m) => ({ id: m[1], sector: m[2] }));
const draft = (p) => {
  const sites = ids(p);
  const g = (pt, n) => ({ id: 'g-' + pt, point: pt, check: 'picture',
    sentence: 'A page must meet the ' + pt + ' point, checked by eye.',
    sites: [sites[n].id, sites[n + 1].id] });
  const sectors = [...new Set(sites.map((s) => s.sector))];
  return { general: ${JSON.stringify(POINTS)}.map((p, n) => g(p, n)),
    sectors: sectors.map((s) => ({ sector: s, guidelines: [{
      id: 'x-' + s, point: 'layout', check: 'measure',
      sentence: 'The ' + s + ' first screen names the offer plainly.',
      sites: [sites.find((x) => x.sector === s).id] }] })) };
};
const seat = (vendor, model, say) => ({ id: vendor, vendor, model,
  ask: async (a) => ({ text: say(a.prompt), costUsd: 0.25 }) });
const talked = (p) => JSON.parse(/^[A-Z]+:\\n(.*)\\n/.exec(p)[1])
  .map((t) => t.id);
const have = (p, say) => p.startsWith('RULINGS:')
  ? JSON.stringify({ have: talked(p) }) : say();
export const floorSeats = () => ({
  writer: seat('anthropic', ${JSON.stringify(MODEL)},
    (p) => have(p, () => JSON.stringify(draft(p)))),
  checker: seat('anthropic', 'claude-opus-5-5', (p) => have(p, () =>
    JSON.stringify({ verdicts: JSON.parse(/GUIDELINES:\\n(.*)\\n/
      .exec(p)[1]).guidelines.map((g) => ({ id: g.id,
      ok: ${refuse} !== true, why: 'no' })) }))),
  ruler: seat('anthropic', 'claude-opus-5-5', (p) => JSON.stringify({
    rulings: talked(p).map((id) => ({ id, keep: false, why: 'no' })) })) });
`);
  return f;
};

const rig = () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'floor-tool-'));
  const floor = path.join(dir, FLOOR);
  fs.mkdirSync(floor, { recursive: true });
  const craft = path.join(root, 'skills/web-developer/library/craft');
  fs.copyFileSync(path.join(craft, 'study-set-type.md'),
    path.join(floor, 'type.md'));
  fs.copyFileSync(path.join(craft, 'study-set-art.md'),
    path.join(floor, 'art.md'));
  fs.mkdirSync(path.join(dir, 'org'));
  fs.copyFileSync(path.join(root, 'org/runtime.json'),
    path.join(dir, 'org/runtime.json'));
  return { dir, floor };
};
const run = (dir, members) => spawnSync('node', ['--import', 'tsx', tool,
  '--root', dir, '--members', members, '--out', path.join(dir, 'run.json'),
  '--parts-dir', path.join(dir, 'parts')],
{ encoding: 'utf8', cwd: root });

test('an accepted set is written, with its twin and hash', () => {
  const { dir, floor } = rig();
  const r = run(dir, seats(dir, false));
  assert.equal(r.status, 0, r.stdout + r.stderr);
  assert.match(r.stdout, /ACCEPTED 10 general and 2 sectors after 0 round/);
  const twin = JSON.parse(fs.readFileSync(
    path.join(dir, 'org/floor-guidelines.json'), 'utf8'));
  assert.match(twin.studyHash.join(''), /^[a-f0-9]{64}$/);
  assert.equal(twin.sites.length, 12);
  assert.ok(fs.existsSync(path.join(floor, 'guidelines-general.md')));
});

test('a set the checker keeps refusing is held and writes nothing', () => {
  const { dir, floor } = rig();
  const r = run(dir, seats(dir, true));
  assert.equal(r.status, 1);
  assert.match(r.stdout, /HELD for the operator/);
  assert.ok(!fs.existsSync(path.join(dir, 'org/floor-guidelines.json')));
  assert.ok(!fs.existsSync(path.join(floor, 'guidelines-general.md')));
});

const tool2 = (dir, ...a) => spawnSync('node', ['--import', 'tsx', tool,
  '--root', dir, ...a], { encoding: 'utf8', cwd: root,
  env: { ...process.env, MF_JOBS_ROOT: path.join(dir, 'jobs') } });

test('a rehearsal passes offline and writes the receipt (LEDGER 4mq)', () => {
  const { dir } = rig();
  const receipt = path.join(dir, 'rehearsal.json');
  const r = tool2(dir, '--rehearse', '--receipt', receipt);
  assert.equal(r.status, 0, r.stdout + r.stderr);
  assert.match(r.stdout, /REHEARSAL passed/);
  const j = JSON.parse(fs.readFileSync(receipt, 'utf8'));
  assert.match(j.inputsHash, /^[a-f0-9]{64}$/);
  assert.equal(j.rehearsal.steps.length, 11);
});

test('a live run without a rehearsal or a relay never starts', () => {
  const { dir } = rig();
  const r = tool2(dir, '--job', 'INT-floor-test', '--receipt',
    path.join(dir, 'none.json'));
  assert.equal(r.status, 1, r.stdout + r.stderr);
  assert.doesNotMatch(r.stdout, /REFUSED the job has no cap/); // 4nd
  assert.match(r.stdout, /REFUSED no rehearsal passed/);
  assert.ok(!fs.existsSync(path.join(dir, 'jobs')));
});

test('a rehearsal of other inputs does not open a live run', () => {
  const { dir, floor } = rig();
  const receipt = path.join(dir, 'rehearsal.json');
  assert.equal(tool2(dir, '--rehearse', '--receipt', receipt).status, 0);
  fs.appendFileSync(path.join(floor, 'type.md'), '\nOne more thing.\n');
  const r = tool2(dir, '--job', 'INT-floor-test', '--receipt', receipt);
  assert.equal(r.status, 1);
  assert.match(r.stdout, /REFUSED the rehearsal was of other inputs/);
});
