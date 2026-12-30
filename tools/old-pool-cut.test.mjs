// Owner rule 5dt: no agent reads the old knowledge pool. There is no
// switch and no fallback. A seat's prompt carries no passage of it, a
// seat's tools open none of it, and the code holds no road to it.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { assemble } from './lib/model-door.mjs';
import { SERVICES } from './lib/rules-kinds.mjs';
import { talkSystem } from './lib/talk-system.mjs';
import { buildSystem } from './media-review.mjs';
import { agentIds, codeRoads, poolGrams, poolHits, roadsIn, seatOf }
  from './lib/old-pool-cut.mjs';
import { ALLOWED } from './lib/old-pool-allowed.mjs';

const ROOT = path.resolve(import.meta.dirname, '..');
const grams = poolGrams(ROOT);
const tracked = execFileSync('git', ['ls-files', '-z', 'packages/runner/src',
  'agents'], { cwd: ROOT, encoding: 'utf8' }).split('\0')
  .filter((f) => f && fs.existsSync(path.join(ROOT, f)));
const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');

test('the 23 agents are all here', () => {
  assert.equal(agentIds(ROOT).length, 23);
});

test('no seat prompt carries a passage of the old pool', async () => {
  const bad = [];
  for (const id of agentIds(ROOT)) {
    const hits = poolHits(grams, (await seatOf(ROOT, id)).prompt);
    if (hits.length) bad.push(`${id}: ${hits.length} (${hits[0]})`);
  }
  assert.deepEqual(bad, []);
});

test('a tools seat carries none either, in its work or a talk', () => {
  const bad = [];
  for (const id of agentIds(ROOT)) {
    for (const text of [buildSystem(id).text, talkSystem(id, 'rule')]) {
      const hits = poolHits(grams, text);
      if (hits.length) bad.push(`${id}: ${hits.length} (${hits[0]})`);
    }
  }
  assert.deepEqual(bad, []);
});

test('no seat prompt names a path of the old pool', async () => {
  const bad = [];
  for (const id of agentIds(ROOT)) {
    for (const text of [(await seatOf(ROOT, id)).prompt,
      buildSystem(id).text]) {
      const at = /(skills|knowledge-index)\/[\w./-]+/.exec(text);
      if (at) bad.push(`${id}: ${at[0]}`);
    }
  }
  assert.deepEqual(bad, []);
});

test('what the door adds names no path of the old pool', () => {
  const bad = new Set();
  for (const id of agentIds(ROOT)) {
    for (const service of SERVICES) {
      const { prefix, tail } = assemble(id, undefined, { service });
      const text = `${prefix}\n${tail ?? ''}`;
      const at = /(skills|knowledge-index)\/[\w./-]+/.exec(text);
      if (at) bad.add(`${service}: ${at[0]}`);
    }
  }
  assert.deepEqual([...bad], []);
});

test('no image or deploy guide builds the old pool\'s search', () => {
  const files = ['engines/gpu-studio/Dockerfile',
    'packages/host-prod/deploy/Dockerfile', 'docs/plan/deploy-runbook.md',
    'docs/deploy/capacity.md', '.github/workflows/gpu-studio-image.yml'];
  const bad = files.filter((f) => /rerank|embed\.py|model_pins/i
    .test(fs.readFileSync(path.join(ROOT, f), 'utf8')));
  assert.deepEqual(bad, []);
});

test('the studio image needs no transfer package to download', () => {
  const image = fs.readFileSync(path.join(ROOT,
    'engines/gpu-studio/Dockerfile'), 'utf8');
  // the base image turns hf_transfer on; this hub does not read it
  assert.match(image, /"huggingface_hub==2\.8\.0"/);
});

test('no seat holds a tool that opens the old pool', async () => {
  const bad = [];
  for (const id of agentIds(ROOT)) {
    const { tools } = await seatOf(ROOT, id);
    const open = tools.filter((t) => ['read', 'glob', 'grep',
      'knowledge_search'].includes(t));
    if (open.length) bad.push(`${id}: ${open.join(', ')}`);
  }
  assert.deepEqual(bad, []);
});

test('the runner and the agent files hold no road to it', () => {
  assert.deepEqual(tracked.flatMap((f) => roadsIn(f, read(f))), []);
});

const all = execFileSync('git', ['ls-files', '-z', 'tools', 'packages',
  'apps', 'agents', 'engines', 'scripts', '.github'],
{ cwd: ROOT, encoding: 'utf8', maxBuffer: 1e8 }).split('\0').filter(Boolean);

test('no code file outside the pool names it, but those allowed', () => {
  const found = codeRoads(ROOT, all);
  assert.deepEqual(Object.entries(found).filter(([f]) => !ALLOWED[f])
    .flatMap(([, hits]) => hits), []);
  // an entry whose file no longer names it comes off the list
  assert.deepEqual(Object.keys(ALLOWED).filter((f) => !found[f]), []);
});

test('a planted link of each kind is caught', () => {
  for (const line of ["join(root, 'skills', id)", '"../../skills/taste"',
    'read `skills/taste/SKILL.md`', 'knowledge-index/taste.json',
    "import { Knowledge } from './knowledge';", 'knowledge_search',
    'org/knowledge-pool.json',
    '- Before any action, open the pool segments of the service(s).',
    'carries `hashtags` from the hashtag method in your pack',
    "reviewFile(r, m, usd, ['skills/creative-director/SKILL.md']));",
    "export const SEGMENT_FILE = 'skills/web-blocks/placeable.md';",
    'the playbooks named briefing-first-meeting are how you run it',
    'Your system text carries the knowledge of your service']) {
    assert.equal(roadsIn('x.ts', line).length, 1, line);
  }
  const passage = [...grams].find(() => true);
  assert.equal(poolHits(grams, `You are a seat. ${passage}.`).length, 1);
});
