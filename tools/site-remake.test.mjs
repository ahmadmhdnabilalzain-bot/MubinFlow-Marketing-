// A document waiting for the client is remade, as our own act, when the
// code that fills it would now say otherwise; a client's words reach
// the writer after the code rebuild and are answered.
import { FROZEN } from './lib/website-order.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { codeChanged } from './lib/site-code-rows.mjs';
import { factsOf } from './lib/site-facts.mjs';
import { websiteBrief } from './lib/site-brief-doc.mjs';
import { clientWords } from './lib/site-client-words.mjs';
import { conceptOf } from './lib/website-makers.mjs';
import { asksOf, staleFile } from './lib/site-remake.mjs';
import { revised } from './lib/site-revise.mjs';
import { measurementPlan } from './lib/site-plan-doc.mjs';
import { beforeProjects } from './lib/before-projects.mjs';

const read = (f) => JSON.parse(fs.readFileSync(f, 'utf8'));
// the V2 brief and its plan are of the two-product order
const order = () => beforeProjects(
  read(`${FROZEN}/order.json`));
const V2 = read('lab/w-site-docs/test/website-brief-v2.json');
const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'remake-'));
const changed = (body) => codeChanged('website-brief', factsOf(order()),
  conceptOf(order()), body);

test('the real v2 no longer matches its corrected source', () => {
  assert.equal(changed(V2.body), true);
});

test('a brief just built matches, whatever the writer wrote', async () => {
  const seat = async ({ task }) => JSON.stringify({
    text: `${task.split('\n').at(-1).slice(0, 120)}.` });
  const built = await websiteBrief(order(), factsOf(order()),
    { seat, cacheDir: tmp() });
  const { body } = clientWords(built.document);
  assert.equal(changed(body), false);
  body.pages[0].purpose = 'Other words.';
  assert.equal(changed(body), false);
  body.pages[0].sections = ['Something else'];
  assert.equal(changed(body), true);
});

test('the waiting file is named only when it is stale', async () => {
  const seat = async ({ task }) => JSON.stringify({
    text: `${task.split('\n').at(-1).slice(0, 120)}.` });
  const fresh = await websiteBrief(order(), factsOf(order()),
    { seat, cacheDir: tmp() });
  const dir = tmp();
  const o = { ...order(), awaiting: [] };
  const file = path.join(dir, 'order.json');
  const doc = path.join(dir, 'website-brief.json');
  fs.writeFileSync(doc, JSON.stringify(V2));
  const wait = { artifact: 'website-brief', version: 2, doc };
  assert.equal(staleFile(file, o, wait), doc);
  fs.writeFileSync(doc, JSON.stringify(fresh.document));
  assert.equal(staleFile(file, o, wait), null);
});

test('the client\'s words are answered on the new version', async () => {
  const before = { version: 2, ledger: [], openItems: [
    { item: 'The client asks: Say Dubai first', owner: 'account-manager' }] };
  assert.deepEqual(asksOf(before), ['Say Dubai first']);
  const seat = async () => JSON.stringify({ answers: [{ point: 'client-1',
    done: 'Not changed: the signed facts give no such order.' }] });
  const { document } = await revised({ seat, cacheDir: tmp() }, {}, before,
    { document: { envelope: { artifact: 'website-brief', openItems: [] },
      body: {} } });
  assert.equal(document.envelope.version, 3);
  assert.deepEqual(document.envelope.answers, []);
  assert.match(document.envelope.openItems[0].item,
    /^Our answer to "The client asks: Say Dubai first": Not changed/);
});

test('a plan built now matches; a changed choice does not', async () => {
  const f = factsOf(order());
  const seat = async () => { throw new Error('no seat is needed'); };
  const { body } = (await measurementPlan(order(), f,
    { seat, cacheDir: tmp() })).document;
  const stale = (b) => codeChanged('measurement-plan', f, null, b);
  assert.equal(stale(body), false);
  body.buildList.pop();
  assert.equal(stale(body), true);
});
