// The network-free parts of the floor gate's tool (LEDGER 4mg).
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {
  captureFiles, checkedSeat, seatModel, shuffler, stillFiles,
} from './lib/floor-run.mjs';
import { parseArgs } from './floor-gate.mjs';

const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'floor-run-'));
const write = (n, b = 'x') => fs.writeFileSync(path.join(dir, n), b);

test('a seeded order repeats and a different seed changes it', () => {
  const a = shuffler(7)([1, 2, 3, 4, 5, 6, 7, 8]);
  assert.deepEqual(a, shuffler(7)([1, 2, 3, 4, 5, 6, 7, 8]));
  assert.notDeepEqual(a, shuffler(8)([1, 2, 3, 4, 5, 6, 7, 8]));
  assert.deepEqual([...a].sort(), [1, 2, 3, 4, 5, 6, 7, 8]);
});

test('a capture folder gives the desktop page, the phone and measures',
  () => {
    write('d-full.png'); write('p-first.png');
    write('manifest.json', JSON.stringify({ video: null,
      measures: { lcpMs: 2000, loadMs: 900, transferKb: 5 },
      views: [{ size: 'desktop', pictures: { full: 'd-full.png' } },
        { size: 'phone', pictures: { full: 'p-first.png' } }] }));
    const r = captureFiles(dir);
    assert.deepEqual(r.files.map((f) => f.name), ['desktop.png',
      'phone.png']);
    assert.deepEqual(r.measures, { lcpMs: 2000, loadMs: 900 });
  });

test('a film goes as it was recorded: no mp4, no stills (4or)', () => {
  write('scroll.webm', 'a film');
  const m = JSON.parse(fs.readFileSync(path.join(dir, 'manifest.json')));
  write('manifest.json', JSON.stringify({ ...m, video: 'scroll.webm' }));
  const r = captureFiles(dir);
  const film = r.files.find((f) => f.name === 'film.webm');
  assert.equal(new TextDecoder().decode(film.bytes), 'a film');
  assert.equal(r.files.some((f) => /mp4|frame/.test(f.name)), false);
});

test('our pictures are stills with no measures', () => {
  const r = stillFiles([path.join(dir, 'd-full.png')]);
  assert.equal(r.measures, null);
  assert.equal(r.files[0].name, 'd-full.png');
});

test('the tool needs its kind, job, subject, sector and out', () => {
  const ok = ['--kind', 'pictures', '--job', 'INT-x', '--subject', 'c1',
    '--sector', 'software', '--out', 'v.json', '--said', 'what I made',
    '--ours', 'a.png', 'b.png'];
  assert.deepEqual(parseArgs(ok).ours, ['a.png', 'b.png']);
  assert.throws(() => parseArgs(ok.slice(2)), /--kind is required/);
  assert.throws(() => parseArgs(['--kind', 'film', ...ok.slice(2)]),
    /pictures or page/);
});

test('the seat is the creative director\'s model in org/runtime.json', () => {
  const rt = JSON.parse(fs.readFileSync('org/runtime.json', 'utf8'));
  assert.equal(seatModel(), rt.models['creative-director']);
});

test('a call answered by another model is refused', async () => {
  const ask = checkedSeat(async () => ({ text: '{}', costUsd: 0,
    model: 'other' }), 'seat');
  await assert.rejects(ask({}), /answered by other/);
  const ok = checkedSeat(async () => ({ model: 'seat' }), 'seat');
  assert.equal((await ok({})).model, 'seat');
});
