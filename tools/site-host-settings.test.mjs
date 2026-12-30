// A setting the owner has given lives on the host: the order says its
// name, its use and when it was given, never its value; the documents
// then ask the client for nothing.
import { FROZEN } from './lib/website-order.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { hostOf } from './lib/host-settings.mjs';
import { factsOf } from './lib/site-facts.mjs';
import { websiteBrief } from './lib/site-brief-doc.mjs';
import { measurementPlan } from './lib/site-plan-doc.mjs';
import { actionsOn, destinationOf } from './lib/site-cta.mjs';
import { plantedDir, plantScreens }
  from './lib/planted-screens.mjs';

const ROWS = [
  { setting: 'SITE_FORM_INBOX', for: 'contact-inbox', given: true,
    on: '2026-12-21', ledger: '4xg' },
  { setting: 'SITE_APP_URL', for: 'client-app', given: true,
    on: '2026-12-21', ledger: '4xh' }];

/** The order as filed, with or without the fact (memory only). */
const order = (hostSettings) => ({ ...plantScreens(JSON.parse(
  fs.readFileSync(`${FROZEN}/order.json`, 'utf8'))),
hostSettings });
const ctx = () => ({ cacheDir: fs.mkdtempSync(path.join(os.tmpdir(), 'h-')),
  seat: async ({ task }) => JSON.stringify({
    text: `${task.split('\n').at(-1).slice(0, 100)}.` }) });
const made = async (o, build) => (await build(o, factsOf(o), ctx()))
  .document;
const open = (doc) => doc.envelope.openItems.map((x) => x.item).join('\n');

test('a value, an unknown use or a bad name is refused', () => {
  const [, row] = ROWS;
  assert.equal(hostOf({ hostSettings: [row] }).app.setting, 'SITE_APP_URL');
  for (const bad of [{ value: 'x' }, { for: 'other' }, { setting: 'a b' },
    { on: 'yesterday' }]) {
    assert.ok(hostOf({ hostSettings: [{ ...row, ...bad }] }).problems.length,
      JSON.stringify(bad));
  }
  assert.equal(hostOf({ hostSettings: [{ ...row, given: false }] }).app,
    undefined);
});

test('given: the brief and plan ask for neither, and say so', async () => {
  const brief = await made(order(ROWS), websiteBrief);
  assert.doesNotMatch(open(brief), /inbox address|app address/i);
  assert.match(brief.body.limits.tech, /inbox[^\n]*given; set on the host/i);
  assert.match(brief.body.limits.tech, /app[^\n]*given; set on the host/i);
  const hand = JSON.stringify(brief.envelope.handOff);
  assert.match(hand, /SITE_FORM_INBOX/);
  assert.match(hand, /SITE_APP_URL/);
  assert.match(open(brief), /Default language/);
  const plan = await made(order(ROWS), measurementPlan);
  assert.doesNotMatch(open(plan), /inbox address|app address/i);
  assert.match(JSON.stringify(plan.body.dataSources), /set on the host/);
});

test('no client document names a setting in its body', async () => {
  for (const make of [websiteBrief, measurementPlan]) {
    const doc = await made(order(ROWS), make);
    assert.doesNotMatch(JSON.stringify(doc.body), /SITE_[A-Z]+/);
  }
});

test('not given: today\'s open items stay', async () => {
  const brief = await made(order(undefined), websiteBrief);
  assert.match(open(brief), /client app address is not yet given/);
  assert.match(open(brief), /inbox address[^\n]*not yet given/);
});

test('the Start button says the address is given, not where', () => {
  const f = factsOf(order(ROWS));
  const app = f.products.find((p) => p.kind === 'app');
  assert.match(destinationOf(app, f.host), /client-app: given/);
  assert.match(destinationOf(app), /not yet given/);
  assert.ok(actionsOn('home', f).includes(app));
});

test('the client reads no folder path; the builder does', async () => {
  const brief = await made(order(ROWS), websiteBrief);
  const proof = JSON.stringify(brief.body.audienceAndProof.proof);
  assert.doesNotMatch(proof, /docs\/|web-developer captures/);
  // the count is that of the order's own files, which grow as screens
  // are retaken: never a number written here
  const taken = order(ROWS).screenAssets
    .filter((a) => a.product === 'MubinFlow - Marketing')
    .map((a) => a.file);
  assert.doesNotMatch(proof, /\.planted/);
  assert.match(proof, new RegExp(`${new Set(taken).size} screen captures `
    + 'made by the agency on 2026-12-21'));
  assert.ok(JSON.stringify(brief.envelope.handOff).includes(plantedDir()));
});

test('both audience needs are the visitor\'s', async () => {
  const needs = (await made(order(ROWS), websiteBrief)).body
    .audienceAndProof.audiences.map((a) => a.need);
  assert.match(needs[0], /See in seconds .*reach it in one step/);
  assert.match(needs[1], /^Judge how it serves their staff and clients/);
});
