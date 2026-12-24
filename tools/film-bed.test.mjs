// A film's bed comes from the licensed CC0 library, picked by the sound
// seat, laid 12 to 18 dB under speech; none fitting: the film says so.
import './lib/ts-load.mjs';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { laidBed, libraryBed, library } from
  './lib/social-genfilm-bed.mjs';
import { measureTrack } from './lib/bed-measure.mjs';
import { tmpdir } from './lib/genfilm-proof-doors.mjs';
import { finishOf, finishText } from './lib/social-genfilm-finish.mjs';

const FILM = { sector: 'cafe', shots: [{ scene: 'A cup', seconds: 5,
  line: 'Come in.' }] };

test('every track is filed with its licence, its checksum and its measures',
  async () => {
    const rows = library();
    assert.ok(rows.length >= 5);
    for (const r of rows) {
      assert.equal(r.licence, 'CC0 1.0', r.id);
      assert.ok(r.title && r.author && /^https:\/\//.test(r.url), r.id);
      assert.equal(createHash('sha256').update(fs.readFileSync(r.path))
        .digest('hex'), r.sha256, r.id);
      const m = await measureTrack(r.path);
      for (const k of ['seconds', 'bpm', 'lufs', 'silentStart',
        'silentEnd']) assert.equal(r[k], m[k], `${r.id} ${k}`);
      assert.deepEqual(r.energy, m.energy, r.id);
      assert.equal(r.listened, 'no person has listened', r.id);
    }
  });

const doors = (pick) => ({ castBed: async () => pick,
  beats: async () => ({ grid: { beats: [0, 1, 2], bpm: 60,
    confidence: 9 } }) });

test('the track the seat picks becomes the bed, at the film\'s length',
  async () => {
    const dir = tmpdir('bed-');
    const d = doors({ id: library()[0].id, reason: 'fits' });
    const bed = await libraryBed({ film: FILM, seconds: 70, id: 'p1', dir,
      d });
    assert.equal(bed.track.id, library()[0].id);
    assert.ok(fs.statSync(bed.file).size > 0);
    assert.deepEqual(bed.beats, [0, 1, 2]);
  });

test('no fitting bed: the film says so and goes without', async () => {
  const bed = await libraryBed({ film: FILM, seconds: 9, id: 'p1',
    dir: tmpdir('bed-'), d: doors({ id: null, reason: 'no oud' }) });
  assert.deepEqual(bed, { verdict: 'none', reason: 'no oud' });
});

test('a track not in the library is refused', async () => {
  const bed = await libraryBed({ film: FILM, seconds: 9, id: 'p1',
    dir: tmpdir('bed-'), d: doors({ id: 'a-hit-song', reason: 'x' }) });
  assert.equal(bed.verdict, 'none');
  assert.match(bed.reason, /not in the library/);
});

test('the bed is 15 dB under the speech as the film leaves it, 6 dB '
  + 'under between, at the spoken shot\'s place in the film', async () => {
  const laid = [];
  const d = { loudness: async (f) => ({ integratedLufs: f === 'f.mp4'
    ? -14 : -11 }), speechSpans: () => [[0.5, 2]],
  mix: async (_o, _f, _s, gain, duck) => laid.push([gain, duck]) };
  const file = path.join(tmpdir('bed-'), 'b.mp3');
  fs.writeFileSync(file, 'x');
  const film = { speaker: { voice: { language: 'en' } },
    shots: [{ line: '' }, { line: 'Come in.' }] };
  const got = await laidBed({ bed: { file, track: library()[0] }, film,
    made: [{ id: 's1', seconds: 4 }, { id: 's2', seconds: 5,
      spoken: true, file: 'say.mp4' }], out: 'f.mp4', seconds: 9, d });
  assert.deepEqual(laid, [[-18, { riseDb: 9, spans: [[4.5, 6]] }]]);
  assert.equal(got.verdict, 'laid');
  assert.equal(got.underSpeechDb, 15);
  assert.equal(got.betweenDb, 6);
});

test('a Ramadan film gets no bed and the seat is not asked', async () => {
  for (const scene of ['An iftar table', 'مائدة رمضان']) {
    const bed = await libraryBed({ film: { shots: [{ scene }] }, seconds: 9,
      id: 'p1', dir: tmpdir('bed-'), d: { castBed: async () => {
        throw new Error('asked'); } } });
    assert.equal(bed.verdict, 'none');
    assert.match(bed.reason, /Ramadan/);
  }
});

test('a track whose record quotes no robots file or terms is refused',
  () => {
    const [ok] = library();
    for (const gap of ['robots', 'terms']) {
      const dir = tmpdir('bed-');
      const t = { ...ok, site: 'x', [gap]: undefined };
      fs.writeFileSync(path.join(dir, 'index.json'),
        JSON.stringify({ sites: { x: 'https://x/' }, tracks: [t] }));
      assert.throws(() => library(dir), new RegExp(`${ok.id}.*${gap}`));
    }
    for (const r of library()) {
      assert.match(r.robots, /^User-agent: \* /, r.id);
      assert.ok(r.terms.length > 20, r.id);
    }
  });

test('the finished mix is normalised last, and its reading is filed',
  async () => {
    const order = [];
    let lufs = -14.5;
    const file = path.join(tmpdir('bed-'), 'b.mp3');
    fs.writeFileSync(file, 'x');
    const d = { loudness: async () => ({ integratedLufs: lufs,
      truePeakDb: -1.5 }), speechSpans: () => [[0, 2]],
    mix: async () => { order.push('mix'); lufs = -15; },
    normalise: async () => { order.push('normalise'); lufs = -14.1;
      return {}; } };
    const film = { speaker: { voice: { language: 'en' } },
      shots: [{ line: 'Come in.' }] };
    const fin = await finishOf({ film, out: 'f.mp4', grade: [], d,
      bed: { file, track: library()[0] }, dir: tmpdir('bed-'), id: 'p1',
      made: [{ id: 's1', seconds: 5, spoken: true, file: 's.mp4' }] });
    // -15 is inside the tolerance, and is still brought to the aim
    assert.deepEqual(order, ['mix', 'normalise']);
    assert.equal(fin.bed.film.integratedLufs, -14.1);
    assert.match(finishText(fin), /mix measures -14.1 LUFS \(aim -14\)/);
  });
