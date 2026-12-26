// The app-look order's rules, each with a planted fault: steps in order,
// only the owner picks, no closed step with an open point, a direction
// page loads nothing from outside, and only our own shaders are placed.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileRecord, newOrder, recordProblems, load }
  from './lib/app-look/order.mjs';
import { sourceFaults } from './lib/app-look/comp-checks.mjs';
import { pieceLines, withShaders } from './lib/app-look/library.mjs';
import { faultsOf, returnsOf } from './lib/app-look/checks.mjs';
import { pointsOf } from './lib/app-look/review.mjs';
import { standinPage } from './lib/app-look/standin.mjs';

const fresh = () => {
  const file = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'al-')),
    'order.json');
  newOrder(file);
  return file;
};
const read = { artifact: 'app-read', role: 'code', kind: 'make' };

test('a step out of sequence is refused', () => {
  const file = fresh();
  assert.throws(() => fileRecord(file, { artifact: 'app-directions',
    role: 'graphic-designer', kind: 'make' }), /out of sequence/);
  fileRecord(file, read);
  assert.deepEqual(load(file).signed, ['app-read']);
});

test('only the owner\'s recorded words file the pick', () => {
  const file = fresh();
  fileRecord(file, read);
  fileRecord(file, { ...read, artifact: 'app-directions' });
  const bad = (rec) => () => fileRecord(file, { artifact: 'app-pick',
    kind: 'pick', ...rec });
  assert.throws(bad({ role: 'creative-director', words: 'b' }), /owner/);
  assert.throws(bad({ role: 'owner' }), /owner's recorded words/);
  bad({ role: 'owner', words: 'B please', pick: 'b' })();
});

test('planted: a done record with an open blocking point is refused', () => {
  const file = fresh();
  const rec = { ...read, done: true, orderFileVersion: 1, points: [{
    id: 'x', kind: 'blocking', status: 'open' }] };
  assert.match(recordProblems(load(file), rec).join(), /blocking/);
});

test('returned parts close by the director; one still faulted stays '
  + 'open as advice', () => {
  const [a, b] = pointsOf(['a', 'b'], ['b'], { a: 'It reads now.' });
  assert.equal(a.closedBy, 'creative-director');
  assert.equal(a.answer, 'It reads now.');
  assert.deepEqual([b.kind, b.status], ['advisory', 'open']);
});

test('a direction page: the stand-in passes, planted faults are told', () => {
  const page = standinPage('X', '#0f6e62');
  assert.deepEqual(sourceFaults(page), []);
  assert.match(sourceFaults(page.replace('<main>',
    '<img src="https://x.example/a.png"><main>')).join(), /outside/);
  assert.match(sourceFaults(page.replace(/prefers-reduced-motion/g,
    'x')).join(), /reduced-motion/);
});

test('a library shader goes in by name; an unknown one is refused',
  async () => {
    const html = '<html><body><canvas data-lib-shader="dawn-sky">'
      + '</canvas></body></html>';
    const out = await withShaders(html);
    assert.match(out, /var LIB=\{"dawn-sky"/);
    assert.match(out, /#version 300 es/);
    await assert.rejects(withShaders(html.replace('dawn-sky', 'nowhere')),
      /no such shader: nowhere/);
  });

test('a phone that was hidden is drawn again when it is shown', () => {
  const page = fs.readFileSync(new URL('./lib/app-look/page.mjs',
    import.meta.url), 'utf8');
  assert.match(page, /if\(was&&!f\.hidden\)f\.srcdoc=f\.srcdoc/);
});

test('the later steps are offered every block of our library, none cut',
  async () => {
    const { blocks } = JSON.parse(fs.readFileSync(new URL(
      '../org/web-blocks.json', import.meta.url), 'utf8'));
    const offered = await pieceLines();
    for (const b of blocks) assert.ok(offered.includes(`\n${b.id} (`)
      || offered.startsWith(`${b.id} (`), b.id);
    assert.match(offered, /loader-dots/);
    assert.match(offered, /dawn-sky/);
  });

test('planted: many faults are all told, not the first twenty', () => {
  const rows = [{ screen: 'chat', lang: 'en', theme: 'dark', width: 390,
    findings: Array.from({ length: 40 }, (_, i) => ({ id: 'contrast',
      level: 'fail', where: `p${i}`, note: '2:1' })) }];
  assert.equal(returnsOf(faultsOf(rows, new Set())).chat.length, 40);
});
