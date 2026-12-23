// The app-look order's gates on checks and apply, with planted faults:
// no apply without the owner's pick and yes, a changed stylesheet is
// refused, scripted seats never reach the real app, and the former look
// comes back.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { apply, applyProblems, restore, sayYes } from
  './lib/app-look/apply.mjs';
import { partFile, todays } from './lib/app-look/build.mjs';
import { readOf } from './lib/app-look/read.mjs';
import { ROOT } from './lib/app-look/capture.mjs';
import { faultsOf, returnsOf, weightKb } from './lib/app-look/checks.mjs';
import { cssFaults, wrapCss } from './lib/app-look/css.mjs';
import { fileRecord, load, newOrder } from './lib/app-look/order.mjs';
import { standinCss } from './lib/app-look/standin.mjs';
import { appVisualFaults } from './lib/app-visuals.mjs';

const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'alp-'));

/** A scratch copy of the app's visual files and their list. */
function copy() {
  const root = tmp();
  for (const d of ['apps/web/public', 'apps/web/src/styles']) {
    fs.cpSync(path.join(ROOT, d), path.join(root, d), { recursive: true });
  }
  for (const f of ['apps/web/src/app/globals.css', 'org/app-visuals.json']) {
    fs.mkdirSync(path.dirname(path.join(root, f)), { recursive: true });
    fs.copyFileSync(path.join(ROOT, f), path.join(root, f));
  }
  return root;
}

/** An order taken as far as the judging, with one made stylesheet. */
function judged(root, over = {}) {
  const file = path.join(root, 'jobs/x/order.json');
  newOrder(file);
  fs.mkdirSync(path.dirname(partFile(file, 'system')), { recursive: true });
  fs.writeFileSync(partFile(file, 'system'), standinCss('system'));
  const step = (artifact, more = {}) => fileRecord(file, { artifact,
    role: 'code', kind: 'make', ...more, ...over });
  ['app-read', 'app-directions'].forEach((a) => step(a));
  fileRecord(file, { artifact: 'app-pick', role: 'owner', kind: 'pick',
    words: 'B', pick: 'b' });
  ['app-system', 'app-screens', 'app-checks', 'app-judging']
    .forEach((a) => step(a));
  return file;
}

const list = (root) => JSON.parse(fs.readFileSync(path.join(root,
  'org/app-visuals.json')));

test('no apply without the owner\'s yes', () => {
  const root = copy();
  const file = judged(root);
  assert.match(applyProblems(file, root).join(), /yes of his/);
  assert.throws(() => apply(file, root), /refused/);
});

test('planted: a stylesheet changed after the yes is refused', () => {
  const root = copy();
  const file = judged(root);
  sayYes(file, 'yes');
  fs.appendFileSync(partFile(file, 'system'), '\n.x { color: red }');
  assert.match(applyProblems(file, root).join(), /changed after his yes/);
});

test('scripted seats are never applied to the real app', () => {
  const file = judged(copy(), { scripted: true });
  sayYes(file, 'yes');
  assert.match(applyProblems(file, ROOT).join(), /only be applied to a copy/);
});

test('apply records each file\'s hash and the former look comes back', () => {
  const root = copy();
  const file = judged(root);
  const before = fs.readFileSync(path.join(root,
    'apps/web/src/app/globals.css'), 'utf8');
  sayYes(file, 'yes');
  const files = apply(file, root);
  assert.equal(files.length, 2);
  assert.deepEqual(appVisualFaults(root, list(root)), []);
  assert.ok(JSON.stringify(load(file).records).includes(files[0].sha256));
  restore(file, root);
  assert.equal(fs.readFileSync(path.join(root,
    'apps/web/src/app/globals.css'), 'utf8'), before);
  assert.deepEqual(appVisualFaults(root, list(root)), []);
});

test('planted faults in a stylesheet are told', () => {
  assert.deepEqual(cssFaults(standinCss('system')), []);
  const has = (css, what) => assert.match(cssFaults(css).join(), what);
  has('a { background: url(https://x.example/a.png) }', /outside/);
  has('@keyframes a { to { opacity: 0 } }', /reduced-motion/);
  has('@media (prefers-reduced-motion: reduce) {} '
    + '@keyframes a { to { width: 9px } }', /moves width/);
  has('a { color: red ', /braces/);
});

test('long lines are broken, inside strings too', () => {
  const css = `a { background: url("data:image/svg+xml,${'x'.repeat(200)}"); `
    + `box-shadow: ${'0 0 1px red, '.repeat(12)}0 0 1px red }`;
  const out = wrapCss(css);
  assert.ok(out.split('\n').every((l) => l.length <= 80), out);
  assert.ok(out.replace(/\\\n/g, '').includes('x'.repeat(200)));
});

test('a new fault goes back to its own part; an old one does not', () => {
  const rows = [{ screen: 'chat', lang: 'en', theme: 'dark', width: 390,
    findings: [{ id: 'tap', level: 'warn', where: 'a', note: '20x20' },
      { id: 'contrast', level: 'fail', where: 'p', note: '2:1' }] }];
  const faults = faultsOf(rows, new Set(['chat|en|390|tap|a']));
  assert.deepEqual(Object.keys(returnsOf(faults)), ['chat']);
  assert.equal(returnsOf(faults).chat.length, 1);
  const probed = faultsOf([{ screen: 'home', findings: [], probe: {
    fps: 20, unseen: ['a "Go"'], moving: 2 } }], new Set());
  assert.equal(returnsOf(probed).shell.length, 3);
  assert.ok(weightKb('a{}') <= 1);
});

test('a focus fault the app has today is told, not sent back', () => {
  const rows = [{ screen: 'home', findings: [], probe: {
    unseen: ['a "Go"', 'a "New"'] } }];
  const faults = faultsOf(rows, new Set(), { home: { unseen: ['a "Go"'] } });
  assert.deepEqual(faults.map((f) => f.old), [true, false]);
  assert.equal(returnsOf(faults).shell.length, 1);
});

test('a screen\'s maker is told the faults it has today, each once', () => {
  const f = { id: 'tap', level: 'warn', where: 'a', note: '20x20' };
  const row = { screen: 'chat', lang: 'en', findings: [f] };
  const told = todays({ screens: [row, row, { ...row, screen: 'home' }] },
    ['chat']);
  assert.equal(told, 'chat en: tap a: 20x20');
});

test('the read step\'s faults are read from private, not from docs', () => {
  const file = path.join(tmp(), 'order.json');
  newOrder(file);
  for (const d of ['docs', 'private']) {
    fs.mkdirSync(path.join(path.dirname(file), d));
  }
  const put = (f, v) => fs.writeFileSync(path.join(path.dirname(file), f),
    JSON.stringify(v));
  put('docs/app-read.json', { screens: [{ name: 'n' }] });
  put('private/read-findings.json', { n: [{ id: 'tap' }] });
  assert.deepEqual(readOf(file).screens[0].findings, [{ id: 'tap' }]);
});
