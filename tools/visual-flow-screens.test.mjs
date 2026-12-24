// The product screens of an order: labelled as demo data, recorded on
// the order and never on the signed intake, and a bad list refused with
// nothing written. No call.
import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { assetFaults } from './lib/visual-flow-screens.mjs';
import { screenAssetsOf } from './lib/preview-screens.mjs';

const DIR = 'docs/briefs/site-v3-client/screens/marketing';
const LIVE = ['MubinFlow - Insurance Brokers', 'MubinFlow - Marketing'];
const read = (f) => JSON.parse(fs.readFileSync(f, 'utf8'));
const LIST = `${DIR}/assets.json`;

test('every screen is labelled as fictional demo data', () => {
  for (const r of read(`${DIR}/screens.json`)) {
    assert.equal(r.label, 'Example: demo with fictional data', r.id);
    // a tall page is filed as webp; the name is still the id
    assert.ok([`${r.id}.png`, `${r.id}.webp`].includes(r.file), r.id);
    assert.ok(fs.existsSync(`${DIR}/${r.file}`), r.file);
  }
});

test('the filed list stands; each bad entry is refused by name', () => {
  const rows = read(LIST);
  assert.deepEqual(assetFaults(rows, LIVE), []);
  const [a] = rows;
  const bad = (x) => assetFaults([{ ...a, ...x }], LIVE).join(' ');
  assert.match(bad({ id: '../up' }), /needs an id/);
  assert.match(bad({ product: undefined }), /needs an id, a product/);
  assert.match(bad({ product: 'MubinFlow - Clinics' }), /not a live/);
  assert.match(bad({ file: 'no-such.png' }), /no picture inside/);
  assert.match(bad({ file: 'package.json' }), /no picture inside/);
  assert.match(assetFaults([a, a], LIVE).join(' '), /listed twice/);
  assert.match(assetFaults([], LIVE)[0], /names no screen/);
  const out = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'scr-')),
    'x.png');
  fs.copyFileSync(a.file, out);
  assert.match(bad({ file: out }), /no picture inside/);
});

test('the command records on the order, once, and spares the intake', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'screens-'));
  fs.cpSync('jobs/mubinflow-ae-site', dir, { recursive: true });
  const file = path.join(dir, 'order.json');
  const intake = fs.readFileSync(read(file).intake.file, 'utf8');
  const { screenAssets: _, ...bare } = read(file);
  fs.writeFileSync(file, JSON.stringify(bare));
  const run = (list) => { try {
    return execFileSync('node', ['--import', 'tsx', 'tools/visual-flow.mjs',
      'screens', file, '--assets', list], { encoding: 'utf8' });
  } catch (e) { return String(e.stdout); } };
  const before = fs.readFileSync(file, 'utf8');
  const wrong = path.join(dir, 'wrong.json');
  fs.writeFileSync(wrong, JSON.stringify([{ id: 'x' }]));
  assert.match(run(wrong), /REFUSED screens/);
  assert.equal(fs.readFileSync(file, 'utf8'), before);
  // six: the English screens serve both languages (owner's order), so
  // the two Arabic captures are no longer listed
  assert.match(run(LIST), /SCREENS 6/);
  assert.equal(screenAssetsOf(read(file)).length, 6);
  assert.match(run(LIST), /unchanged/);
  assert.equal(fs.readFileSync(read(file).intake.file, 'utf8'), intake);
});

test('agency captures are recorded with source, date and permission', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'captures-'));
  fs.cpSync('jobs/mubinflow-ae-site', dir, { recursive: true });
  const file = path.join(dir, 'order.json');
  const run = (...more) => { try {
    return execFileSync('node', ['--import', 'tsx', 'tools/visual-flow.mjs',
      'screens', file, '--assets', LIST, ...more], { encoding: 'utf8' });
  } catch (e) { return String(e.stdout); } };
  const flags = ['--captured', '2026-12-21', '--source',
    'a local run of the app, fictional data'];
  assert.match(run(...flags), /REFUSED screens: captures need/);
  assert.match(run(...flags, '--allowed-by', 'someone'), /LEDGER|client:/);
  assert.equal(read(file).agencyCaptures, undefined);
  assert.match(run(...flags, '--allowed-by', 'LEDGER 4pm'), /SCREENS 6/);
  const kept = read(file).agencyCaptures;
  assert.equal(kept.length, 6);
  assert.match(kept[0].sha256, /^[0-9a-f]{64}$/);
  assert.deepEqual([kept[0].date, kept[0].allowedBy], ['2026-12-21',
    'LEDGER 4pm']);
});
