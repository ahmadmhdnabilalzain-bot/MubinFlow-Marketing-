// Checks that the T3 mastery unit landed (LEDGER 4gs, 4gt): TikTok,
// Snapchat and Google Ads build playbooks, router lines, worked
// examples, the platform checker, questions with keys, and sources.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { checkPlatform }
  from '../skills/ppc-specialist/scripts/check-platform-build.mjs';

const PACK = 'skills/ppc-specialist';
const read = (p) => fs.readFileSync(path.join(PACK, p), 'utf8');
const PLAYBOOKS = {
  'playbooks/tiktok-campaign-build.md': 'playbooks/tiktok-snapchat.md',
  'playbooks/snapchat-campaign-build.md': 'playbooks/tiktok-snapchat.md',
  'playbooks/google-ads-build.md': 'playbooks/google-search.md',
  'playbooks/google-ads-pmax-demand-gen-build.md':
    'playbooks/google-search.md',
};
const EXAMPLES = ['tiktok-build-cafe', 'tiktok-build-salon',
  'snapchat-build-gym', 'google-build-clinic',
  'google-build-home-services', 'google-build-shop']
  .map((n) => `library/examples/${n}.md`);

test('each playbook has numbered settings with the four labels', () => {
  for (const f of Object.keys(PLAYBOOKS)) {
    const text = read(f);
    assert.match(text, /^Verified: 2026-12-13$/m, f);
    const heads = text.match(/^## \d+\. .+$/gm) || [];
    assert.ok(heads.length >= 8, `${f}: ${heads.length} settings`);
    for (const w of ['Decision rule', 'Default', 'Depart when', 'Trap']) {
      assert.ok(text.includes(w), `${f}: ${w}`);
    }
    for (const h of ['## Advanced methods', '## Quality gate',
      '## Output']) assert.ok(text.includes(h), `${f}: ${h}`);
    assert.match(text, /check-platform-build\.mjs/, f);
    assert.ok(text.includes('## Which approach fits'), f);
    assert.ok(text.split('\n').length < 300, f);
  }
});

test('the router names each playbook before the older one', () => {
  const skill = read('SKILL.md');
  assert.ok(skill.trimEnd().split('\n').length <= 250);
  const router = skill.split('## Router')[1].split('\n');
  for (const [f, older] of Object.entries(PLAYBOOKS)) {
    const mine = router.findIndex((l) => l.includes(path.basename(f)));
    const other = router.findIndex((l) => l.includes(older));
    assert.ok(mine > -1 && mine < other, f);
  }
  const pl = fs.readFileSync('skills/performance-lead/SKILL.md', 'utf8');
  assert.ok(pl.trimEnd().split('\n').length <= 250);
  assert.match(pl, /check-platform-build\.mjs/);
});

test('six examples carry a passing build and a non-expert version', () => {
  const platforms = new Set();
  for (const e of EXAMPLES) {
    const text = read(e);
    assert.match(text, /^Verified: 2026-12-13$/m, e);
    assert.match(text, /^Destination: .+$/m, e);
    assert.match(text, /non-expert/i, e);
    assert.match(text, /AED/, e);
    const json = text.match(/```json\n([\s\S]+?)\n```/);
    assert.ok(json, `${e} has a build`);
    const build = JSON.parse(json[1]);
    platforms.add(build.platform);
    const errors = checkPlatform(build).filter((f) => f.severity === 'error');
    assert.deepEqual(errors, [], e);
  }
  assert.deepEqual([...platforms].sort(), ['google', 'snapchat', 'tiktok']);
  assert.ok(read('library/examples/index.md').includes('tiktok-build-cafe'));
});

test('the checker and its test exist; the pre-launch list runs it', () => {
  for (const f of ['check-platform-build.mjs',
    'check-platform-build.test.mjs']) {
    assert.ok(fs.existsSync(path.join(PACK, 'scripts', f)), f);
  }
  const text = read('checklists/pre-launch.md');
  assert.match(text, /check-platform-build\.mjs/);
  assert.match(text, /performance lead.*review|review.*performance lead/is);
});

test('30 or more questions with keys, a third at expert depth', () => {
  const text = ['a', 'b', 'c'].map((x) => fs.readFileSync(
    `evals/ppc-specialist/questions-t3-${x}.md`, 'utf8')).join('\n');
  const qs = text.split(/^### Q\d+$/m).slice(1);
  assert.ok(qs.length >= 30, `${qs.length} questions`);
  for (const q of qs) {
    assert.match(q, /Expected: /);
    const file = q.match(/^File: (.+)$/m);
    assert.ok(file && fs.existsSync(path.join(PACK, file[1])), q);
  }
  assert.ok((text.match(/SELECTION\./g) || []).length >= 5);
  const deep = (q) => q.includes('EXPERT') || q.includes('SELECTION');
  const expert = qs.filter(deep).length;
  assert.ok(expert * 3 >= qs.length, `${expert} expert of ${qs.length}`);
});

test('every source id used exists, dated, and links resolve', () => {
  const sources = read('sources.md');
  const files = [...Object.keys(PLAYBOOKS), ...EXAMPLES];
  for (const f of files) {
    const text = read(f);
    for (const id of new Set(text.match(/\[S\d+\]/g) || [])) {
      const n = id.slice(1, -1);
      const block = (sources.split(`## ${n}\n`)[1] || '').split('\n## ')[0];
      assert.match(block, /retrieved: 2026-12-\d\d/, `${f} ${n}`);
      if (Number(n.slice(1)) >= 4200) {
        assert.match(block, /retrieved: 2026-12-13/, `${f} ${n}`);
      }
    }
    for (const m of text.matchAll(/\]\((?!http)([^)#]+\.md)\)/g)) {
      const target = path.join(PACK, path.dirname(f), m[1]);
      assert.ok(fs.existsSync(target), `${f} -> ${m[1]}`);
    }
  }
});
