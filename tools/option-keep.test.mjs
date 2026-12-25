// LEDGER 4nz: no option shown to a client or the owner is ever deleted.
// Every place that shows options is in org/option-sites.json and keeps
// the whole set and the pick in one append-only record; a site that can
// drop an option, and an export that looks like a choice and is not
// listed, both fail here.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { register } from 'tsx/esm/api';
import {
  listProblems, scanProblems, siteFile, siteProblems,
} from './lib/option-sites.mjs';
import { keepShown, lostShowings } from './lib/option-keep.mjs';

register();
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)),
  '..');
const list = JSON.parse(fs.readFileSync(path.join(ROOT,
  'org/option-sites.json'), 'utf8'));
const read = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8');
const site = (file, name) => list.sites.find((s) => s.file === file
  && s.export === name);
const { MarketingShownOptions } = await import(
  '../packages/marketing/src/marketing/services/shown-options.ts');
const { marketingIsCreateOnly, MARKETING_COLLECTIONS } = await import(
  '../packages/marketing/src/marketing/ports/collections.ts');
const { pick, motion } = await import('./lib/visual-flow-moves.mjs');

test('4nz: every listed site keeps its showing and cannot drop', () => {
  assert.deepEqual(listProblems(list, ROOT), []);
});

test('4nz: no export that looks like a choice is unlisted', () => {
  assert.deepEqual(scanProblems(list, ROOT), []);
});

test('4nz: every exempt export still exists, with a reason', () => {
  for (const e of list.exempt) {
    const src = read(siteFile(e));
    assert.match(src, new RegExp(`export\\s+(?:async\\s+)?(?:function|`
      + `const)\\s+${e.export}\\b`), `${siteFile(e)} ${e.export}`);
    assert.ok(e.why.length > 0);
  }
});

test('4nz: the record is registered and written once', () => {
  assert.equal(marketingIsCreateOnly('shown-options'), true);
  assert.ok('shown-options' in MARKETING_COLLECTIONS);
});

test('planted fault: a site that deletes an option fails', () => {
  const s = site('lesson-concept.ts', 'marketingOwnerDrop');
  // planted at the body's first line, so a rewrite of the site cannot
  // leave the fault unplanted
  const open = new RegExp(`function ${s.export}\\([^)]*\\)[^{]*\\{`);
  const src = read(siteFile(s)).replace(open,
    (head) => `${head}\n  list.splice(0, 1);`);
  assert.notEqual(src, read(siteFile(s)), 'nothing was planted');
  assert.match(siteProblems(s, src).join(), /can drop an option \(\.splice/);
  assert.deepEqual(siteProblems(s, read(siteFile(s))), []);
});

test('planted fault: a site that stops keeping fails', () => {
  for (const s of list.sites) {
    const src = read(siteFile(s)).replace(new RegExp(
      `\\b${s.keeps}\\(`, 'g'), 'noop(');
    assert.match(siteProblems(s, src).join(), /does not call/,
      `${siteFile(s)} ${s.export}`);
  }
});

test('planted fault: an unlisted option site fails the scan', () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'option-scan-'));
  try {
    fs.mkdirSync(path.join(tmp, 'tools'));
    fs.writeFileSync(path.join(tmp, 'tools/new-look.mjs'),
      'export function pickLook(options) { return options[0]; }\n');
    assert.match(scanProblems(list, tmp).join(),
      /tools\/new-look.mjs: pickLook looks like a choice/);
  } finally { fs.rmSync(tmp, { recursive: true, force: true }); }
});

const PICTURES = ['a', 'b', 'c', 'd', 'e'];
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'option-flow-'));
const put = (name, v) => {
  const f = path.join(dir, name);
  fs.writeFileSync(f, JSON.stringify(v));
  return f;
};
const order = () => ({ client: 'client-x', orderId: 'client-x-site',
  job: 'client', pictures: 5, signed: [], picks: [] });
const clientPick = (first) => ({ pick: first, by: { role: 'client' },
  order: [first, ...PICTURES.filter((p) => p !== first)],
  at: '2026-12-17T09:00:00.000Z' });

test('4nz: the flow keeps the five shown and the pick, appended', () => {
  const file = put('order.json', order());
  pick(file, put('pick-b.json', clientPick('b')));
  const once = JSON.parse(fs.readFileSync(file, 'utf8'));
  assert.equal(once.shown.length, 1);
  assert.deepEqual(MarketingShownOptions.parse(once.shown[0]),
    { client: 'client-x', order: 'client-x-site',
      step: 'website-concept-pictures', shown: ['b', 'a', 'c', 'd', 'e'],
      picked: 'b', at: '2026-12-17T09:00:00.000Z' });
  pick(file, put('pick-c.json', clientPick('c')));
  const twice = JSON.parse(fs.readFileSync(file, 'utf8'));
  assert.equal(twice.shown.length, 2);
  assert.deepEqual(lostShowings(once, twice), []);
  assert.equal(twice.picks.length, 2);
});

test('4nz: the flow keeps the three motions and the choice', () => {
  const file = put('order-m.json', { ...order(), picks: [{ pick: 'a' }] });
  motion(file, put('motion.json', { motion: 'made-3d', by: { role: 'client' },
    at: '2026-12-17T09:05:00.000Z' }));
  const got = JSON.parse(fs.readFileSync(file, 'utf8'));
  assert.deepEqual(MarketingShownOptions.parse(got.shown[0]).shown,
    ['live-3d', 'film', 'made-3d']);
  assert.equal(got.shown[0].picked, 'made-3d');
});

test('planted fault: a showing the file loses is found', () => {
  const kept = keepShown(order(), 'website-concept-pictures', PICTURES,
    'a', '2026-12-17T09:00:00.000Z');
  assert.deepEqual(lostShowings(kept, kept), []);
  assert.equal(lostShowings(kept, { ...kept, shown: [] }).length, 1);
  assert.equal(lostShowings(kept, { ...kept, shown: [{ ...kept.shown[0],
    picked: 'b' }] }).length, 1);
});

test('4nz: a pick that was not shown is refused, loudly', () => {
  assert.throws(() => keepShown(order(), 's', ['a', 'b'], 'z', 'x'),
    /not among the options shown/);
  assert.throws(() => keepShown(order(), 's', ['a', 'a'], null, 'x'),
    /once each/);
});

test('4nz: the files this unit touches stay within 80 columns', () => {
  for (const f of ['org/option-sites.json', 'tools/option-keep.test.mjs',
    'tools/lib/option-sites.mjs', 'tools/lib/option-keep.mjs']) {
    for (const line of read(f).split('\n')) {
      assert.ok(line.length <= 80, `${f}: ${line}`);
    }
  }
});
