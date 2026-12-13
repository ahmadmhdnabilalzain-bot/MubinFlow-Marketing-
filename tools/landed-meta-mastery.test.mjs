// Checks that the Meta mastery unit landed (LEDGER 4gr): the build
// playbook, its router line, the worked examples, the build checker
// and the pre-launch steps.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { checkBuild }
  from '../skills/ppc-specialist/scripts/check-meta-build.mjs';

const PACK = 'skills/ppc-specialist';
const read = (p) => fs.readFileSync(path.join(PACK, p), 'utf8');
const PLAYBOOK = 'playbooks/meta-campaign-build.md';
const EXAMPLES = ['cafe', 'salon', 'clinic', 'shop', 'gym', 'home-services']
  .map((n) => `library/examples/meta-build-${n}.md`);
const DESTINATIONS = ['WhatsApp chat', 'booking link', 'website',
  'Instagram profile'];
const NEW_FILES = [PLAYBOOK, ...EXAMPLES];

const HEADINGS = [
  'Goal, objective and performance goal',
  'Campaign structure, budget level and learning',
  'Conversion location, destination and event',
  'Audience',
  'Location',
  'Age, gender and language',
  'Placements, devices and assets',
  'Bid, cost controls, frequency and attribution',
  'Creative',
  'Naming, launch checks and the first 72 hours',
];

test('the playbook exists and the router names it first', () => {
  assert.ok(fs.existsSync(path.join(PACK, PLAYBOOK)));
  const skill = read('SKILL.md');
  const router = skill.split('## Router')[1];
  const lines = router.split('\n');
  const mine = lines.findIndex((l) => l.includes('meta-campaign-build'));
  const other = lines.findIndex((l) => l.includes('playbooks/meta.md'));
  assert.ok(mine > -1 && mine < other, 'router line before Meta build');
  assert.match(lines[mine], /campaigns/i);
});

test('every setting heading is in the playbook', () => {
  const text = read(PLAYBOOK);
  for (const h of HEADINGS) {
    assert.match(text, new RegExp(`^## \\d+\\. ${h}$`, 'm'), h);
  }
  for (const w of ['decision rule', 'Default', 'Depart when', 'Trap']) {
    assert.ok(text.includes(w), w);
  }
});

test('the playbook sends the agent to the checker first', () => {
  const text = read(PLAYBOOK);
  assert.match(text, /check-meta-build\.mjs/);
  assert.match(text, /performance lead/);
});

test('each example exists and names its destination', () => {
  assert.ok(EXAMPLES.length >= 5);
  for (const e of EXAMPLES) {
    const text = read(e);
    const m = text.match(/^Destination: (.+)$/m);
    assert.ok(m, `${e} has a Destination line`);
    assert.ok(DESTINATIONS.some((d) => m[1].includes(d)), e);
    assert.match(text, /Non-expert/i, `${e} has the non-expert version`);
    assert.match(text, /AED/, e);
  }
});

const weak = (patch) => {
  const b = {
    client: { sector: 'salon', catchmentKm: 4, customerListSize: 300 },
    campaignType: 'acquisition', objective: 'Leads',
    destination: 'booking_link',
    budget: { daily: 120, targetCost: 15, bid: 'highest_volume' },
    assumptions: { cpm: 16 },
    audience: { type: 'advantage_plus', ageMin: 18, ageMax: 65,
      genders: ['all'], languages: ['ar', 'en'], estimatedSize: 300000,
      excludesCustomers: true },
    location: { radiusKm: 5 },
    placements: { mode: 'advantage_plus', ratios: ['9:16', '4:5'] },
    tracking: { pixel: true, capi: true, utm: true, attribution: '7d_click' },
    creative: { variants: 3, languages: ['ar', 'en'] },
    offerType: 'none', specialCategory: 'NONE',
  };
  return patch(b) || b;
};

test('the checker passes a sound build', () => {
  assert.deepEqual(checkBuild(weak(() => {})), []);
});

test('the checker flags each weak build', () => {
  const cases = [
    ['objective', (b) => { b.destination = 'call'; b.objective = 'Sales'; }],
    ['budget', (b) => { b.budget.daily = 20; }],
    ['audience size', (b) => { b.audience.estimatedSize = 9000; }],
    ['location', (b) => { b.location.radiusKm = 1.5; }],
    ['placements', (b) => {
      b.placements = { mode: 'manual', list: ['stories'], ratios: ['1:1'] };
    }],
    ['exclusions', (b) => { b.audience.excludesCustomers = false; }],
    ['special ad category', (b) => {
      b.offerType = 'credit'; b.specialCategory = 'NONE';
    }],
  ];
  for (const [setting, patch] of cases) {
    const flags = checkBuild(weak((b) => { patch(b); }));
    assert.ok(flags.some((f) => f.setting === setting), setting);
  }
});

test('every new file carries a date and dated sources', () => {
  const sources = read('sources.md');
  for (const f of [...NEW_FILES, 'scripts/check-meta-build.mjs']) {
    if (f.endsWith('.mjs')) continue;
    const text = read(f);
    assert.match(text, /^Verified: 2026-12-\d\d$/m, f);
    for (const id of new Set(text.match(/\[S\d+\]/g) || [])) {
      const n = id.slice(1, -1);
      const block = sources.split(`## ${n}\n`)[1] || '';
      assert.match(block.split('\n## ')[0], /retrieved: 2026-12-\d\d/, n);
    }
  }
});

test('the pre-launch checklist runs the checker and the review', () => {
  const text = read('checklists/pre-launch.md');
  assert.match(text, /check-meta-build\.mjs/);
  assert.match(text, /performance lead.*review|review.*performance lead/is);
});
