process.env.MF_USAGE_SERVICE ??= 'website';
// The SEO and GEO standard (LEDGER 4tc, 4su): the owner's list is kept
// word for word, every item has a row, every gate is named, and the
// agent door carries the standard to the agents that work on sites and
// content.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { assemble as assembleRaw, registry } from './lib/model-door.mjs';
// every call names a service (4tz); the website carries every module
const assemble = (r, root, o) => assembleRaw(r, root,
  { service: 'website', ...o });
import { GATES } from './lib/seo-geo-gates.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const doc = fs.readFileSync(path.join(root,
  'docs/standards/seo-geo-bans.md'), 'utf8');
const list = fs.readFileSync(path.join(root,
  'docs/briefs/w-g-seo-geo/list.md'), 'utf8');
const from = (t) => t.slice(t.indexOf('100 THINGS'));
const items = (t) => [...t.matchAll(/^(\d+)\. Never /gm)].map((m) => +m[1]);

test('the owner list is in the standard word for word', () => {
  const body = from(list).trimEnd();
  assert.ok(doc.includes(body), 'the list text differs from list.md');
  assert.deepEqual(items(body), Array.from({ length: 100 },
    (_, i) => i + 1));
});

test('every item has a row and every gate is named', () => {
  for (let n = 1; n <= 100; n += 1) {
    assert.match(doc, new RegExp(`^\\| ${n} \\| `, 'm'), `no row for ${n}`);
  }
  for (const g of GATES) assert.ok(doc.includes(`\`${g.id}\``),
    `gate ${g.id} is not in the standard`);
  assert.match(doc, /vitals-lab/);
});

test('the rulings are filed', () => {
  for (const w of ['UAE only (4fq)', 'MubinFlow - Marketing', 'nosnippet',
    'lab run', 'stricter rule wins']) assert.ok(doc.includes(w), w);
});

const ROLES = ['seo-specialist', 'web-developer', 'copywriter',
  'arabic-editor', 'creative-director', 'quality-reviewer',
  'marketing-strategist', 'account-manager', 'cro-specialist'];
test('the agent door carries the standard to site and content agents',
  () => {
    for (const role of ROLES) {
      const k = assemble(role);
      assert.ok(k.rules.modules.some((m) => m.id === 'seo-geo-bans'), role);
      assert.ok(k.text.includes('100 THINGS TOP BRANDS NEVER DO IN SEO'),
        `${role} does not carry the list`);
    }
    assert.ok(assemble('quality-reviewer').rules.modules
      .some((m) => m.id === 'seo-geo-rubric'));
  });

test('both modules go to every role, in the stable registry order', () => {
  const m = registry().modules;
  const ids = m.map((x) => x.id);
  for (const id of ['seo-geo-bans', 'seo-geo-rubric']) {
    assert.equal(m.find((x) => x.id === id).roles, '*', id);
  }
  assert.ok(ids.indexOf('seo-geo-bans') < ids.indexOf('seo-geo-rubric'));
  assert.equal(assemble('seo-specialist').prefix,
    assemble('copywriter').prefix);
});

test('the header says regional words are read as the UAE (4fq)', () => {
  const head = doc.slice(0, doc.indexOf('## The owner'));
  assert.match(head, /read as the\nUAE \(4fq\)/);
  assert.match(head, /no seat takes them as a target market/);
  assert.ok(assemble('copywriter').prefix.includes('(4fq)'));
});
