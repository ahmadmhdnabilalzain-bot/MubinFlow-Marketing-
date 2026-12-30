// Work a seat or a judge has already decided on is not bought again: the
// same approval, the same film, run once more.
import 'tsx';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { approveCommand } from './lib/approve-command.mjs';
import { comparedWithBar } from './lib/film-bar.mjs';

const temp = (name) => fs.mkdtempSync(path.join(os.tmpdir(), name));

test('a signed-off piece, approved again unchanged, is not re-read',
  async () => {
    const dir = temp('paid-approve-');
    const doc = path.join(dir, 'sop.md');
    fs.writeFileSync(doc, 'Step one: answer the call.\n');
    const file = path.join(dir, 'order.json');
    fs.writeFileSync(file, JSON.stringify({ jobNumber: 'J1', records: [
      { kind: 'make', artifact: 'sop', role: 'copywriter',
        files: [doc] }] }));
    let asked = 0;
    const deps = { needsOf: () => ({ needs: [] }),
      read: (f) => JSON.parse(fs.readFileSync(f, 'utf8')),
      write: (f, o) => fs.writeFileSync(f, JSON.stringify(o)),
      ask: async (i) => {
        assert.equal(i.kind, 'review');
        asked += 1;
        return { verdict: 'approve', reasons: ['reads well'] };
      } };
    await approveCommand(file, 'sop', {}, deps);
    const first = asked;
    assert.ok(first > 0, 'the first run reads it');
    await approveCommand(file, 'sop', {}, deps);
    process.exitCode = 0;
    assert.equal(asked - first, 0,
      `the same signed text was read ${asked - first} time(s) again`);
  });

test('the same film, compared again, is not watched again', async () => {
  const dir = temp('paid-film-');
  const out = path.join(dir, 'film.mp4');
  fs.writeFileSync(out, 'take 1');
  let watched = 0;
  const d = { compareBar: async (_f, aspects) => {
    watched += 1;
    return { aspects: Object.fromEntries(aspects.map((a) => [a.id,
      { pass: true, seen: `${a.id} is met` }])) };
  }, barSay: async () => assert.fail('nothing to talk about') };
  const run = () => comparedWithBar({ out, id: 'p1', dir, job: 'J1', d });
  await run();
  await run();
  assert.equal(watched, 1, `the same film was watched ${watched} times`);
});

test('a signed piece of several files is read again when any one changes',
  async () => {
    const dir = temp('paid-pages-');
    const files = ['a.html', 'b.html'].map((n) => path.join(dir, n));
    for (const f of files) fs.writeFileSync(f, `page ${path.basename(f)}`);
    const file = path.join(dir, 'order.json');
    fs.writeFileSync(file, JSON.stringify({ jobNumber: 'J1', records: [
      { kind: 'make', artifact: 'sop', role: 'copywriter', files }] }));
    let asked = 0;
    const deps = { needsOf: () => ({ needs: [] }),
      read: (f) => JSON.parse(fs.readFileSync(f, 'utf8')),
      write: (f, o) => fs.writeFileSync(f, JSON.stringify(o)),
      ask: async () => {
        asked += 1;
        return { verdict: 'approve', reasons: ['reads well'] };
      } };
    await approveCommand(file, 'sop', {}, deps);
    const first = asked;
    fs.writeFileSync(files[1], 'page b, rewritten');
    await approveCommand(file, 'sop', {}, deps);
    process.exitCode = 0;
    assert.ok(asked > first, 'the changed second page was never read');
  });

test('a film is compared again when the judge or its instructions change',
  async () => {
    const dir = temp('paid-judge-');
    const out = path.join(dir, 'film.mp4');
    fs.writeFileSync(out, 'take 1');
    let watched = 0;
    const run = (judge) => {
      const compareBar = async (_f, aspects) => {
        watched += 1;
        return { aspects: Object.fromEntries(aspects.map((a) => [a.id,
          { pass: true, seen: `${a.id} is met` }])) };
      };
      compareBar.print = () => judge;
      return comparedWithBar({ out, id: 'p1', dir, job: 'J1',
        d: { compareBar } });
    };
    await run('judge one');
    await run('judge one');
    await run('judge two');
    assert.equal(watched, 2);
  });

test('a new round after a ruling is read once, though its text is the same',
  async () => {
    const dir = temp('paid-round-');
    const doc = path.join(dir, 'sop.md');
    fs.writeFileSync(doc, 'Step one.\n');
    const file = path.join(dir, 'order.json');
    const made = { kind: 'make', artifact: 'sop', role: 'copywriter',
      files: [doc] };
    fs.writeFileSync(file, JSON.stringify({ jobNumber: 'J1',
      records: [made] }));
    let asked = 0;
    const read = () => JSON.parse(fs.readFileSync(file, 'utf8'));
    const deps = { needsOf: () => ({ needs: [] }), read,
      write: (f, o) => fs.writeFileSync(f, JSON.stringify(o)),
      ask: async () => {
        asked += 1;
        return { verdict: 'approve', reasons: ['reads well'] };
      } };
    await approveCommand(file, 'sop', {}, deps);
    const order = read();
    order.records.push({ ...made, round: 2, reworked: 't1' });
    deps.write(file, order);
    const first = asked;
    await approveCommand(file, 'sop', {}, deps);
    const second = asked - first;
    await approveCommand(file, 'sop', {}, deps);
    process.exitCode = 0;
    assert.ok(second > 0, 'the new round was never read');
    assert.equal(asked - first, second, 'and it is read once');
  });
