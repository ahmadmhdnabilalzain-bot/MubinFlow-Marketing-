// A client gets only the watermarked preview before the order is paid and
// the picture approved (LEDGER 4kv); our own site's pictures are exempt.
import './lib/open-hold-for-tests.mjs';
import { receiveEvent } from './payment-event.fixture.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { sendProblems } from './lib/step-loop.mjs';
import { makePreview } from './lib/watermark.mjs';
import { signedIntake } from './lib/intake-testkit.mjs';
import {
  evidenceFile, passRow, passVisualRow,
} from './lib/floor-testkit.mjs';
import { pictureVersion } from './lib/visual-floor.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const tool = path.join(root, 'tools/visual-flow.mjs');
const PIC = path.join(root, 'docs/references/owner-heroes/owner-r1.jpg');
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'vsend-'));
const order = path.join(dir, 'order.json');
const preview = path.join(dir, 'preview.jpg');
const intake = path.join(dir, 'intake.json');
fs.writeFileSync(intake, JSON.stringify(signedIntake()));
fs.writeFileSync(preview, (await makePreview(PIC, 'C-0042-J007')).jpeg);

evidenceFile(dir, ['concept']);
const flow = (...a) => spawnSync('node', [tool, ...a], { encoding: 'utf8' });
const send = (file, ...more) => flow('send', order, file, '--job',
  'C-0042-J007', '--concept', 'c0', ...more);

test('the rule, alone', () => {
  const base = { to: 'client', marked: false, ownSite: false,
    paid: false, approved: false };
  assert.equal(sendProblems(base).length, 3);
  assert.equal(sendProblems({ ...base, paid: true }).length, 2);
  assert.deepEqual(sendProblems({ ...base, paid: true, approved: true }), []);
  assert.deepEqual(sendProblems({ ...base, marked: true }), []);
  assert.deepEqual(sendProblems({ ...base, ownSite: true }), []);
  assert.deepEqual(sendProblems({ ...base, to: 'agency' }), []);
});

test('the flow refuses a clean original before paid and approved', () => {
  flow('init', order, '--signed', 'brand-guidelines', '--intake', intake);
  const o = JSON.parse(fs.readFileSync(order, 'utf8'));
  o.floor = [passRow('pictures', 'c0')];
  o.visualFloor = [passVisualRow('concept', 'c0', pictureVersion(PIC)),
    passVisualRow('concept', 'c0', pictureVersion(preview))];
  fs.writeFileSync(order, JSON.stringify(o));
  const r = send(PIC);
  assert.equal(r.status, 1);
  assert.match(r.stdout, /REFUSED send: a clean original/);
  assert.match(r.stdout, /not paid/);
  assert.match(r.stdout, /not approved/);
});

test('the preview goes to the client at any time', () => {
  const r = send(preview);
  assert.equal(r.status, 0, r.stdout + r.stderr);
  assert.match(r.stdout, /SENT preview.jpg to client \(preview\)/);
});

test('a preview of another job is not this job\'s preview', () => {
  const r = flow('send', order, preview, '--job', 'C-0042-J999');
  assert.equal(r.status, 1);
});

test('our own site\'s pictures are exempt', () => {
  const r = send(PIC, '--own-site', 'yes');
  assert.match(r.stdout, /SENT owner-r1.jpg to client \(original\)/);
});

test('paid and approved, the original is released', () => {
  receiveEvent(order);
  assert.equal(send(PIC).status, 1, 'paid alone is not enough');
  const o = JSON.parse(fs.readFileSync(order, 'utf8'));
  o.signed.push('website-concept-pictures');
  fs.writeFileSync(order, JSON.stringify(o));
  assert.equal(send(PIC).status, 1, 'our own sign-off is not the yes');
  o.records = [...(o.records ?? []), { artifact: 'website-concept-pictures',
    role: 'client', kind: 'sign-off', verdict: 'approved' }];
  fs.writeFileSync(order, JSON.stringify(o));
  const r = send(PIC);
  assert.match(r.stdout, /SENT owner-r1.jpg to client \(original\)/);
});
