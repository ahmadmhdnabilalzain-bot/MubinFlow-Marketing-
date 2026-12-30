// What an order holds is in the client's one profile (LEDGER 4zq): filed
// in the same step as the order is written, and a paid step is refused
// while the profile lacks any of it.
import { LIVE } from './lib/website-order.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {
  keepOrderFile, profileGaps, keepOrder,
} from './lib/order-profile.mjs';
import { readOrderFile, writeOrderFile } from './lib/hand-edit.mjs';
import { runCommand } from './lib/visual-flow-commands.mjs';

const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'op-'));
const read = (f) => JSON.parse(fs.readFileSync(f, 'utf8'));
const put = (f, v) => fs.writeFileSync(f, JSON.stringify(v));

const base = (profile) => ({ client: 'acme', profile: { file: profile,
  client: 'acme' }, records: [], signed: [] });

const amended = (order) => ({ ...order, amendments: [{ date: '2026-12-24',
  by: 'owner', said: 'add Projects', changes: [{ kind: 'product',
    action: 'add', name: 'Acme - Projects' }] }],
ownerPick: { ids: ['card-b-1'], by: 'owner', words: 'concept 1 is good',
  at: '2026-12-24T10:47:11.414Z', card: { id: 'card-b-1' } },
picks: [{ pick: 'card-b-1', comments: 'concept 1 is good',
  at: '2026-12-24T10:47:11.414Z', turnedDown: [{ id: 'card-s-2',
    reason: 'too dark' }] }] });

function world() {
  const dir = tmp();
  const profile = path.join(dir, 'profile.json');
  put(profile, { client: 'acme', version: 1, products: [], facts: [],
    documents: [], approved: [] });
  return { dir, profile, file: path.join(dir, 'order.json'),
    order: base(profile) };
}

test('writing an order files what the client said, once', () => {
  const w = world();
  writeOrderFile(w.file, amended(w.order));
  const d = read(w.profile);
  assert.deepEqual(d.products, ['Acme - Projects']);
  const product = d.facts.find((f) => f.area === 'product');
  assert.equal(product.source.seat, 'account-manager');
  assert.equal(product.source.words, 'add Projects');
  assert.match(product.at, /^2026-12-24/);
  assert.ok(d.facts.some((f) => f.say.includes('card-s-2')
    && f.say.includes('too dark')));
  assert.deepEqual(d.approved.map((x) => [x.kind, x.seat]),
    [['chosen', 'account-manager']]);
  // a later writer reads the file first, as every writer does
  writeOrderFile(w.file, amended(readOrderFile(w.file)));
  assert.deepEqual(read(w.profile), d);
});

test('a profile that cannot be written stops the step', () => {
  const w = world();
  put(w.profile, { client: 'another', version: 1, products: [], facts: [],
    documents: [], approved: [] });
  assert.throws(() => writeOrderFile(w.file, amended(w.order)),
    /another client/);
  assert.equal(fs.existsSync(w.file), false);
});

test('an order opened with no profile is given one of its own', () => {
  const w = world();
  const { profile, ...bare } = w.order;
  const named = keepOrderFile(w.file, amended(bare), { open: true })
    .profile;
  assert.equal(named.client, 'acme');
  assert.equal(read(named.file).products.length, 1);
});

test('a paid step is refused while the profile lacks the order', async () => {
  const w = world();
  put(w.file, amended(w.order));
  const gaps = profileGaps(read(w.file));
  assert.ok(gaps.some((g) => g.includes('Acme - Projects')), `${gaps}`);
  assert.ok(gaps.some((g) => g.includes('card-b-1')), `${gaps}`);
  let paid = 0;
  const said = [];
  const log = console.log;
  console.log = (...a) => said.push(a.join(' '));
  try {
    await runCommand('council', w.file, undefined, {},
      { read: () => { paid++; return read(w.file); } });
  } finally { console.log = log; }
  assert.equal(process.exitCode, 1);
  process.exitCode = 0;
  assert.ok(said.some((s) => s.startsWith('REFUSED')
    && s.includes('Acme - Projects')), said.join('\n'));
  assert.equal(paid, 1); // read to check, never run
  keepOrderFile(w.file, read(w.file));
  assert.deepEqual(profileGaps(read(w.file)), []);
});

// yesterday: the profile of 23 December, before Projects and the pick
test('mubinflow.ae: yesterday\'s profile is refused, today\'s passes', () => {
  const repo = path.resolve(import.meta.dirname, '..');
  const order = read(path.join(repo, `${LIVE}/order.json`));
  const today = read(path.join(repo, order.profile.file));
  const w = world();
  const yesterday = { ...today, approved: [], products: ['Insurance Brokers',
    'Marketing'], facts: today.facts.filter((f) => f.product !== 'Projects'
    && f.at < '2026-12-24') };
  put(w.profile, yesterday);
  const gaps = profileGaps({ ...order, profile: { file: w.profile,
    client: 'mubinflow' } });
  assert.ok(gaps.some((g) => g.includes('Projects')), `${gaps}`);
  assert.deepEqual(profileGaps(order), []);
});

test('the same order filed to the app\'s store adds nothing twice',
  async () => {
  const kept = new Map();
  const records = { get: async (k, c) => kept.get(`${k}/${c}`),
    put: async (k, c, v) => kept.set(`${k}/${c}`, v) };
  const order = amended(base('x'));
  assert.ok((await keepOrder(records, 'acme', order)) > 0);
  assert.equal(await keepOrder(records, 'acme', order), 0);
});

test('every MubinFlow order names the one profile', () => {
  const repo = path.resolve(import.meta.dirname, '..');
  // the social order reads the same file through `ownProfile` (held in
  // tools/client-docs.test.mjs)
  for (const f of ['mubinflow-ae-site/order.json',
    'mubinflow-app-look/order.json']) {
    assert.deepEqual(read(path.join(repo, 'jobs', f)).profile, {
      file: `${LIVE}/client-profile.json`,
      client: 'mubinflow' }, f);
  }
});

test('a copy of one of our orders never writes the filed profile', () => {
  const repo = path.resolve(import.meta.dirname, '..');
  const order = read(path.join(repo, `${LIVE}/order.json`));
  const filed = path.join(repo, order.profile.file);
  const before = fs.readFileSync(filed, 'utf8');
  const copy = path.join(tmp(), 'order.json');
  writeOrderFile(copy, amended(order));
  assert.equal(fs.readFileSync(filed, 'utf8'), before);
  const own = read(copy).profile.file;
  assert.equal(path.dirname(own), path.dirname(copy));
  assert.ok(read(own).approved.length > 0);
});

test('a pick with no date never replaces a dated one', () => {
  const w = world();
  writeOrderFile(w.file, amended(w.order));
  writeOrderFile(w.file,
    { ...readOrderFile(w.file), picks: [{ pick: 'card-old' }] });
  const [held] = read(w.profile).approved;
  assert.match(held.say, /card-b-1/);
});
