// The lean door (LEDGER 4vh): the stable prefix, the rules whole or
// named in gated.json, what is left out, and the answer's gates.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { assembleLean, gatedOf, leanRules, leftOutOf, roleText }
  from './lib/lean-door.mjs';
import { open } from './lib/knowledge-pool.mjs';
import { GATED_FILE, writeGated } from './door-ab.mjs';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const GATED = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'gated-')),
  'gated.json');
const SERVICES = ['website', 'logo-and-identity', 'social-content',
  'social-campaigns', 'seo-geo', 'pictures-and-video'];

function orders(ids) {
  const jobs = fs.mkdtempSync(path.join(os.tmpdir(), 'lean-'));
  for (const id of ids) {
    const d = path.join(jobs, id, 'docs');
    fs.mkdirSync(d, { recursive: true });
    fs.writeFileSync(path.join(d, 'client-brief.json'), JSON.stringify({
      envelope: { status: 'signed-off', signOff: 't', clientApproval: 't',
        version: 1, date: '2026-12-20' }, goal: `goal of ${id}` }));
    fs.writeFileSync(path.join(jobs, id, 'order.json'), '{}');
  }
  return jobs;
}

test('4vh: the stable prefix is the same bytes on two calls of one role',
  () => {
    const jobs = orders(['o-one', 'o-two']);
    const one = assembleLean('seo-specialist', root, { service: 'seo-geo',
      order: 'o-one', jobsRoot: jobs, playbook: 'on-page-change-set',
      query: 'first task about moses baskets', stepKind: 'make' });
    const two = assembleLean('seo-specialist', root, { service: 'seo-geo',
      order: 'o-two', jobsRoot: jobs, playbook: 'keyword-research',
      query: 'a quite different second task', stepKind: 'make' });
    assert.equal(one.prefix, two.prefix);
    assert.notEqual(one.tail, two.tail, 'the playbook follows the prefix');
    assert.notEqual(one.order, two.order, 'the brief follows it too');
    assert.ok(one.text.startsWith(one.prefix));
    assert.ok(one.prefix.includes('## Your own pack: seo-specialist'));
  });

test('4vh: the order is, in sequence, rules, pack, playbook, brief', () => {
  const jobs = orders(['o-one']);
  const k = assembleLean('web-developer', root, { service: 'website',
    order: 'o-one', jobsRoot: jobs, playbook: 'ux-architecture' });
  const at = (s) => k.text.indexOf(s);
  assert.ok(at('## Rules that bind you') < at('## Your own pack'));
  assert.ok(at('## Your own pack') < at('## The playbook of this step'));
  assert.ok(at('## The playbook of this step') < at('goal of o-one'));
});

test('4vh: every rule of a service is whole in the prefix or in '
  + 'gated.json', () => {
  writeGated(root, GATED);
  const g = JSON.parse(fs.readFileSync(GATED, 'utf8')).services;
  for (const s of SERVICES) {
    const { text } = leanRules([s], root);
    const named = new Set(g[s].gated.flatMap((x) => x.files));
    const files = open(s, 'rules', { root, text: true, scope: [s] })
      .files.filter((f) => f.inline);
    assert.ok(files.length > 10, `${s} has rules`);
    for (const f of files) {
      const whole = text.includes(`### ${f.path}`)
        && text.includes(f.text);
      assert.ok(whole || named.has(f.path), `${s}: ${f.path} is neither `
        + 'whole nor in gated.json');
      assert.ok(!(whole && named.has(f.path)), `${f.path} is both`);
    }
    for (const x of g[s].gated) {
      assert.ok(text.includes(`- ${x.id} (`), `${x.id} is named`);
      assert.ok(x.how.length > 20, 'how it is enforced is said');
    }
  }
});

test('4vh: gated.json is what the code derives, and each gate exists',
  async () => {
    const g = JSON.parse(fs.readFileSync(GATED, 'utf8')).services;
    for (const s of SERVICES) {
      assert.deepEqual(g[s].gated, gatedOf([s], root));
      assert.deepEqual(g[s].leftOut, leftOutOf([s], root));
      for (const x of g[s].gated) {
        const [file, fn] = x.enforcedBy.split('#');
        const mod = await import(path.join(root, file));
        assert.equal(typeof mod[fn], 'function', x.enforcedBy);
      }
    }
  });

test('4vh: the module rules without a gate stay whole', () => {
  const { text, modules, whole } = leanRules(['seo-geo'], root);
  assert.ok(whole.includes('docs/standards/seo-geo-bans.md'));
  assert.ok(modules.includes('mistakes-of-agents'));
  assert.ok(text.includes('### mistakes-of-agents'));
  assert.ok(!text.includes('### docs/standards/ambition-copy.md'));
});

test('4vh: the lean rules are smaller than the rules and order steps '
  + 'the door carries', () => {
  for (const s of SERVICES) {
    const lean = leanRules([s], root).text.length;
    const door = ['rules', 'order-steps'].flatMap((g) => open(s, g,
      { root, text: true, scope: [s] }).files.filter((f) => f.inline))
      .reduce((a, f) => a + f.text.length, 0);
    // the door itself is smaller since it carries the rule cards (4vn)
    assert.ok(lean < door * 0.85, `${s}: ${lean} against ${door}`);
  }
});

test('4vh: a missing playbook or pack is refused, not skipped', () => {
  assert.throws(() => roleText('seo-specialist', 'no-such-playbook', root),
    /playbook no-such-playbook/);
  assert.throws(() => roleText('no-such-agent', '', root), /SKILL\.md/);
});

test('4vh: the filed gated.json is what the code gives today', () => {
  writeGated(root, GATED);
  assert.equal(fs.readFileSync(path.join(root, GATED_FILE), 'utf8'),
    fs.readFileSync(GATED, 'utf8'), 'run: node tools/door-ab.mjs gated');
});
