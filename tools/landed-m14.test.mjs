// Checks that unit M14 landed (LEDGER 4gt, 4gx): cro-specialist,
// marketing-strategist and performance-lead craft gaps.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { nonEmpty } from './lib/non-empty.mjs';
import { adjust } from
  '../skills/performance-lead/scripts/multiple-tests.mjs';
import { consentReach } from
  '../skills/cro-specialist/scripts/consent-reach.mjs';
import { mixFloor } from
  '../skills/marketing-strategist/scripts/mix-floor.mjs';

const OWN =
  /needs?\s+the\s+owner|ask the owner|until the owner|managing-director agent/i;

const L = 'library/m14/';
const PACKS = {
  'cro-specialist': {
    ids: [11300, 11312],
    methods: ['choosing-research-method', 'test-platform-reference',
      'consent-and-test-branches', 'prototype-tests',
      'uae-benchmarks-refresh'],
    playbook: 'playbook-prototype-round',
    examples: ['example-zahra-beauty-consent-test',
      'example-hadaf-training-prototype'],
    script: 'scripts/consent-reach',
    map: ['library/m14/prototype-tests.md',
      'library/m14/choosing-research-method.md',
      'library/m14/consent-and-test-branches.md'],
  },
  'marketing-strategist': {
    ids: [11320, 11325],
    methods: ['growth-ladder', 'choosing-channel-mix', 'choosing-levers',
      'ai-use-in-strategy-outputs', 'community-motives',
      'free-strategy-tools'],
    playbook: 'playbook-channel-mix-decision',
    examples: ['example-rawda-bakery-ladder', 'example-najm-fitness-mix'],
    script: 'scripts/mix-floor',
    map: ['Filled by M14: `library/m14/growth-ladder.md`',
      'Filled by M14: `library/m14/choosing-levers.md`'],
  },
  'performance-lead': {
    ids: [11340, 11350],
    methods: ['mmm-in-practice', 'experiments-at-scale',
      'creative-testing-at-volume', 'auction-and-competitive-intelligence',
      'dashboards', 'regulated-advertisers', 'video-ctv-audio',
      'funnel-cro-handoff', 'team-and-commercial', 'choosing-automation'],
    playbook: 'playbook-mmm-engagement',
    examples: ['example-sahm-mmm-plan', 'example-wasl-creative-cadence'],
    script: 'scripts/multiple-tests',
    map: ['Filled by M14: `library/m14/mmm-in-practice.md`',
      'Filled by M14: `library/m14/team-and-commercial.md`'],
  },
};
const rd = (p) => fs.readFileSync(p, 'utf8');

for (const [pack, c] of Object.entries(PACKS)) {
  const dir = `skills/${pack}`;
  const read = (f) => rd(path.join(dir, f));
  const md = (n) => `${L}${n}.md`;
  const methods = c.methods.map(md);
  const all = [...methods, md(c.playbook), ...c.examples.map(md)];

  test(`${pack}: files exist, dated, sources read today`, () => {
    const sources = read('sources.md');
    const mine = new Set();
    for (const f of all) {
      const text = read(f);
      assert.match(text, /^Verified: 2026-12-14/m, f);
      for (const s of text.match(/\[S11\d{3}\]/g) || []) mine.add(s);
    }
    assert.ok(mine.size >= 4, `${pack}: only ${mine.size} sources cited`);
    for (let n = c.ids[0]; n <= c.ids[1]; n += 1) {
      const block = (sources.split(`## S${n}\n`)[1] || '')
        .split('\n## ')[0];
      assert.match(block, /retrieved: 2026-12-14/, `S${n}`);
    }
  });

  test(`${pack}: methods carry Choosing, trap and departure`, () => {
    for (const f of methods) {
      const t = read(f);
      assert.ok(/## Choosing/.test(t), `${f} lacks Choosing`);
      assert.ok(/trap/i.test(t), `${f} lacks a trap`);
      assert.ok(/depart|does not fit/i.test(t), `${f} lacks departure`);
      assert.ok((OWN.test(t) || /\[judgment\]/.test(t)), `${f} tags`);
    }
    const p = read(md(c.playbook));
    assert.ok(/Quality gate/.test(p) && /## Choosing/.test(p));
    assert.ok(/Hand-in/.test(p));
  });

  test(`${pack}: examples are fictional and give their reasons`, () => {
    for (const e of c.examples) {
      const t = read(md(e));
      assert.ok(/fictional/i.test(t), e);
      assert.ok(/Choosing, written down|Decision/.test(t), e);
    }
  });

  test(`${pack}: evals hold 30 keyed questions, depth and selection`, () => {
    const f = `evals/${pack}/m14-questions.md`;
    const text = rd(f);
    assert.ok(text.trimEnd().split('\n').length <= 300);
    const heads = text.match(/^### M14-Q\d+ \((core|expert|selection)\)/gm)
      || [];
    assert.ok(heads.length >= 30, `${heads.length} questions`);
    const n = (k) => heads.filter((h) => h.includes(`(${k})`)).length;
    assert.ok(n('selection') >= 6, 'selection questions');
    assert.ok(n('expert') * 3 >= heads.length - 1, 'expert depth');
    assert.equal((text.match(/Expected answer:/g) || []).length,
      heads.length);
    for (const m of nonEmpty(text.matchAll(/^File: `([^`]+)`/gm))) {
      assert.ok(fs.existsSync(path.join(dir, m[1])), m[1]);
    }
  });

  test(`${pack}: index links all, SKILL routes it, within 250`, () => {
    const skill = read('SKILL.md');
    assert.ok(skill.trimEnd().split('\n').length <= 250);
    assert.ok(skill.split('## Router')[1]?.includes(`${L}index.md`)
      || skill.includes(`${L}index.md`));
    const idx = read(`${L}index.md`);
    for (const f of [...all, `${c.script}.mjs`]) {
      assert.ok(idx.includes(path.basename(f)), `index lacks ${f}`);
    }
    assert.ok(fs.existsSync(path.join(dir, `${c.script}.test.mjs`)));
    const t = read(`${c.script}.test.mjs`);
    assert.ok((t.match(/^test\(/gm) || []).length >= 2);
    assert.ok(/edge/i.test(t));
  });

  test(`${pack}: the craft map marks the filled topics held`, () => {
    const map = rd(`docs/assessment/craft-map/${pack}.md`);
    for (const k of c.map) assert.ok(map.includes(k), k);
  });
}

test('the p-value script separates Holm from Benjamini-Hochberg', () => {
  const r = adjust([0.012, 0.016, 0.02, 0.03, 0.2]);
  assert.equal(r.holmWins, 0);
  assert.equal(r.bhWins, 4);
});

test('the consent script lengthens a run as consent falls', () => {
  const a = consentReach({ visitorsPerDay: 3000, consentRate: 1,
    baseline: 0.03, relMde: 0.15 });
  const b = consentReach({ visitorsPerDay: 3000, consentRate: 0.7,
    baseline: 0.03, relMde: 0.15 });
  assert.ok(b.days > a.days);
});

test('the mix script flags a channel under its floor', () => {
  const r = mixFloor({ budget: 3000, channels: [
    { name: 'a', share: 0.5, floor: 2000 },
    { name: 'b', share: 0.5, floor: 1500 }] });
  assert.deepEqual(r.below, ['a']);
});

test('UAE sweep: foreign markets are gone from the swept lines', () => {
  const bad = /UK data|UK award|skewed to the UK|Western samples/;
  for (const f of ['frameworks/brand-and-activation.md',
    'frameworks/motivation-and-message.md',
    'frameworks/behavioural-science.md',
    'examples/borrowed-ratio-khayal-furniture.md']) {
    assert.ok(!bad.test(rd(`skills/marketing-strategist/${f}`)), f);
  }
  assert.ok(!/US adults/.test(
    rd('skills/cro-specialist/frameworks/trust-and-social-proof.md')));
});
