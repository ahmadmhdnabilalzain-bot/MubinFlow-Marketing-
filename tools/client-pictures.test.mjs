// The stand-in order with one good and one refused upload: the good
// picture is at the concept sheet and at the build input, the refused
// one at neither.
import './lib/order-testkit.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { syncFiledScreens } from './lib/filed-screens.mjs';
import { assetLines } from './lib/concept-sheet.mjs';
import {
  copyScreens, screenNames, screensOf,
} from './lib/preview-screens.mjs';
import { applyOrder } from './lib/order-profile.mjs';
import { refileIntake } from './intake-refile.mjs';
import {
  marketingEmptyDossier,
} from '../packages/contract/src/marketing-dossier.ts';

// a 1x1 PNG
const PNG = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJ'
  + 'AAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==', 'base64');
const look = (more = {}) => ({ shows: 'the copper roaster in their shop',
  own: true, sharp: true, privateData: false, face: false, child: false,
  ...more });

// what the stand-in looker sees: the look each upload carries
const lookerOf = (intake) => async ({ name }) => JSON.parse(
  fs.readFileSync(intake, 'utf8')).uploads.find((u) => u.name === name).look;
const marked = async ({ file, order }) => refileIntake(file,
  { looker: lookerOf(order.intake.file) });

function standIn() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'client-pics-'));
  let n = 0;
  const put = (name) => {
    // each file its own bytes: a look is kept by their print
    fs.writeFileSync(path.join(dir, name),
      Buffer.concat([PNG, Buffer.from([n++])]));
    return path.join(dir, name);
  };
  const up = (name, l) => ({ name, ref: put(name), read: true, look: l });
  const intake = path.join(dir, 'intake.json');
  fs.writeFileSync(intake, JSON.stringify({
    signedAt: '2026-12-24T10:00:00.000Z', uploads: [
      up('roaster.png', look()),
      up('staff-list.png', look({ privateData: true,
        shows: 'names and pay of staff' })),
      up('blurry.png', look({ sharp: false })),
      up('owner-face.png', look({ face: true }))] }));
  const order = { client: 'marsa-roasters', jobNumber: 'J1', records: [],
    intake: { kind: 'chat', file: intake } };
  const file = path.join(dir, 'order.json');
  fs.writeFileSync(file, JSON.stringify(order));
  return { dir, file, order };
}

const io = { read: (f) => JSON.parse(fs.readFileSync(f, 'utf8')),
  write: (f, o) => fs.writeFileSync(f, JSON.stringify(o)) };

test('an accepted upload reaches the concept sheet and the build',
  async () => {
    const made = standIn();
    const { dir, file } = made;
    await marked(made);
    await syncFiledScreens(file, io);
    const order = io.read(file);
    assert.deepEqual(order.screenAssets.map((a) => a.id), ['roaster']);
    assert.equal(order.screenAssets[0].product, 'marsa-roasters');
    assert.match(order.agencyCaptures[0].allowedBy, /^client: /);
    assert.match(assetLines(order).join('\n'),
      /screens on file \(1\): roaster/);
    assert.deepEqual(screenNames(order).filter((n, i, a) =>
      a.indexOf(n) === i), ['roaster']);
    const shown = screensOf({ screenIds: ['roaster', 'staff-list',
      'blurry'] }, order);
    assert.deepEqual(shown.missing, ['staff-list', 'blurry']);
    copyScreens(path.join(dir, 'build'), shown.found);
    assert.deepEqual(fs.readdirSync(path.join(dir, 'build/screens')),
      ['roaster.png']);
  });

test('every file is in the profile with whether it may be used', async () => {
  const made = standIn();
  await marked(made);
  const { order } = made;
  const { added } = applyOrder(marketingEmptyDossier('marsa-roasters'),
    order);
  const all = added.join('\n');
  assert.match(all, /roaster\.png: the copper roaster.*May be used/);
  assert.match(all, /staff-list\.png may not be used: .*found private data/);
  assert.doesNotMatch(all, /pay of staff/);
});

test('a picture with no mark is held until the intake is filed again',
  async () => {
    const made = standIn();
    await syncFiledScreens(made.file, io);
    assert.equal(io.read(made.file).screenAssets, undefined);
    const before = io.read(made.order.intake.file);
    await marked(made);
    const after = io.read(made.order.intake.file);
    assert.deepEqual({ ...after,
      uploads: after.uploads.map(({ use, ...u }) => u) }, before);
    assert.deepEqual(after.uploads.filter((u) => u.use.allowed)
      .map((u) => u.name), ['roaster.png']);
  });

test('a look that cannot say of a face or a child files nothing',
  async () => {
    const made = standIn();
    const { dir, file, order } = made;
    fs.writeFileSync(order.intake.file, JSON.stringify({
      signedAt: '2026-12-24T10:00:00.000Z', uploads: [
        { name: 'shop.png', ref: path.join(dir, 'roaster.png'),
          read: true, look: { shows: 'their shop front', own: true,
            sharp: true, privateData: false } }] }));
    await marked(made);
    assert.equal(io.read(order.intake.file).uploads[0].use.allowed, false);
    await syncFiledScreens(file, io);
    assert.equal(io.read(file).screenAssets, undefined);
  });
