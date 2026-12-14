// Checks that unit G1 landed (LEDGER 4gs, 4gt, 4gw, 4gx): platform set-up
// and tracking, for client-onboarding and performance-lead.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { checkSpf, checkDmarc } from
  '../skills/client-onboarding/scripts/dns-auth-check.mjs';
import { evaluate } from '../skills/performance-lead/scripts/alert-check.mjs';

const OWN =
  /needs?\s+the\s+owner|ask the owner|until the owner|managing-director agent/i;

const PACKS = {
  co: {
    dir: 'skills/client-onboarding', evals: 'evals/client-onboarding',
    index: 'g1-index.md',
    methods: ['frameworks/setup-google.md', 'frameworks/setup-meta.md',
      'frameworks/setup-other-platforms.md',
      'frameworks/setup-domain-email.md'],
    playbook: 'playbooks/platform-setup-and-audit.md',
    checklist: 'checklists/tracking-audit.md',
    examples: ['examples/g1-setup-marsa-dental.md',
      'examples/g1-setup-zaitoon-bakery.md'],
    script: 'scripts/dns-auth-check',
  },
  pl: {
    dir: 'skills/performance-lead', evals: 'evals/performance-lead',
    index: 'library/g1/index.md',
    methods: ['library/g1/conversion-setup-by-platform.md',
      'library/g1/attribution-windows-consent.md',
      'library/g1/bigquery-ad-data.md'],
    playbook: 'library/g1/alert-rules.md',
    examples: ['library/g1/example-rawda-alerts.md',
      'library/g1/example-marsa-conversion-plan.md'],
    script: 'scripts/alert-check',
  },
};
const rd = (p) => fs.readFileSync(p, 'utf8');

for (const [id, c] of Object.entries(PACKS)) {
  const read = (f) => rd(path.join(c.dir, f));
  const all = [...c.methods, c.playbook, ...c.examples,
    ...(c.checklist ? [c.checklist] : [])];

  test(`${id}: files exist, dated, sourced from pages read today`, () => {
    const sources = read('sources.md');
    let tags = 0;
    for (const f of all) {
      const text = read(f);
      assert.match(text, /^Verified: 2026-12-1[34]/m, f);
      for (const s of new Set(text.match(/\[S56\d\d\]/g) || [])) {
        tags += 1;
        const n = s.slice(1, -1);
        const block = (sources.split(`## ${n}\n`)[1] || '')
          .split('\n## ')[0];
        assert.match(block, /retrieved: 2026-12-1[34]/, `${f} ${n}`);
      }
    }
    assert.ok(tags >= 6, `${id} cites too few S56xx sources`);
  });

  test(`${id}: methods carry rule, depart, trap and a Choosing part`, () => {
    for (const f of c.methods) {
      const t = read(f);
      assert.ok(/choosing/i.test(t), `${f} lacks Choosing`);
      assert.ok(/trap/i.test(t), `${f} lacks a trap`);
      assert.ok(/depart|misfit|does not fit/i.test(t), `${f} lacks departure`);
      assert.ok((OWN.test(t) || /\[judgment\]/.test(t)) || id === 'co', f);
    }
    assert.ok(/Quality gate/.test(read(c.playbook)), 'playbook lacks gate');
  });

  test(`${id}: examples are fictional and give their reasons`, () => {
    for (const f of c.examples) {
      const t = read(f);
      assert.ok(/fictional/i.test(t), `${f} must say fictional`);
      assert.ok(/Choosing, written down/.test(t), `${f} lacks reasons`);
    }
  });

  test(`${id}: the script has a test with an edge case`, () => {
    const s = path.join(c.dir, `${c.script}.mjs`);
    const t = path.join(c.dir, `${c.script}.test.mjs`);
    assert.ok(fs.existsSync(s) && fs.existsSync(t));
    const body = rd(t);
    assert.ok((body.match(/^test\(/gm) || []).length >= 2);
    assert.ok(/edge/i.test(body), 'one test must be an edge case');
  });

  test(`${id}: evals hold 30 keyed questions, depth, selection`, () => {
    const files = fs.readdirSync(c.evals)
      .filter((f) => /^g1-questions/.test(f));
    let text = '';
    for (const f of files) {
      const body = rd(path.join(c.evals, f));
      assert.ok(body.split('\n').length <= 300, `${f} over 300 lines`);
      text += body;
    }
    const heads = text
      .match(/^### G1-Q\d+ \((core|expert|selection)\)/gm) || [];
    assert.ok(heads.length >= 30, `${heads.length} questions`);
    const n = (k) => heads.filter((h) => h.includes(`(${k})`)).length;
    assert.ok(n('selection') >= 6, 'selection questions');
    assert.ok((n('expert') + n('selection')) * 3 >= heads.length,
      'depth');
    assert.equal((text.match(/Expected answer:/g) || []).length, heads.length);
    assert.equal((text.match(/^File: `/gm) || []).length, heads.length);
  });

  test(`${id}: index links every file and SKILL routes it, within 250`, () => {
    const skill = read('SKILL.md');
    assert.ok(skill.trimEnd().split('\n').length <= 250);
    const router = skill.split('## Router')[1];
    assert.ok(router.includes(c.index));
    const idx = read(c.index);
    const base = path.dirname(c.index);
    for (const f of [...all, `${c.script}.mjs`]) {
      const rel = path.relative(base, f).replace(/\\/g, '/');
      assert.ok(idx.includes(rel) || idx.includes(path.basename(f)),
        `${c.index} does not name ${f}`);
    }
    assert.ok(router.trim().split('\n').pop().includes('G1')
      || router.includes('G1 index'), 'router item');
  });
}

test('the DNS script flags what a senior checks', () => {
  const two = checkSpf(['v=spf1 include:a.ae ~all',
    'v=spf1 include:b.ae ~all']);
  assert.ok(two.some((r) => r.level === 'ERROR'));
  assert.equal(checkDmarc('v=DMARC1; p=reject; rua=mailto:a@b.ae').length, 0);
});

test('the alert script catches a break and clears a normal day', () => {
  const h = Array.from({ length: 8 }, () => ({ spend: 200, clicks: 140,
    conversions: 9 }));
  const bad = evaluate({ platform: 'google', dailyBudget: 200,
    today: { spend: 205, clicks: 138, conversions: 0 }, history: h });
  assert.ok(bad.some((r) => r.rule === 'TRACKING_BREAK'));
  const ok = evaluate({ platform: 'google', dailyBudget: 200,
    today: { spend: 200, clicks: 140, conversions: 9 }, history: h });
  assert.deepEqual(ok, []);
});

test('craft maps mark the G1 topics as held with their files', () => {
  const co = rd('docs/assessment/craft-map/client-onboarding.md');
  const pl = rd('docs/assessment/craft-map/performance-lead.md');
  assert.ok(co.includes('Filled by G1: `frameworks/setup-google.md`'));
  assert.ok(co.includes('Filled by G1: `checklists/tracking-audit.md`'));
  assert.ok(pl.includes('Filled by G1: `library/g1/alert-rules.md`'));
  assert.ok(pl.includes(
    'Filled by G1: `library/g1/conversion-setup-by-platform.md`'));
  assert.equal((co.match(/Filled by G1/g) || []).length, 9);
  assert.equal((pl.match(/Filled by G1/g) || []).length, 6);
});
