import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { priceLine } from
  '../skills/generation-specialist/scripts/price-line.mjs';
import { runsNeeded } from
  '../skills/generation-specialist/scripts/runs-needed.mjs';

const ROOT = 'skills/generation-specialist';
const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');
const flat = (f) => read(f).replace(/\s+/g, ' ');

function allMd(dir = ROOT) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) return e.name === 'evals' ? [] : allMd(p);
    return p.endsWith('.md') ? [p] : [];
  });
}

function has(file, phrase) {
  assert.ok(flat(file).includes(phrase),
    `${file} is missing "${phrase}"`);
}

const FIXES = [
  ['F1', 'playbooks/settings-and-cost.md', 'one line per kept shot',
    'playbooks/settings-and-cost.md', ['quote', 'per shot']],
  ['F2a', 'playbooks/write-the-generation-plan.md', 'later failure'],
  ['F2b', 'playbooks/after-a-refusal.md', 'later failure'],
  ['F3', 'frameworks/prompt-method-evidence.md', 'blind scoring'],
  ['F4', 'frameworks/emirates-dress-settings.md',
    'pending until confirmed in writing'],
  ['F5a', 'playbooks/people-and-consent.md', 'nearest workable route'],
  ['F5b', 'playbooks/client-in-the-room.md', 'nearest workable route'],
  ['F6a', 'playbooks/people-and-consent.md', 'another model family'],
  ['F6b', 'playbooks/product-and-place-fidelity.md',
    'another model family'],
  ['F7', 'playbooks/client-in-the-room.md', 'composite route costed'],
  ['F8', 'playbooks/queues-and-limits.md', 'managing director settles'],
];

for (const [id, file, phrase] of FIXES) {
  test(`${id}: step in ${file}`, () => has(file, phrase));
}

const ROUTES = [
  ['F1', ['"price"', '"per shot"', '"observed rate"'],
    'playbooks/settings-and-cost.md'],
  ['F2', ['"expected attempts"', '"later failure"'],
    'playbooks/write-the-generation-plan.md'],
  ['F3', ['"does the new prompt work"', '"is it better"'],
    'frameworks/prompt-method-evidence.md'],
  ['F4', ['"custom"', '"which hand"', '"gesture"'],
    'frameworks/emirates-dress-settings.md'],
  ['F8', ['"retired"', '"old version"', '"premium"', '"prepayment"'],
    'playbooks/queues-and-limits.md'],
];

for (const [id, words, target] of ROUTES) {
  test(`${id}: Router line names ${target}`, () => {
    const lines = read('SKILL.md').split(/\n(?=- )/);
    const hit = lines.find((l) =>
      words.every((w) => l.toLowerCase().includes(w)));
    assert.ok(hit, `SKILL.md Router has no line with ${words}`);
    assert.ok(hit.replace(/\s+/g, ' ').includes(target),
      `SKILL.md Router line for ${id} does not name ${target}`);
  });
}

test('worked examples exist', () => {
  for (const f of ['examples/rak-reel-quote.md',
    'examples/sweets-attempts.md',
    'examples/late-sign-film.md']) {
    assert.ok(fs.existsSync(path.join(ROOT, f)), `${f} is missing`);
  }
});

const STALE = [
  "the owner's or client's decision",
  'the owner or operator adds funds',
  'tell the owner and let them decide',
  "the owner's decision",
  '## To the owner',
  'the operator decides',
  'silence is not approval',
  'escalate to the owner',
  'revision fee',
  'add us as a partner',
  'share your login',
];

test('stale phrases are gone from the pack', () => {
  for (const f of allMd()) {
    const t = fs.readFileSync(f, 'utf8').replace(/\s+/g, ' ');
    for (const s of STALE) {
      assert.ok(!t.toLowerCase().includes(s.toLowerCase()),
        `${f} still says "${s}"`);
    }
  }
});

test('price line: one cost line per kept shot, unit / 0.9, no multiple', () => {
  const r = priceLine(10, 3, 0.9);
  assert.equal(r.line, 11.11);
  assert.equal(r.total, 33.33);
  assert.equal(r.gapPerShot, 0);
});

test('price line: a low observed rate is a gap, not a dearer line', () => {
  const r = priceLine(10, 4, 0.5);
  assert.equal(r.line, 11.11);
  assert.equal(r.gapPerShot, 8.89);
  assert.equal(r.gapTotal, 35.56);
  assert.throws(() => priceLine(10, 0));
});

test('runs needed: base 0.2 to 0.5 and the edge of a tiny lift', () => {
  assert.equal(runsNeeded(0.2, 0.5), 39);
  assert.ok(runsNeeded(0.05, 0.1) > 400);
  assert.throws(() => runsNeeded(0.3, 0.2));
});

test('4da: the film playbook takes the product from the client pictures',
  () => {
    const t = flat('playbooks/make-a-full-film.md');
    assert.match(t, /Products: the client's own pictures as the source/);
    const code = fs.readFileSync(
      'packages/media-gen/src/film-plan.ts', 'utf8');
    assert.match(code, /carries no product/,
      'film-plan.ts must refuse a plan with no product reference');
  });
