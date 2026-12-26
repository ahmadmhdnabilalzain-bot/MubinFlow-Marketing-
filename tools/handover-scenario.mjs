// A dry walk of a made-up client's website order to its hand-over: the
// real flow state, approval and delivery code, no paid call. The makers
// (concepts, pictures, build) are stand-ins written by this file, and
// the delivery is caught here instead of being sent.
// Run: node --import tsx tools/handover-scenario.mjs
import 'tsx';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { launchPrint } from './lib/launch-print.mjs';
import { takeClientActs } from './lib/pick-lock.mjs';
import { stateOf } from './lib/website-state.mjs';

const host = (p) => import(new URL(`../packages/${p}`, import.meta.url)
  .href);
const { deliverDue, loadTools } = await host(
  'host-prod/src/runner-orders.ts');
const { marketingMemoryStore } = await host(
  'marketing/src/marketing/index.ts');

const root = fs.mkdtempSync(path.join(os.tmpdir(), 'handover-'));
const dir = path.join(root, 'demo-bakery');
const file = path.join(dir, 'order.json');
const builds = path.join(root, 'sites');
fs.mkdirSync(path.join(dir, 'build'), { recursive: true });
fs.mkdirSync(builds);
const read = () => JSON.parse(fs.readFileSync(file, 'utf8'));
const write = (more) => fs.writeFileSync(file, JSON.stringify(
  { ...(fs.existsSync(file) ? read() : {}), ...more }, null, 2));
const say = (what) => {
  const at = stateOf(read(), file);
  console.log(`${what}\n    step: ${at.step}; ahead: ${
    (at.ahead ?? []).join(', ') || 'nothing'}`);
};

write({ orderId: 'DEMO-1', jobNumber: 'MF-DEMO-1', client: 'demo-bakery',
  signed: [], records: [] });
say('1 a new order');
write({ brand: { kind: 'own' }, intake: { at: '2026-12-24T08:00:00Z' },
  signed: ['client-brief'],
  readBack: { at: '2026-12-24T09:00:00Z' } });
say('2 intake and brief in (stand-in)');
write({ payments: [{ order: 'DEMO-1', paid: true }] });
say('3 the payment recorded (stand-in for the Stripe event)');
fs.writeFileSync(path.join(dir, 'build', 'index.html'),
  '<!doctype html><html lang="en"><title>Demo Bakery</title>'
  + '<h1>Demo Bakery</h1></html>');
write({ signed: ['client-brief', 'website-build'], records: [{
  artifact: 'website-build', buildDir: 'build',
  finished: '2026-12-24T10:00:00Z' }] });
say('4 the site built (stand-in folder)');
const shown = launchPrint(read(), file);
takeClientActs(file, { approval: { approvedBy: { name: 'Demo owner' },
  at: '2026-12-24T11:00:00Z', version: 1,
  fingerprint: shown.fingerprint } });
say('5 approved by the client (real approval code)');

const sent = [], told = [], kv = new Set();
const tools = await loadTools();
// bookings and shop links read the app's address; nothing is called
const h = { config: { app: { origin: 'https://app.example' } }, time: { iso:
  () => '2026-12-24T12:00:00Z' },
  db: { query: async (q, p) => {
    if (q.startsWith('select')) return { rows: kv.has(p[0]) ? [1] : [] };
    kv.add(p[0]);
    return { rows: [1] };
  } },
  ports: { store: marketingMemoryStore(), notify: { put: async (c, m) =>
    told.push(m) } } };
h.ports.store.operatorViewClientIds = async () => ({ ok: true,
  clients: ['demo-bakery'] });
const d = { tools, builds, files: () => ({ 'MF-DEMO-1': file }),
  deliver: async (z) => {
    sent.push(z);
    return { ok: true };
  } };
console.log(`6 delivery (real code): jobs sent: ${
  JSON.stringify(await deliverDue(h, d))}`);
console.log(`    files in the zip: ${sent[0]?.files.map((f) => f.path)
  .join(', ')}`);
console.log(`    told to the team: ${told.length}`);
say('7 after the hand-over');
console.log(`    a second delivery run sends: ${
  JSON.stringify(await deliverDue(h, d))}`);
console.log(`    delivered on the order: ${read().delivered?.at}`);
fs.rmSync(root, { recursive: true, force: true });
