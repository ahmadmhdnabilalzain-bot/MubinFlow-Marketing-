import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { render, wrap, PAGE } from './lib/policy-doc.mjs';

const SCRIPT = fileURLToPath(
  new URL('./gen-product-policy.mjs', import.meta.url));
const cls = (id, o = {}) => ({ id, what: `Does ${id}`, owner: 'aide',
  kind: 'internal', level0: 'alone', level1: 'alone', level2: 'alone',
  standing: null, person: null, inProduct: true, ...o });
const data = (classes = [cls('draft')]) => ({
  agents: ['aide'], classes,
  standing: [{ id: 'cal', name: 'Calendar', owner: 'aide', basedOn: 'plan',
    mustState: ['slots', 'owner'], fromLevel: 2, inProduct: false }],
  never: [{ id: 'overspend', what: 'Spend above a limit',
    person: 'client' }, { id: 'password', what: 'Take a password',
    person: 'no-one' }],
  product: { settings: { replies: { options: ['client', 'agents'],
    default: null, creates: 'cal', when: 'agents', note: 'None yet.' },
    arabicCheck: { options: ['on', 'off'], default: 'on',
      note: 'Shown.', also: 'Even at level 2.' } },
  screens: {
    intake: { person: 'client', verb: 'confirm', gesture: 'Confirm.',
      documents: [{ artifact: 'brief', when: 'always' }] },
    plan: { person: 'client', verb: 'approve', gesture: 'Approve.',
      period: 'x', renews: true, note: 'Renews.', charges: 'c',
      documents: [{ artifact: 'plan', when: 'new-or-major' }],
      standing: ['cal'] },
    batch: { person: 'client', verb: 'release', gesture: 'Release.',
      documents: [{ artifact: 'copy', when: 'always' }],
      actions: ['post'] },
    queue: { person: 'named-on-class', gesture: 'Queue.',
      persons: ['client', 'operator'] },
    grant: { person: 'named-on-grant', gesture: 'Grant.',
      grants: [{ standing: 'cal', person: 'client' }] },
    flagged: { person: 'named-on-item', gesture: 'Decide.',
      holds: ['platform-rule'] },
    link: { person: 'client', gesture: 'Link.' },
    library: { person: 'client', gesture: 'Look.', shows: ['preview'],
      filters: ['month'], leaves: 'posted everywhere' },
    switch: { person: 'client', on: 1, off: 2, default: 'on',
      level0: 'No plan.' } } },
  services: [{ id: 'always', name: 'Always', available: true,
    artifacts: ['plan'] },
  { id: 'part', name: 'Part', available: true, partOf: 'always',
    artifacts: [] }],
  life: { artifacts: { plan: { needsWhen: [{ artifact: 'copy',
    status: 'draft', when: 'it has copy', whenId: 'has-copy',
    holdsWhen: 'agent' }], cadence: 'monthly', clientApproval: 'always',
    release: true, releasedBy: 'client' } } },
});

test('wrap keeps lines within 80 characters', () => {
  const lines = wrap('word '.repeat(60), 'A: ', '   ');
  assert.ok(lines.length > 1);
  for (const l of lines) assert.ok(l.length <= 80, l);
  assert.equal(wrap('short')[0], 'short');
});

test('every part of the table says each row and stays within 80', () => {
  const files = render(data([cls('draft'), cls('post', { kind: 'public',
    level0: 'person', level1: 'person', level2: 'standing',
    standing: 'cal', person: 'client' })]));
  const text = files.map(([, t]) => t).join('\n');
  for (const l of text.split('\n')) assert.ok(l.length <= 80, l);
  for (const need of ['#### `post`', 'Kind: public', 'Person: client',
    'level 2 standing', 'Standing release: cal', 'In product: no',
    '#### `overspend`', '#### `has-copy`', 'the producing agent only',
    'plan (new-or-major)', 'Documents: copy', 'Part of: always.',
    'In scope when any part is: part.', '#### `library`',
    'Shows: preview.', 'A piece leaves when: posted everywhere.',
    '#### `arabicCheck`', 'Default: on.', 'Even at level 2.',
    'Performed by: the client.',
    'the person the held item names', 'own grant, never by the plan',
    '#### `replies`', 'Creates cal on the plan screen',
    '#### `queue`', 'Grants: cal (client)', 'Gesture: confirm.',
    'Client approval: always. Release: yes, by client.',
    'Needs: copy (has-copy).', 'Service: always. Cadence: monthly.',
    'Screen: plan.', 'no-one (the product never does it']) {
    assert.ok(text.includes(need), need);
  }
});

test('a long listing is split into numbered parts, in order', () => {
  const many = Array.from({ length: 120 }, (_, i) => cls(`row-${i}`));
  const files = render(data(many));
  assert.ok(files.length > 1);
  assert.equal(files[0][0], 'product-policy.md');
  assert.equal(files[1][0], 'product-policy-2.md');
  for (const [, t] of files) {
    assert.ok(t.split('\n').length <= PAGE + 15);
  }
  assert.deepEqual(render(data(many)), files);
});

function tempRoot() {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'pp-'));
  const d = data();
  const put = (rel, v) => {
    fs.mkdirSync(path.dirname(path.join(root, rel)), { recursive: true });
    fs.writeFileSync(path.join(root, rel), JSON.stringify(v));
  };
  put('org/org.json', { agents: [{ id: 'aide' }] });
  put('org/product.json', d.product);
  put('org/services.json', { services: d.services });
  put('org/release-policy/aide.json', { classes: d.classes });
  put('org/release-policy/standing.json', { standingReleases: d.standing });
  put('org/release-policy/never.json', { never: d.never });
  put('org/lifecycle/execution.json', { artifacts: d.life.artifacts });
  return root;
}
const run = (root, ...a) => spawnSync(process.execPath,
  [SCRIPT, '--root', root, ...a], { encoding: 'utf8' });

test('write, --check passes, drift and a left-over part fail', () => {
  const root = tempRoot();
  try {
    assert.equal(run(root, '--check').status, 1);
    assert.equal(run(root).status, 0);
    const file = path.join(root, 'docs/standards/product-policy.md');
    assert.ok(fs.existsSync(file));
    assert.equal(run(root, '--check').status, 0);
    fs.appendFileSync(file, 'drift\n');
    assert.match(run(root, '--check').stderr, /out of date/);
    run(root);
    fs.writeFileSync(path.join(root, 'docs/standards/product-policy-9.md'),
      'old\n');
    assert.match(run(root, '--check').stderr, /left over/);
    run(root);
    assert.ok(!fs.existsSync(path.join(root,
      'docs/standards/product-policy-9.md')));
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});

test('the real data is up to date', () => {
  const real = path.resolve(path.dirname(SCRIPT), '..');
  const out = run(real, '--check');
  assert.equal(out.status, 0, out.stderr);
});

test('a screen with no gesture prints no "undefined"', () => {
  const d = data();
  d.product.screens.switch = { person: 'client', on: 1, off: 2,
    default: 'on', level0: 'No plan.' };
  const text = render(d).map(([, t]) => t).join('\n');
  assert.doesNotMatch(text, /undefined/);
});

test('S11: no screen tells the client of a weekly update', () => {
  const product = JSON.parse(fs.readFileSync(fileURLToPath(
    new URL('../org/product.json', import.meta.url)), 'utf8'));
  assert.doesNotMatch(JSON.stringify(product.screens), /weekly/i);
});
