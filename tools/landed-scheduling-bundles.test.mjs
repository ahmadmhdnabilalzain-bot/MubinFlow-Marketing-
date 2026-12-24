// Landed check for U-scheduling-bundles (LEDGER 4gq).
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (p) => fs.readFileSync(path.join(root, p), 'utf8');
const flat = (s) => s.replace(/\s+/g, ' ').toLowerCase();
const PLAY = 'skills/social-media-manager/playbooks/scheduling-service.md';
const SHEET = 'skills/costing-analyst/examples/'
  + 'scheduling-four-times-a-week.md';

function walk(dir, out = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, out);
    else if (p.endsWith('.md')) out.push(p);
  }
  return out;
}

test('the scheduling playbook exists and the Router names it', () => {
  const play = read(PLAY);
  for (const h of ['## Trigger', '## Inputs', '## Steps',
    '## Quality gate', '## Failure modes']) {
    assert.ok(play.includes(h), h);
  }
  assert.ok((play.match(/Done when/g) || []).length >= 6);
  assert.match(read('skills/social-media-manager/SKILL.md'),
    /\(playbooks\/scheduling-service\.md\)/);
  for (const f of ['schedule-and-publish', 'content-package-handoff']) {
    assert.match(read(`skills/social-media-manager/playbooks/${f}.md`),
      /scheduling-service\.md/);
  }
});

test('peak-time step and posting-only access are stated', () => {
  const play = flat(read(PLAY));
  assert.match(play, /peak-time method/);
  // 4wm: own best hours start at 40 posts, no longer at four weeks
  assert.match(play, /from 40 posts of the account's own insights/);
  assert.match(play, /own best hours/);
  assert.match(play, /recheck monthly/);
  assert.match(play, /gulf standard time/);
  assert.match(play, /posting rights, and read-only numbers/);
  assert.match(play, /no comment\s+replies/);
  assert.match(play, /no ad spend/);
  assert.match(play, /posted against planned/);
});

test('the costing example totals its own lines and prices nothing', () => {
  const t = read(SHEET);
  const claude = 0.847 + 16 * 0.453 + 0.618;
  assert.equal(Math.round((5 * 6 + claude) * 100) / 100, 38.71);
  assert.match(t, /5 connected accounts x USD 6\.00: 30\.00/);
  assert.match(t, /schedule x16 pieces at 0\.453: 7\.248/);
  assert.match(t, /Total: USD 38\.71\./);
  assert.match(t, /Price: none of its own/);
  assert.doesNotMatch(t, /AED ?\d/);
  assert.match(t, /no VAT line/i);
  assert.doesNotMatch(t, /gross AED 756|Times five/);
  const lines = t.split('## Lines')[1].split('Total:')[0]
    .replace(/\s+/g, ' ');
  const amounts = [...lines.matchAll(/(?:: |at [\d.]+: |once: )([\d.]+)/g)]
    .map((m) => Number(m[1]));
  assert.equal(amounts.length, 5, 'every cost line is read');
  const sum = amounts.reduce((a, b) => a + b, 0);
  assert.equal(Math.round(sum * 100) / 100, 38.71);
});

test('each pack service list names scheduling and no sold bundle', () => {
  const packs = {
    'social-media-manager': PLAY,
    'costing-analyst': null,
    'client-onboarding':
      'skills/client-onboarding/frameworks/question-banks.md',
    'account-manager':
      'skills/account-manager/playbooks/standalone-service-orders.md',
  };
  // the old bundles are not sold: each service is ordered on its own
  const gone = /all in one plus full rework (packages|bundles) are not sold/;
  for (const [pack, file] of Object.entries(packs)) {
    const text = file
      ? flat(read(file))
      : flat(walk(path.join(root, 'skills', pack)).map(
        (p) => fs.readFileSync(p, 'utf8')).join('\n'));
    assert.match(text, /scheduling/, pack);
    if (pack === 'social-media-manager') {
      assert.doesNotMatch(text, /all in one/, pack);
    } else if (pack === 'costing-analyst') {
      assert.match(text, /all in one/, `${pack} routes the client's words`);
    } else assert.match(text, gone, pack);
  }
});

test('the content service schedules and publishes (4ul, 4un)', () => {
  // replaces the old line that the content package does not post; the
  // wrong claims are scanned in tools/socpack-4un.test.mjs
  const hand = flat(read(
    'skills/social-media-manager/playbooks/content-package-handoff.md'));
  assert.match(hand, /connected accounts/);
  assert.match(flat(read(PLAY)), /schedules and publishes/);
});

test('campaigns are the fixed ads service, not x 20 (4gr, 4hq)', () => {
  const skill = flat(read('skills/costing-analyst/SKILL.md'));
  assert.match(skill, /ads management is one service with its replies, price/);
  // 4ro, 4qy: no quote; the price waits until its cost is measured
  assert.match(skill, /price held until its cost is measured \(4ro\)/);
  assert.doesNotMatch(skill, /campaign work is cost x 20/);
  const bundle = flat(read(
    'skills/costing-analyst/playbooks/estimate-a-package.md'));
  assert.match(bundle, /never appears on the agency's invoice/);
});

test('no pack prices campaign work at x 20; the price is the sheet (4gr)',
  () => {
    const x20 = /campaign[^.\n]{0,80}(\bx|×|times) ?20\b/i;
    const prices = JSON.parse(read('org/prices.json'));
    // the ads service has no fixed price (4un, 4uo); scheduling none (4ul)
    const ids = (prices.items ?? prices.prices ?? prices).map((p) => p.id);
    assert.ok(!ids.includes('paid-ads') && !ids.includes('scheduling'));
    for (const pack of ['costing-analyst', 'ppc-specialist',
      'account-manager', 'performance-lead', 'client-onboarding']) {
      for (const p of walk(path.join(root, 'skills', pack))) {
        const text = fs.readFileSync(p, 'utf8').replace(/\n(?=\S)/g, ' ');
        assert.doesNotMatch(text, x20, p);
      }
    }
  });
