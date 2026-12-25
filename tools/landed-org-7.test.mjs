// Landed check for U-org-7: the gaps U-org-6 could not close.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (p) => fs.readFileSync(path.join(root, p), 'utf8');
const flat = (p) => read(p).replace(/\s+/g, ' ');
test('the envelope states conditions, in the protocol and standard (5)', () => {
  const src = flat('packages/contract/src/marketing-envelope.ts');
  assert.match(src,
    /conditions: z\.array\(text\(1, 300\)\)\.min\(1\)\.optional/);
  assert.match(flat('protocol/operating-protocol.md'),
    /`conditions`: optional, one or more strings, aim 300 characters/);
  assert.match(flat('docs/standards/hand-offs.md'),
    /never goes in `openItems`.*`handOff\.next`/);
});

test('ad spend is the client\'s own in the named files (6)', () => {
  const files = [
    'skills/managing-director/checklists/plan-and-field-work-checks.md',
    'skills/managing-director/playbooks/pricing-and-packaging.md',
    'skills/managing-director/playbooks/ai-package-pricing.md',
    'skills/account-manager/playbooks/service-orders.md',
    'skills/account-manager/frameworks/account-financials.md',
    'skills/film-producer/SKILL.md'];
  for (const f of files) {
    const t = flat(f);
    assert.doesNotMatch(t, /ad spend[^.]{0,40}(at cost|listed apart)/i, f);
    assert.doesNotMatch(t, /ad spend, permits/i, f);
    assert.match(t, /ad spend/i, f);
  }
});

test('no pack lists ad spend at cost or as a pass-through (6)', () => {
  const bad = /ad spend[^.]{0,60}(at cost|pass(es)? through|pass-through)/i;
  const dirs = ['skills', 'protocol', 'org', 'agents'];
  const walk = (d) => fs.readdirSync(path.join(root, d),
    { withFileTypes: true }).flatMap((e) => {
    const p = `${d}/${e.name}`;
    if (e.isDirectory()) return walk(p);
    return /\.(md|json)$/.test(e.name) ? [p] : [];
  });
  for (const f of dirs.flatMap(walk)) {
    const t = flat(f);
    for (const m of t.matchAll(new RegExp(bad, 'gi'))) {
      const near = t.slice(Math.max(0, m.index - 80), m.index + 120);
      assert.match(near, /\b(never|own|not|no)\b/i, `${f}: ${m[0]}`);
    }
  }
});
