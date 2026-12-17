// Proves the E1R3 film-producer fixes landed and stay landed.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { priceLines } from '../skills/film-producer/scripts/price-lines.mjs';
import { qcMinutes } from '../skills/film-producer/scripts/qc-minutes.mjs';
import { triggerDate } from
  '../skills/film-producer/scripts/trigger-date.mjs';

const ROOT = 'skills/film-producer';
const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');
const norm = (s) => s.replace(/\s+/g, ' ');

function mdFiles(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) return e.name === 'evals' ? [] : mdFiles(p);
    return p.endsWith('.md') ? [p] : [];
  });
}

function has(file, phrase, what) {
  assert.ok(norm(read(file)).toLowerCase().includes(phrase.toLowerCase()),
    `${file} is missing "${phrase}" (${what})`);
}

function routerLine(playbook) {
  const text = norm(read('SKILL.md').split('## Router')[1]);
  const at = text.indexOf(`playbooks/${playbook}`);
  assert.ok(at >= 0, `SKILL.md Router has no line naming ${playbook}`);
  return text.slice(at, text.indexOf('- [', at + 5));
}

const PB = 'playbooks/';
const cases = [
  ['F1', 'tools.md', "shooter's own price lines", 'shoot price rule',
    'Bayt Rutab'],
  ['F2', `${PB}scope-a-brief-to-the-estimate.md`,
    "price the scope at the client's rates", 'budget at client rates',
    'Hayat Family Clinic'],
  ['F3', `${PB}qc-time-and-technical-rejection.md`, 'package replaces',
    'package QC rule', 'Sahm Furniture'],
  ['F4', `${PB}qc-time-and-technical-rejection.md`,
    'draft package check', 'draft package before final', null],
  ['F5', `${PB}compress-the-chain.md`, 'decision rule',
    'trigger date rule', 'Qaryat Spices'],
  ['F6', `${PB}qc-time-and-technical-rejection.md`, 'segment render',
    'one changed shot', null],
  ['F7', `${PB}write-the-production-plan.md`,
    'strip location and device metadata', 'supplied photos', null],
  ['F8', 'checklists/plan-check.md',
    "second failure is the agency's loss", 'risk rows', null],
  ['F9', `${PB}plan-the-deliverables.md`, 'critical path column',
    'delivery decisions', null],
];

for (const [id, file, phrase, what, example] of cases) {
  test(`${id}: step "${phrase}" is in ${file}`, () => {
    has(file, phrase, what);
    if (example) has(file, example, `worked example for ${id}`);
  });
}

test('F1: SKILL.md price lines carry the shoot rule', () => {
  const t = norm(read('SKILL.md').split('## Price and acceptance')[1]
    .split('## Operating')[0]);
  for (const w of ['shoot', 'shooter', 'photographer', '+ 20%', '4gc',
    'no revision line', '4gg']) {
    assert.ok(t.includes(w), `SKILL.md Price lines is missing "${w}"`);
  }
  has('tools.md', 'A shoot is the shooter', 'worked sum note');
  const router = norm(read('SKILL.md').split('## Router')[1]);
  const price = router.slice(router.indexOf('[Price, quote'),
    router.indexOf('[Plan check]'));
  for (const w of ['shoot', 'shooter', 'photographer']) {
    assert.ok(price.includes(w), `Router Price line lacks "${w}"`);
  }
});

test('Router lines name each playbook with the new words', () => {
  const want = {
    'scope-a-brief-to-the-estimate': ['budget', 'rate'],
    'qc-time-and-technical-rejection': ['package', 'draft', 'one shot'],
    'compress-the-chain': ['answer', 'decision'],
    'write-the-production-plan': ['metadata'],
    'plan-the-deliverables': ['critical path'],
  };
  for (const [pb, words] of Object.entries(want)) {
    const line = routerLine(`${pb}.md`);
    for (const w of words) {
      assert.ok(line.includes(w), `Router line for ${pb} lacks "${w}"`);
    }
  }
  const t = norm(read('SKILL.md').split('## Router')[1]);
  const at = t.indexOf('private-data-in-media.md');
  assert.ok(at >= 0, 'Router does not route to private-data-in-media.md');
  const near = t.slice(Math.max(0, at - 40), at + 250);
  for (const w of ['staff photos', 'GPS', 'metadata']) {
    assert.ok(near.includes(w), `Router metadata line lacks "${w}"`);
  }
});

test('F7/F8/F9: plan-check and playbook rows are present', () => {
  has('checklists/plan-check.md', 'strip location and device metadata',
    'item 7');
  has('checklists/plan-check.md', 'stripped: yes', 'rights row');
  has(`${PB}write-the-production-plan.md`, 'stripped: yes', 'rights row');
  has('checklists/plan-check.md', 'calendar-fixed.md', 'midday ban row');
  has('checklists/plan-check.md', 'heat and dust', 'summer row');
  for (const w of ['protected area', 'level set on the screen',
    'source tag']) {
    has(`${PB}plan-the-deliverables.md`, w, 'F9 steps 10 to 13');
  }
});

test('stale phrases are gone from every .md in the pack', () => {
  const stale = ['escalate to the owner', 'the operator decides',
    'silence is not approval', 'revision fee', 'revision line quoted',
    'waits only on a recorded reply', "the owner's release step",
    'Realty', 'add us as a partner', 'share your login',
    'reply to DMs', 'reply to WhatsApp'];
  for (const f of mdFiles(ROOT)) {
    const t = norm(fs.readFileSync(f, 'utf8'));
    for (const s of stale) {
      assert.ok(!t.toLowerCase().includes(s.toLowerCase()),
        `${f} still says "${s}"`);
    }
  }
});

test('qc playbook: re-approval follows 4ft, preview five days out', () => {
  const t = norm(read(`${PB}qc-time-and-technical-rejection.md`));
  for (const w of ['48 hours', 'silence is approval', 'five days']) {
    assert.ok(t.includes(w), `qc playbook is missing "${w}"`);
  }
  has(`${PB}plan-the-deliverables.md`, 'release step of LEDGER 4a',
    'release wording');
});

test('price-lines: each kind by its rule, edge cases', () => {
  const r = priceLines([
    { name: 'sessions', kind: 'shoot', cost: 1000, qty: 3 },
    { name: 'card', kind: 'generated', cost: 9, qty: 1, price: 50 },
    { name: 'permit', kind: 'pass-through', cost: 250 },
  ]);
  assert.equal(r.byKind.shoot, 3600);
  assert.equal(r.byKind.generated, 50);
  assert.equal(r.total, 3900);
  assert.equal(priceLines([]).total, 0);
});

test('qc-minutes: a package replaces the single check', () => {
  const files = [{ runtime: 1 }, { runtime: 1, package: 'b' },
    { runtime: 1, package: 'b' }];
  const r = qcMinutes({ files, singleFixed: 10, packageFixed: { b: 50 } });
  assert.equal(r.total, 63);
  assert.equal(qcMinutes({ files: [], singleFixed: 10,
    packageFixed: {} }).total, 0);
});

test('trigger-date: counts back in working days, float per wait', () => {
  const r = triggerDate({ deadline: '2027-06-10', stepsLeft: 5,
    today: '2027-05-31', waits: { best: 2, worst: 10 } });
  assert.equal(r.trigger, '2027-06-03');
  assert.equal(r.float.best.float, 1);
  assert.equal(r.float.worst.float, -7);
  assert.equal(triggerDate({ deadline: '2027-06-10', stepsLeft: 1,
    today: '2027-06-07', daysOff: ['2027-06-09'],
    waits: {} }).trigger, '2027-06-08');
});

test('4da: a film plan carries a product reference before spend', () => {
  const code = fs.readFileSync('packages/media-gen/src/film-plan.ts',
    'utf8');
  assert.match(code, /productCarried\(c, shots\)/);
  assert.match(code, /\(4da\)/);
});
