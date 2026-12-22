#!/usr/bin/env node
// Our own social order for real, one command at a time. Every word is
// the owner's, recorded through the app's own door. `next` moves the
// job on and SPENDS (model, picture and video calls): it needs --spend.
//   node --import tsx tools/social-order-run.mjs status
//   node --import tsx tools/social-order-run.mjs next --spend
//   node ... approve p1 | comment p1 "words" | script-approve p3
//   node ... script-edit p3 <file with the edited script>
import './lib/ts-load.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { OWN, openOwnOrder } from './lib/social-own-order.mjs';
import { clearWait, openRun, shape } from './lib/social-run.mjs';
const { fileRecords } = await import(
  '../packages/worker-service/src/records.ts');

const root = path.resolve(import.meta.dirname, '..');
const home = process.env.MARKETING_SOCIAL_DIR
  ?? path.join(root, 'jobs', OWN.order);
const [verb = 'status', piece, extra] = process.argv.slice(2);
const ACTS = ['approve', 'comment', 'script-approve', 'script-edit'];
// no money limit before launch, in the owner's words (LEDGER 4ys)
const NO_CAP = { cap: 'none', until: 'order-finished', by: 'owner',
  said: 'dont put limits on cost' };
const usage = (why) => { console.error(why); process.exit(2); };

if (!['status', 'next', ...ACTS].includes(verb)) usage(`unknown: ${verb}`);
if (verb === 'next' && !process.argv.includes('--spend')) {
  usage('next makes paid calls: add --spend');
}
// the model is named by the environment, as on the host
const model = process.env.MARKETING_SOCIAL_MODEL;
if (verb === 'next' && !model) usage('set MARKETING_SOCIAL_MODEL');
if (ACTS.includes(verb) && !piece) usage(`${verb} needs a piece, as p1`);
const text = verb === 'script-edit' && extra
  ? fs.readFileSync(extra, 'utf8') : extra;
if (['comment', 'script-edit'].includes(verb) && !text) {
  usage(`${verb} needs ${verb === 'comment' ? 'words' : 'a file'}`);
}

// two runs at once would each pay for the same piece
if (verb === 'next') {
  const lock = path.join(home, 'work', 'next.lock');
  fs.mkdirSync(path.dirname(lock), { recursive: true });
  try { fs.writeFileSync(lock, `${process.pid}`, { flag: 'wx' }); } catch {
    usage(`another run is already running (delete ${lock} if it died)`);
  }
  process.on('exit', () => fs.rmSync(lock, { force: true }));
}

const records = fileRecords(path.join(home, 'records'));
await openOwnOrder(records);
const run = await openRun({ records, folder: path.join(home, 'work'),
  say: console.log, wiring: { model: model ?? 'not-set',
    capUsd: null, spend: NO_CAP } });
if (ACTS.includes(verb)) {
  await run.act({ piece, kind: verb, ...(text ? { text } : {}) });
}
if (verb === 'next') {
  await clearWait(records);
  for (const x of await run.tick()) console.log(`${x.slot}: ${x.state}`);
}
const rec = await run.state();
if (!rec?.pieces.length) console.log('no piece made yet');
for (const p of rec?.pieces ?? []) {
  console.log(shape(p));
  if (p.scripting?.status === 'open') console.log(p.scripting.text.en);
}
console.log(rec?.delivered ? `delivered; zip under ${home}/work/zips`
  : `files under ${path.join(home, 'work', 'pieces')}`);
