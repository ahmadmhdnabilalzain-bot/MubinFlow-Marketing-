// Review of W-FILM-PARTS (4vd): one test a fault found and mended.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import assert from 'node:assert/strict';
import { fakePorts, SPOKEN } from './lib/genfilm-fakes.mjs';
import { partsDoors, textList } from './lib/genfilm-parts-kit.mjs';
import { header, keptRecord }
  from './lib/genfilm-prepared-kit.mjs';
import { makeGenFilm } from './lib/social-genfilm.mjs';
import { readMade, madeFile } from './lib/social-genfilm-prepared.mjs';
import { shotUsd } from './lib/social-genfilm-price.mjs';
import { RECORD } from './lib/social-genfilm-models.mjs';
import { inOrderJob, partsPorts }
  from './lib/social-genfilm-parts-ports.mjs';
import { usageContext } from './lib/usage.mjs';

const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'rfp-'));
const FILM = { ...SPOKEN, shots: SPOKEN.shots.map((s) => ({ ...s,
  seconds: 4 })) };

async function make({ film = FILM, dir = tmp(), doors = {}, files,
  record = keptRecord } = {}) {
  const log = [];
  const modelRecord = path.join(dir, 'record.json');
  if (!fs.existsSync(modelRecord)) record(modelRecord);
  const d = { ...fakePorts(log), prepared: undefined, modelRecord,
    parts: partsDoors(log, { list: textList(dir), ...doors }) };
  const r = await makeGenFilm({ w: { film }, plate: Buffer.from('p'),
    id: 'p1', dir, d, files, approved: true });
  const of = (n) => log.filter((l) => l.name === n);
  return { r, dir, log, of, made: () => readMade(madeFile(dir, 'p1')) };
}

test('the parts doors file their calls under the order\'s jobs root',
  async () => {
    const seen = [];
    const ports = inOrderJob({ job: 'C-0001-J001', jobsRoot: '/x/jobs' },
      { price: 1, a: async () => seen.push(usageContext()),
        b: async () => seen.push(usageContext()) });
    await ports.a();
    await ports.b();
    assert.equal(ports.price, 1);
    assert.deepEqual(seen.map((c) => [c.job, c.root]),
      [['C-0001-J001', '/x/jobs'], ['C-0001-J001', '/x/jobs']]);
  });

test('a take whose judge failed is judged on the next run', async () => {
  const first = await make({ doors: { verdict: () => {
    throw new Error('the model is down');
  } } });
  assert.match(first.r.error, /was not judged/);
  const again = await make({ dir: first.dir });
  assert.equal(again.r.error, undefined);
  assert.equal(again.of('verdict').length, 1);
  assert.equal(again.made().testTake.length, 1);
});

test('a pair verdict must name one of the two models', async () => {
  const list = textList(tmp());
  list.shotList[0].person = true;
  list.shotList[0].placement = 'left of the frame';
  // nothing kept backs this person's shot, so the pair is asked
  const real = (file) => fs.copyFileSync(RECORD, file);
  const first = await make({ record: real, doors: { list, verdict: () => (
    { pass: true, judged: 'holds', moreReal: 'the second one' }) } });
  assert.match(first.r.error, /names no model/);
  assert.equal(first.made().testTake[0].pass, undefined);
});

test('a list the writer supplies is not taken as prepared', async () => {
  const dir = tmp();
  const prepared = textList(dir);
  fs.writeFileSync(path.join(dir, 'plate.png'), header(90, 160));
  for (const c of prepared.cast) c.sheet = 'plate.png';
  for (const p of prepared.places) p.picture = 'plate.png';
  for (const p of prepared.props) p.pictures = ['plate.png'];
  const { of, made } = await make({ dir, film: { ...FILM, prepared } });
  assert.equal(of('write').length, 1);
  assert.ok(of('judge').length > 0);
  assert.notEqual(made().cast[0].sheet, 'plate.png');
});

test('the writer is told which client photographs it may name', async () => {
  const dir = tmp();
  const photo = path.join(dir, 'tray.png');
  fs.writeFileSync(photo, header(90, 160));
  const list = textList(tmp());
  Object.assign(list.props[0], { client: true, photo: 'tray' });
  const { r, of } = await make({ dir, doors: { list },
    files: { tray: { kind: 'photo', path: photo } } });
  assert.match(of('write')[0].arg, /photographs on file: "tray"/);
  assert.equal(r.error, undefined);
});

test('a place is asked for in the film\'s own light and colour',
  async () => {
    const { of, made } = await make();
    const { light, colour } = made().look;
    const [place] = of('picture').filter((l) => l.arg.kind === 'place');
    assert.ok(place.arg.prompt.includes(light), place.arg.prompt);
    assert.ok(place.arg.prompt.includes(colour), place.arg.prompt);
  });

test('a picture that passed is not bought again after a hold', async () => {
  const stop = (kind, at) => {
    let n = 0;
    return (a) => ({ believed: a.kind !== kind || ++n < at,
      change: 'flat' });
  };
  const lead = await make({ doors: { judge: stop('prop', 3) } });
  assert.match(lead.r.error, /prop/);
  // its two takes are used (4k): a rerun buys nothing
  const rerun = await make({ dir: lead.dir });
  assert.match(rerun.r.error, /prop.*refused: flat/);
  assert.equal(rerun.of('picture').length, 0);
  // a person releases one: only the refused angle is asked for again
  const again = await make({ dir: lead.dir, doors: { talk: {
    gate: () => ({ releases: 1 }), heard: async () => undefined,
    told: () => null, spend: () => true, lifted: () => undefined } } });
  assert.equal(again.r.error, undefined);
  assert.equal(again.of('picture').length, 1);
});

test('lead candidates that passed are kept over a hold', async () => {
  const first = await make({ doors: { choose: undefined, picture: (() => {
    let n = 0;
    return () => {
      if (++n === 3) throw new Error('fal is down');
      return undefined;
    };
  })() } });
  assert.match(first.r.error, /fal is down/);
  const again = await make({ dir: first.dir });
  // one face candidate, and then the views of the chosen face
  assert.equal(again.of('picture').filter((l) => l.arg.kind === 'cast'
    && !l.arg.refs?.length).length, 1);
});

test('the real verdict door answers with what the judge said',
  async () => {
    const said = { pass: true, judged: 'the face holds',
      moreReal: 'happy_wan' };
    const ports = partsPorts({ job: 'C-0001-J001', jobsRoot: tmp(),
      dir: tmp() }, { watch: async () => 'a man at a table',
      ask: async () => ({ text: JSON.stringify(said) }) });
    const got = await ports.verdict({ takes: [{ model: 'happy_wan',
      file: 'x.mp4' }], refs: [Buffer.from('p')], shot: {} });
    assert.deepEqual(got, said);
  });

test('a Happy Wan second at 1080p is counted at its own price', () => {
  // fal table: 0.10 a second at 720p, 0.20 at 1080p, draft and final
  assert.equal(shotUsd('happy_wan', 5, false, '720p'), 1);
  assert.equal(shotUsd('happy_wan', 5, false, '1080p'), 2);
  // Muse is made at 720p whatever the film's size
  assert.equal(shotUsd('muse_video_2_0', 5, false, '1080p'), 0.8);
});
