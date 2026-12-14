// Checks that tool mastery unit T4 landed (LEDGER 4gs, 4gt): the SEO
// and CRO tooling playbooks, checkers, examples, evals and router
// lines, all linked and sourced.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { checkPlan as seoCheck }
  from '../skills/seo-specialist/scripts/check-seo-tooling.mjs';
import { checkPlan as croCheck }
  from '../skills/cro-specialist/scripts/check-cro-tooling.mjs';

const PACKS = {
  seo: {
    dir: 'skills/seo-specialist', evals: 'evals/seo-specialist',
    check: seoCheck, script: 'check-seo-tooling',
    entry: 'playbooks/seo-tool-build.md',
    playbooks: ['search-console-settings', 'crawl-audit-settings',
      'keyword-competitor-data', 'speed-schema-bing-tools']
      .map((n) => `playbooks/${n}.md`),
    examples: ['clinic', 'cafe', 'home-services']
      .map((n) => `library/examples/seo-tooling-${n}.md`),
    settingFiles: ['playbooks/search-console-settings.md',
      'playbooks/crawl-audit-settings.md'],
  },
  cro: {
    dir: 'skills/cro-specialist', evals: 'evals/cro-specialist',
    check: croCheck, script: 'check-cro-tooling',
    entry: 'playbooks/cro-tool-build.md',
    playbooks: ['clarity-settings', 'test-platform-statistics']
      .map((n) => `playbooks/${n}.md`),
    examples: ['clinic', 'shop', 'gym']
      .map((n) => `library/examples/cro-tooling-${n}.md`),
    settingFiles: ['playbooks/clarity-settings.md',
      'playbooks/test-platform-statistics.md'],
  },
};
const rd = (p) => fs.readFileSync(p, 'utf8');

for (const [id, c] of Object.entries(PACKS)) {
  const read = (f) => rd(path.join(c.dir, f));
  const all = [c.entry, ...c.playbooks, ...c.examples];

  test(`${id}: files exist, dated and sourced`, () => {
    const sources = read('sources.md');
    for (const f of all) {
      const text = read(f);
      assert.match(text, /^Verified: 2026-12-1[34]\b/m, f);
      for (const s of new Set(text.match(/\[S\d+\]/g) || [])) {
        const n = s.slice(1, -1);
        const block = (sources.split(`## ${n}\n`)[1] || '')
          .split('\n## ')[0];
        assert.match(block, /retrieved: 2026-12-\d\d/, `${f} ${n}`);
      }
    }
  });

  test(`${id}: settings carry decision rule, default, trap`, () => {
    for (const f of c.settingFiles) {
      const t = read(f);
      for (const w of ['Decision rule', 'Default', 'Trap']) {
        assert.ok(t.includes(w), `${f} lacks ${w}`);
      }
      assert.ok((t.match(/^## \d+\./gm) || []).length >= 6, f);
      assert.match(t, /Quality gate/);
    }
  });

  test(`${id}: the router names every playbook within 250 lines`, () => {
    const skill = read('SKILL.md');
    assert.ok(skill.split('\n').length <= 250);
    const router = skill.split('## Router')[1];
    for (const f of [c.entry, ...c.playbooks]) {
      assert.ok(router.includes(f), f);
    }
    assert.ok(router.includes('library/examples/index.md'));
    assert.ok(router.includes(c.script));
  });

  test(`${id}: the playbook sends the agent to the checker`, () => {
    assert.match(read(c.entry), new RegExp(`${c.script}\\.mjs`));
    assert.match(read(c.entry), /Quality gate/);
  });

  test(`${id}: examples carry a plan the checker passes`, () => {
    assert.ok(c.examples.length >= 3);
    for (const e of c.examples) {
      const text = read(e);
      const m = text.match(/```json\n([\s\S]*?)```/);
      assert.ok(m, `${e} has a plan`);
      const errs = c.check(JSON.parse(m[1]))
        .filter((x) => x.severity === 'error');
      assert.deepEqual(errs, [], e);
      assert.match(text, /Non-expert version/, e);
      assert.match(text, /fictional/i, e);
    }
    assert.ok(fs.existsSync(path.join(c.dir, 'library/examples/index.md')));
  });

  test(`${id}: the checker has its test beside it`, () => {
    const t = path.join(c.dir, 'scripts', `${c.script}.test.mjs`);
    assert.ok(fs.existsSync(t));
    assert.ok((rd(t).match(/^test\(/gm) || []).length >= 2);
  });

  test(`${id}: at least 30 questions, a third at expert depth`, () => {
    const files = fs.readdirSync(c.evals)
      .filter((n) => /^questions-tools/.test(n));
    let n = 0;
    let expert = 0;
    for (const f of files) {
      const text = rd(path.join(c.evals, f));
      const blocks = text.split(/^### Q\d+$/m).slice(1);
      for (const b of blocks) {
        n += 1;
        assert.match(b, /Expected:/);
        assert.match(b, /File: /);
        if (b.includes('(expert)')) expert += 1;
      }
    }
    assert.ok(n >= 30, `${n} questions`);
    assert.ok(expert * 3 >= n, `${expert} expert of ${n}`);
  });
}

test('the shared rules hold: UAE only, no compliance claim', () => {
  for (const c of Object.values(PACKS)) {
    for (const f of [c.entry, ...c.playbooks]) {
      const t = fs.readFileSync(path.join(c.dir, f), 'utf8');
      assert.doesNotMatch(t, /\b(certified|GDPR-compliant)\b/i, f);
    }
  }
});
