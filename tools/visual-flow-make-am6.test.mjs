// LEDGER 4pt (am-6, am-7): a file the client sent again is one file,
// read when any send of it was read; the business read can be made
// again while nothing downstream has used it, and a read whose
// statements are not in the shape the council needs is revised once.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { register } from 'tsx/esm/api';
import { makeDispatch } from './lib/visual-flow-make.mjs';
import { needsOf } from './visual-flow.mjs';
import { distinctFiles, producedFaults, uploadFactsText }
  from './lib/make-facts.mjs';
import {
  briefInput, inOrder, openOrder, read, readText, says, session, signs,
  submits, workdir, write, writesRead,
} from './lib/make-testkit.mjs';

// These tests stand in a maker that submits faults unchecked, to prove the
// host's own gates still judge it (am-40: a real one checks first).
process.env.MAKE_TEST_UNCHECKED = '1';

register();
const fakeM = await import('../packages/marketing/src/marketing/index.ts');
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname),
  '..');
const agents = read(path.join(root, 'org', 'org.json')).agents
  .map((a) => a.id);
const NAME = { 'name-ar': 'مخبز الصباح' };
const at = '2026-12-16T09:00:00.000Z';
const NAMES = ['logo.png', 'hero-1.png', 'hero-2.png', 'menu.pdf',
  'cake-1.jpg', 'cake-2.jpg', 'shop-front.jpg', 'favicon-32.png'];
/** Eight distinct files, favicon-32.png sent 4 times (the first send
 * unread, the later three read): 11 sends, 8 files, all read. */
const sends = () => [...NAMES.map((name) => ({ name, ref: `r/${name}`,
  read: name !== 'favicon-32.png', summary: 'a picture', at })),
...[1, 2, 3].map(() => ({ name: 'favicon-32.png', ref: 'r/f', read: true,
  summary: 'a favicon', at }))];

async function run(cmd, file, artifact, opts, ses) {
  const out = [];
  const log = console.log;
  console.log = (...a) => out.push(a.join(' '));
  process.exitCode = 0;
  try {
    await makeDispatch(cmd, file, artifact, opts, { read, write, needsOf,
      agents, root, session: ses });
  } finally { console.log = log; }
  const code = process.exitCode;
  process.exitCode = 0;
  return { out: out.join('\n'), code };
}

async function withRead(name) {
  const w = workdir(name);
  process.env.MF_JOBS_ROOT = w.jobs;
  const file = openOrder(w.dir, { uploads: sends() });
  const o = { 'job-number': w.job, ...NAME };
  const r = await run('make', file, 'business-read', o, inOrder(
    writesRead(readText()), says('VERDICT: approved\nSCORE: 95/100\n'
      + 'Grounded.')));
  assert.equal(r.code, 0, r.out);
  return { ...w, file, o };
}
const brief = (w, text, version = 1) => {
  const i = briefInput(read(w.file), 'for-review', version, []);
  i.document.body.snapshot.business = text;
  return i;
};
const GOOD = 'A home bakery. Eight demo screens uploaded, all read.';

test('am-6: a file sent again is one file, read when any send was',
  () => {
    const f = distinctFiles(sends());
    assert.equal(f.length, 8);
    assert.deepEqual(f.find((x) => x.name === 'favicon-32.png'),
      { name: 'favicon-32.png', read: true });
    const t = uploadFactsText(sends());
    assert.match(t, /8 sent, 8 read, 0 could not be read/);
    assert.match(t, /favicon-32\.png \(read\)/);
    assert.doesNotMatch(t, /NOT read/);
    assert.match(t, /11 sends in all/);
  });

test('am-6: an unreadable claim on a re-sent file is caught', async () => {
  const w = await withRead('am6facts');
  const seen = [];
  const spy = (s) => ({ run: (r) => { seen.push(r.system + r.first);
    return s.run(r); } });
  const bad = 'The 32-pixel favicon PNG is unreadable. Eleven demo '
    + 'screens uploaded.';
  const b = await run('make', w.file, 'client-brief', w.o, inOrder(
    spy(submits(brief(w, bad))), spy(submits(brief(w, GOOD, 2))),
    signs('demo-bakery', 'client-brief', 'pass', 2)));
  assert.equal(b.code, 0, b.out);
  assert.match(seen[0], /favicon-32\.png \(read\)/);
  assert.doesNotMatch(seen[0], /favicon-32\.png \(NOT read\)/);
  assert.match(seen[1], /favicon-32.png did not read, but the record/);
  assert.match(seen[1], /you wrote .Eleven demo screens/);
  const order = read(w.file);
  assert.equal(producedFaults(fakeM, order,
    'The client sent 11 files.').length, 1);
  assert.deepEqual(producedFaults(fakeM, order,
    '11 uploads were sent, 8 distinct files, all read.'), []);
  assert.equal(producedFaults(fakeM, order,
    'Nine demo screens uploaded.').length, 1);
});

test('am-7: the read is made again while unused, the old one kept',
  async () => {
  const w = await withRead('am7remake');
  const old = fs.readFileSync(read(w.file).businessRead.file, 'utf8');
  const again = await run('make', w.file, 'business-read', w.o, inOrder(
    writesRead(readText(6)), says('VERDICT: approved\nSCORE: 95/100\n'
      + 'Grounded.')));
  assert.equal(again.code, 0, again.out);
  const order = read(w.file);
  assert.match(fs.readFileSync(order.businessRead.file, 'utf8'), /^S6 /m);
  assert.equal(order.remakes.length, 1);
  assert.equal(order.remakes[0].artifact, 'business-read');
  assert.equal(fs.readFileSync(order.remakes[0].doc, 'utf8'), old);
  assert.match(order.remakes[0].doc, /superseded/);
});

test('am-7: the read is refused again once the council or client used it',
  async () => {
  const w = await withRead('am7council');
  write(w.file, { ...read(w.file), records: [{ artifact:
    'council-record', role: 'creative-director', kind: 'make' }] });
  const a = await run('make', w.file, 'business-read', w.o,
    inOrder(session(async () => { throw new Error('no run'); })));
  assert.equal(a.code, 1);
  assert.match(a.out, /REFUSED make-read-exists: .*the council has run/);
  const w2 = await withRead('am7signed');
  write(w2.file, { ...read(w2.file), signed: ['client-brief'] });
  const b = await run('make', w2.file, 'business-read', w2.o,
    inOrder(session(async () => { throw new Error('no run'); })));
  assert.equal(b.code, 1);
  assert.match(b.out, /make-read-exists: .*client signed the brief/);
});

test('am-7: bold statement labels are revised once, then accepted',
  async () => {
  const w = workdir('am7shape');
  process.env.MF_JOBS_ROOT = w.jobs;
  const file = openOrder(w.dir, { uploads: sends() });
  const o = { 'job-number': w.job, ...NAME };
  const bold = readText().replace(/^S(\d)/gm, '**S$1**');
  const seen = [];
  const spy = (s) => ({ run: (r) => { seen.push(r.first); return s.run(r); } });
  const ok = await run('make', file, 'business-read', o, inOrder(
    spy(writesRead(bold)), spy(writesRead(readText())),
    says('VERDICT: approved\nSCORE: 95/100\nGrounded.')));
  assert.equal(ok.code, 0, ok.out);
  assert.match(seen[1], /make-read-shape: 0 statements/);
  assert.match(fs.readFileSync(read(file).businessRead.file, 'utf8'),
    /^S1 /m);
  const w2 = workdir('am7twice');
  process.env.MF_JOBS_ROOT = w2.jobs;
  const f2 = openOrder(w2.dir, { uploads: sends() });
  const bad = await run('make', f2, 'business-read', { 'job-number': w2.job,
    ...NAME }, inOrder(writesRead(bold), writesRead(bold)));
  assert.equal(bad.code, 1);
  assert.match(bad.out, /REFUSED make-read-shape: /);
  assert.equal(read(f2).businessRead, undefined);
});
