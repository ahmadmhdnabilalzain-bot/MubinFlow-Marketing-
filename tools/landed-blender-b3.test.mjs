// Checks that the Blender characters and animation unit (B3, LEDGER 4gs,
// 4gt, 4gu) landed: topic files, sources, repositories, playbooks, the
// script, the questions, the index and the router line.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';

const PACK = 'skills/blender';
const DIR = `${PACK}/library/characters`;
const read = (p) => fs.readFileSync(p, 'utf8');
const TOPICS = ['modelling-retopo', 'rigging-skinning', 'mocap-retarget',
  'hair-cloth-crowds', 'looks-photoreal', 'looks-toon-npr',
  'grease-pencil-2d', 'lipsync'].map((n) => `character-${n}.md`);
const PLAYBOOKS = ['mascot-3d', 'toon-anime', '2d-mixed', 'lipsync-talker',
  'crowd-mocap'].map((n) => `playbook-char-${n}.md`);
const NEW = [...TOPICS, ...PLAYBOOKS, 'repos-b3.md', 'index.md'];
const CLIENTS = /Sahaab|Daleel|Rimal|Tharwa/;

test('1. each topic file has the method parts, cost and FFmpeg', () => {
  for (const f of TOPICS) {
    const t = read(`${DIR}/${f}`);
    assert.match(t, /decision rule/i, `${f} decision rule`);
    assert.match(t, /starting point/i, `${f} starting point`);
    assert.match(t, /depart/i, `${f} depart`);
    assert.match(t, /trap/i, `${f} trap`);
    assert.match(t, /^## Choosing/m, `${f} choosing`);
    assert.match(t, /near\s+alternatives/, `${f} alternatives`);
    assert.match(t, /^## Cost/m, `${f} cost`);
    assert.match(t, /^## FFmpeg finish/m, `${f} FFmpeg`);
    assert.match(t, /tool-ffmpeg-assembly\.md/, `${f} FFmpeg link`);
    assert.match(t, /render-engines-and-cost\.md/, `${f} cost link`);
    assert.ok(t.split('\n').length < 300, `${f} length`);
  }
});

test('1a. every topic lists its methods with the four parts', () => {
  for (const f of TOPICS) {
    const t = read(`${DIR}/${f}`);
    const block = t.split('## Methods at a glance')[1];
    assert.ok(block, `${f} methods`);
    const entries = block.split('\n## ')[0].split('\n- **').slice(1);
    assert.ok(entries.length >= 3, `${f} has ${entries.length} methods`);
    for (const e of entries) {
      const flat = e.replace(/\s+/g, ' ');
      for (const w of ['Decision rule:', 'Starting point:', 'Depart when:',
        'Trap:']) {
        assert.ok(flat.includes(w), `${f}: ${flat.slice(0, 30)} ${w}`);
      }
    }
  }
});

test('1b. the lip sync file links the ElevenLabs pack', () => {
  assert.match(read(`${DIR}/character-lipsync.md`), /elevenlabs\//);
});

test('2. sources S700 to S761 are in sources.md and used', () => {
  const src = read(`${PACK}/sources.md`);
  const used = NEW.map((f) => read(`${DIR}/${f}`)).join('\n');
  for (let n = 700; n <= 761; n++) {
    const block = src.split(`## S${n}\n`)[1];
    assert.ok(block, `S${n} missing`);
    const head = block.split('\n## ')[0];
    assert.match(head, /- url: https:\/\//, `S${n} url`);
    assert.match(head, /- retrieved: 2026-12-13/, `S${n} date`);
    assert.ok(used.includes(`[S${n}]`), `S${n} is never cited`);
  }
});

test('3. repositories: fields, verdicts and nothing vendored', () => {
  const t = read(`${DIR}/repos-b3.md`);
  const recs = t.split(/^## \d+\. /m).slice(1);
  assert.ok(recs.length >= 20, `${recs.length} records`);
  for (const r of recs) {
    for (const k of ['link', 'licence', 'last activity', 'gives',
      'headless in 5.3', 'verdict']) {
      assert.match(r, new RegExp(`- ${k}:`), `${r.split('\n')[0]}: ${k}`);
    }
  }
  for (const v of ['USE', 'STUDY ONLY', 'REJECT']) {
    assert.ok(t.includes(`verdict: ${v}`), v);
  }
  assert.match(t, /Nothing is\s+vendored/);
  assert.ok(!fs.existsSync(`${PACK}/vendor`));
});

test('4. five playbooks with a gate and a UAE fixture client', () => {
  for (const f of PLAYBOOKS) {
    const t = read(`${DIR}/${f}`);
    assert.match(t, /^## Quality gate/m, `${f} gate`);
    assert.match(t, /^## Choosing/m, `${f} fits`);
    assert.match(t, /^## Worked example: /m, `${f} example`);
    assert.match(t, CLIENTS, `${f} client`);
    assert.match(t, /ffmpeg/i, `${f} FFmpeg`);
    assert.match(t, /^## Steps/m, `${f} steps`);
  }
});

test('5. the script plans cues and writes a bpy job', () => {
  const s = `${PACK}/scripts/viseme-keys.mjs`;
  assert.ok(fs.existsSync(s) && fs.existsSync(s.replace('.mjs', '.test.mjs')));
  const dir = fs.mkdtempSync(path.join(process.env.TMPDIR || '/tmp', 'b3-'));
  const cues = path.join(dir, 'c.json');
  fs.writeFileSync(cues, JSON.stringify({ mouthCues: [
    { start: 0, end: 0.4, value: 'X' }, { start: 0.4, end: 1, value: 'D' },
  ] }));
  const r = spawnSync('node', [s, '--cues', cues, '--fps', '24',
    '--dry-run'], { encoding: 'utf8' });
  assert.equal(r.status, 0, r.stderr);
  assert.ok(JSON.parse(r.stdout).events.length >= 4);
  const bad = spawnSync('node', [s, '--cues', cues, '--fps', '0',
    '--dry-run'], { encoding: 'utf8' });
  assert.notEqual(bad.status, 0);
  // with it set the child skips every file and exits 0
  const env = { ...process.env };
  delete env.NODE_TEST_CONTEXT;
  for (const name of ['viseme-keys', 'alignment-cues']) {
    const file = `${PACK}/scripts/${name}.test.mjs`;
    assert.ok(fs.existsSync(file), file);
    const t = spawnSync('node', ['--test', file],
      { encoding: 'utf8', env });
    assert.equal(t.status, 0, t.stdout);
  }
});

test('6. at least 30 questions, a third at expert depth, keyed', () => {
  const t = read('evals/blender/b3-questions.md')
    + read('evals/blender/b3-questions-2.md');
  const qs = t.split(/^### Q-B3-\d+$/m).slice(1);
  assert.ok(qs.length >= 30, `${qs.length} questions`);
  const expert = qs.filter((q) => q.includes('Depth: expert')).length;
  assert.ok(expert * 3 >= qs.length, `${expert} expert of ${qs.length}`);
  for (const q of qs) {
    assert.match(q, /Expected answer:/);
    const f = q.match(/File: `([^`]+)`/);
    assert.ok(f && fs.existsSync(`${PACK}/${f[1]}`), `file in ${q}`);
    const ask = q.split('Expected answer:')[0];
    assert.doesNotMatch(ask, /\b(render|build|make|create) (me )?a /i);
  }
});

test('7. the index links every new file; one router line', () => {
  const idx = read(`${DIR}/index.md`);
  for (const f of [...TOPICS, ...PLAYBOOKS, 'repos-b3.md']) {
    assert.ok(idx.includes(`](${f})`), `${f} not in the index`);
  }
  for (const w of ['viseme-keys.mjs', 'b3-questions.md',
    'landed-blender-b3.test.mjs']) {
    assert.ok(idx.includes(w), w);
  }
  const skill = read(`${PACK}/SKILL.md`);
  const lines = skill.trimEnd().split('\n');
  assert.ok(lines.length <= 250, 'SKILL.md length');
  const mine = lines.filter((l) => l.includes('library/characters/index.md'));
  assert.equal(mine.length, 1);
  assert.ok(lines.indexOf(mine[0]) > lines.indexOf('## Router'),
    'the item is inside the Router');
  assert.ok(skill.includes('## Router'));
});

test('rules: invented characters, UAE only, no compliance claim', () => {
  for (const f of NEW) {
    const t = read(`${DIR}/${f}`);
    assert.doesNotMatch(t, /\b(certified|compliant with|approved by the)\b/i,
      `${f} claims`);
    assert.doesNotMatch(t, /\b(Saudi|Qatar|Egypt|Kuwait|Oman|India)\b/, f);
  }
  assert.match(read(`${DIR}/index.md`), /no real person/i);
});
