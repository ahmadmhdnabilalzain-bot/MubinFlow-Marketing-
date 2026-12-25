// No reference site re-skinned (LEDGER 4mt): the free layout fingerprint.
// A planted re-skin (a floor site's structure with colours, words and
// logo swapped) goes back; an original layout passes; the threshold is
// the floor sites' own largest spread plus the margin, filed in org/.
import './lib/open-hold-for-tests.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { register } from 'tsx/esm/api';
import {
  fingerprintOf, matchingSections, similarity,
} from './lib/layout-fingerprint.mjs';
import {
  CALIBRATION_FILE, MARGIN, PRINTS_FILE, calibrate, layoutCheck,
  loadFloor,
} from './lib/reskin-check.mjs';
import { layoutGate } from './lib/floor-layout-gate.mjs';
import { manifestFromPrint, reskin } from './lib/layout-testkit.mjs';

register();
const c = await import('../packages/contract/src/index.ts');
const m = await import('../packages/marketing/src/marketing/index.ts');
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const floor = loadFloor(root);
const sites = Object.keys(floor.prints);
const kindsOf = (p) => p.desktop.map((r) => r[0]);

// A layout of our own: media bands alternating with text, no grid.
const original = { desktop: [['header', 0.01, 0, '-'],
  ['hero', 0.2, 1, 'R'], ['text', 0.1, 0, '-'], ['media', 0.2, 1, 'C'],
  ['text', 0.1, 0, '-'], ['media', 0.2, 1, 'C'], ['form', 0.1, 0, '-'],
  ['footer', 0.09, 0, '-']], phone: [['header', 0.01, 0, '-'],
  ['hero', 0.2, 1, 'C'], ['text', 0.1, 0, '-'], ['media', 0.2, 1, 'C'],
  ['text', 0.1, 0, '-'], ['media', 0.2, 1, 'C'], ['form', 0.1, 0, '-'],
  ['footer', 0.09, 0, '-']] };

test('a print reads kind, height, columns and side from a capture', () => {
  const print = { desktop: [['header', 0.01, 0, '-'], ['hero', 0.2, 1, 'R'],
    ['grid', 0.3, 3, 'M'], ['split', 0.2, 2, 'C'], ['media', 0.2, 1, 'C'],
    ['footer', 0.09, 0, '-']], phone: [['hero', 0.5, 1, 'C']] };
  const got = fingerprintOf(manifestFromPrint(print));
  assert.deepEqual(kindsOf(got), kindsOf(print));
  assert.deepEqual(got.desktop.map((r) => r[1]), print.desktop.map(
    (r) => r[1]));
  assert.equal(similarity(got, print), 1);
});

test('colours, words and logo are not in the print', () => {
  const a = manifestFromPrint(floor.prints[sites[0]]);
  assert.deepEqual(fingerprintOf(a), fingerprintOf(reskin(a)));
});

test('a planted re-skin of every floor site is sent back, naming it',
  () => {
    for (const url of sites) {
      const ours = reskin(manifestFromPrint(floor.prints[url]));
      const r = layoutCheck(ours, floor);
      assert.equal(r.back, true, url);
      assert.equal(r.nearest[0].url, url);
      assert.ok(r.nearest[0].similarity >= r.threshold, url);
    }
  });

test('the sections that match are named', () => {
  const p = floor.prints[sites[0]];
  assert.ok(matchingSections(p, p).length > 0);
  assert.match(matchingSections(p, p), /\d+\/\d+/);
});

test('an original layout passes against every floor site', () => {
  const r = layoutCheck(manifestFromPrint(original), floor);
  assert.equal(r.back, false);
  assert.ok(r.nearest[0].similarity < r.threshold,
    `nearest ${r.nearest[0].similarity}`);
});

test('a re-skin that moves a section or two still goes back', () => {
  const p = JSON.parse(JSON.stringify(floor.prints[sites[3]]));
  p.desktop.splice(2, 1);
  p.desktop[1][1] = Math.round(p.desktop[1][1] * 0.8 * 1000) / 1000;
  const r = layoutCheck(manifestFromPrint(p), floor);
  assert.equal(r.back, true);
});

test('the threshold is the floor sites\' largest spread plus the margin',
  () => {
    const cal = JSON.parse(fs.readFileSync(path.join(root,
      CALIBRATION_FILE), 'utf8'));
    const now = calibrate(floor.prints, cal.margin);
    assert.equal(cal.margin, MARGIN);
    assert.equal(cal.largestSimilarity, now.max.similarity);
    assert.equal(cal.threshold, now.threshold);
    assert.equal(cal.siteCount, sites.length);
    assert.equal(cal.pairs, now.pairs);
    assert.match(cal.date, /^\d{4}-\d{2}-\d{2}$/);
    assert.ok(cal.threshold > cal.largestSimilarity);
    assert.ok(cal.siteCount >= 40 && cal.siteCount <= 47);
    assert.ok(fs.existsSync(path.join(root, PRINTS_FILE)));
  });

test('every floor site passes against all the others', () => {
  for (const url of sites) {
    const rest = Object.fromEntries(Object.entries(floor.prints)
      .filter(([u]) => u !== url));
    const r = layoutCheck(manifestFromPrint(floor.prints[url]),
      { prints: rest, calibration: floor.calibration });
    assert.equal(r.back, false, url);
  }
});

const make = m.marketingFloorLayoutVerdict;
const job = { job: 'INT-floor', kind: 'page', subject: 'v1', round: 1,
  sector: 'software', now: () => '2026-12-17T09:00:00.000Z', root };
function planted(print) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'reskin-'));
  const man = reskin(manifestFromPrint(print));
  fs.writeFileSync(path.join(dir, 'manifest.json'), JSON.stringify(man));
  return dir;
}

test('the gate files a back verdict for a re-skin, at no cost', () => {
  const g = layoutGate(make, { ...job, dir: planted(floor.prints[sites[5]]) });
  assert.equal(g.verdict.outcome, 'back');
  assert.equal(g.verdict.costUsd, 0);
  assert.equal(g.verdict.reskin[0].url, sites[5]);
  assert.equal(g.verdict.reskin[0].by, 'layout');
  assert.ok(c.MarketingFloorVerdict.safeParse(g.verdict).success);
});

test('the gate lets an original layout on to the judge, with a note',
  () => {
    const g = layoutGate(make, { ...job, dir: planted(original) });
    assert.equal(g.verdict, undefined);
    assert.match(g.note, /below the threshold/);
  });

test('floor-gate.mjs sends a re-skinned page back before any paid call',
  () => {
    const dir = planted(floor.prints[sites[7]]);
    const man = JSON.parse(fs.readFileSync(path.join(dir,
      'manifest.json'), 'utf8'));
    man.views.forEach((v) => {
      v.pictures = { full: 'p.png', first: 'p.png' };
    });
    fs.writeFileSync(path.join(dir, 'manifest.json'), JSON.stringify(man));
    fs.writeFileSync(path.join(dir, 'p.png'), 'x');
    const out = path.join(dir, 'verdict.json');
    const r = spawnSync('node', ['--import', 'tsx', path.join(root,
      'tools/floor-gate.mjs'), '--kind', 'page', '--job', 'INT-floor',
    '--subject', 'v1', '--sector', 'software', '--round', '1',
    '--ours-dir', dir, '--out', out,
    '--said', 'what I made'], { encoding: 'utf8', cwd: root,
      env: { ...process.env, MF_GEMINI_RELAY: 'http://127.0.0.1:9' } });
    assert.equal(r.status, 3, r.stderr);
    const v = JSON.parse(fs.readFileSync(out, 'utf8'));
    assert.equal(v.outcome, 'back');
    assert.equal(v.costUsd, 0);
    assert.equal(v.judge, 'layout-fingerprint');
    assert.equal(v.reskin[0].url, sites[7]);
    assert.match(r.stdout, /re-skin \(layout\)/);
  });
