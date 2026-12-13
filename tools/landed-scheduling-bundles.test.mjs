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
  assert.match(play, /four weeks of (its|the account's) own insights/);
  assert.match(play, /own best hours/);
  assert.match(play, /recheck monthly/);
  assert.match(play, /gulf standard time/);
  assert.match(play, /posting rights only/);
  assert.match(play, /no comment\s+replies/);
  assert.match(play, /no ad spend/);
  assert.match(play, /posted against planned/);
});

test('the costing example arithmetic is right', () => {
  const t = read(SHEET);
  const rate = 3.6725;
  const ceil10 = (aed) => Math.ceil((aed * 5) / 10) * 10;
  const claude = 0.847 + 16 * 0.453 + 0.618;
  for (const [band, price] of [[6, 720], [3, 440]]) {
    const usd = Math.round((5 * band + claude) * 100) / 100;
    assert.equal(ceil10(usd * rate), price);
  }
  assert.match(t, /5 connected accounts x USD 6\.00: 30\.00/);
  assert.match(t, /schedule x16 pieces at 0\.453: 7\.248/);
  assert.match(t, /Total: USD 38\.71\. In AED: 142\.16\./);
  assert.match(t, /Times five: AED 710\.81/);
  assert.match(t, /\*\*AED 720\*\*/);
  assert.match(t, /\*\*AED 440\*\*/);
  assert.match(t, /VAT 5%.*AED 36\.00; gross AED 756\.00/s);
  assert.equal(Math.round(720 * 0.05 * 100) / 100, 36);
  assert.ok(720 > 500 && 440 < 500, 'the check names both sides');
});

test('each pack service list names all three new offers', () => {
  const packs = {
    'social-media-manager': PLAY,
    'costing-analyst': null,
    'client-onboarding':
      'skills/client-onboarding/frameworks/question-banks.md',
    'account-manager':
      'skills/account-manager/playbooks/standalone-service-orders.md',
  };
  for (const [pack, file] of Object.entries(packs)) {
    const text = file
      ? flat(read(file))
      : flat(walk(path.join(root, 'skills', pack)).map(
        (p) => fs.readFileSync(p, 'utf8')).join('\n'));
    assert.match(text, /scheduling/, pack);
    assert.match(text, /all in one(?! plus)/, pack);
    assert.match(text, /all in one plus full rework/, pack);
  }
  const bundle = flat(read(
    'skills/costing-analyst/playbooks/estimate-a-package.md'));
  assert.match(bundle, /no bundle discount/);
  assert.match(bundle, /pass-through/);
});

test('no pack line says the content package posts', () => {
  const bad = new RegExp('content package[^.\\n]{0,60}'
    + '\\b(posts it|will post|posts for|posts the)', 'i');
  for (const p of walk(path.join(root, 'skills'))) {
    const text = fs.readFileSync(p, 'utf8').replace(/\n(?=\S)/g, ' ');
    assert.doesNotMatch(text, bad, p);
  }
  const hand = flat(read(
    'skills/social-media-manager/playbooks/content-package-handoff.md'));
  assert.match(hand, /does not post/);
});

test('campaign work is x 20 inside the bundle sum (4gr)', () => {
  const bundle = flat(read(
    'skills/costing-analyst/playbooks/estimate-a-package.md'));
  assert.match(bundle, /campaigns are x 20, not x 5/);
  assert.match(bundle, /campaigns line sits at x 20 inside the bundle/);
  assert.match(bundle, /never appears on the agency's invoice/);
  const lines = flat(read(
    'skills/costing-analyst/frameworks/service-route-lines.md'));
  assert.match(lines, /total x 20, rounded up to aed 10/);
});
