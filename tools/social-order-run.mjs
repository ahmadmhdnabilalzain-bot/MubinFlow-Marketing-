#!/usr/bin/env node
// A social order for real, one command at a time, from its order folder.
// Every answer is the owner's, recorded through the app's own door. `next`
// moves the job on and SPENDS (model, picture and video calls): it needs
// --spend.
//   node --import tsx tools/social-order-run.mjs --order <folder> status
//   node ... --order <folder> next --spend
//   node ... approve p1 | comment p1 "words" | script-approve p3
//   node ... words p1 --spend   (the change in words only, no picture)
//   node ... words p1 --review <file> --spend   (a review;
//     with --new-ideas too; --only 2,3 mends those slides)
//   node ... read p1 --spend    (the buyer's reading of the kept words)
//   node ... direct p1 --review <file> --spend   (new scenes, monitors and
//     the carried line to a review; every word stays; --base <take id>
//     mends that kept take)
//   node ... lock p1 --take <id> --spend   (that very take is the cover,
//     cropped, and its main person the cast person of the piece)
//   node ... say p1 --words <json>   (words set exactly, free)
//   node ... redraw p1   (free: the kept design through our renderer)
//   node ... script-edit p3 <file with the edited script>
import 'tsx';
import { lockRun } from './lib/run-lock.mjs';
import './lib/ts-load.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { fileAccepted, orderPictures, restoreAccepted } from
  './lib/picture-file.mjs';
import { folderArg, openFolderOrder, socialOf } from
  './lib/social-order-folder.mjs';
import { clearWait, openRun, shape } from './lib/social-run.mjs';
const { fileRecords } = await import(
  '../packages/worker-service/src/records.ts');

const root = path.resolve(import.meta.dirname, '..');
const args = process.argv.slice(2);
const usage = (why) => { console.error(why); process.exit(2); };
// the order folder and the owner's language answer (5bf) are taken out
// before the words of the command are read
const named = args.indexOf('--order');
let from, order;
try {
  from = folderArg(named < 0 ? undefined : args.splice(named, 2)[1],
    'social-order-run');
  order = socialOf(from);
} catch (e) { usage(e.message); }
const home = process.env.MARKETING_SOCIAL_DIR
  ?? path.join(root, 'jobs', order.id);
const at = args.indexOf('--languages');
const languages = at < 0 ? undefined
  : args.splice(at, 2)[1]?.split(',');
const [verb = 'status', piece, extra] = args;
const ACTS = ['approve', 'comment', 'script-approve', 'script-edit'];
// no money limit before launch, in the owner's words (LEDGER 4ys)
const NO_CAP = { cap: 'none', until: 'order-finished', by: 'owner',
  said: 'dont put limits on cost' };
const noneAsked = async () => {
  throw new Error('a redraw is free: this piece needs its own run');
};

if (!['status', 'next', 'words', 'read', 'redraw', 'direct', 'lock',
  'say', ...ACTS]
  .includes(verb)) {
  usage(`unknown: ${verb}`);
}
const PAID = ['next', 'words', 'read', 'direct', 'lock'];
if (PAID.includes(verb) && !process.argv.includes('--spend')) {
  usage(`${verb} makes paid calls: add --spend`);
}
if ([...ACTS, 'words', 'read', 'redraw', 'direct', 'lock', 'say'].includes(verb)
  && !piece) {
  usage(`${verb} needs a piece, as p1`);
}
const text = verb === 'script-edit' && extra
  ? fs.readFileSync(extra, 'utf8') : extra;
if (['comment', 'script-edit'].includes(verb) && !text) {
  usage(`${verb} needs ${verb === 'comment' ? 'words' : 'a file'}`);
}

if (verb === 'next') {
  const lock = path.join(home, 'work', 'next.lock');
  if (!lockRun(lock)) usage(`another run is already running (${lock})`);
}

// accepted pictures are read back from the store and filed into it
const kept = await orderPictures(home);
await restoreAccepted(kept);
const records = fileRecords(path.join(home, 'records'));
await openFolderOrder(records, from, languages);
const run = await openRun({ records, from, client: order.client,
  id: order.id, folder: path.join(home, 'work'),
  say: console.log, wiring: { capUsd: null, spend: NO_CAP,
    // a redraw may not ask, or pay, anyone
    ...(verb === 'redraw' ? { designer: noneAsked, pictures: noneAsked,
      seeScreens: noneAsked,
      peopleDoor: { make: noneAsked, edit: noneAsked } } : {}) } });
if (verb === 'words') {
  const at = process.argv.indexOf('--review');
  const argc = process.argv.length;
  const w = await run.draft(piece,
    at > 0 ? fs.readFileSync(process.argv[at + 1], 'utf8') : '',
    process.argv.includes('--new-ideas'),
    process.argv[process.argv.indexOf('--cover') + 1 || argc] ?? '',
    (process.argv[process.argv.indexOf('--only') + 1 || argc] ?? '')
      .split(',').filter(Boolean).map(Number));
  console.log(JSON.stringify({ campaign: w.campaign, picture: w.picture,
    design: w.design, caption: w.caption, left: w.left }, null, 1));
}
if (verb === 'say') {
  const file = process.argv[process.argv.indexOf('--words') + 1];
  const w = await run.say(piece, JSON.parse(fs.readFileSync(file, 'utf8')));
  console.log(JSON.stringify({ design: w.design }));
}
if (verb === 'lock') {
  const take = process.argv[process.argv.indexOf('--take') + 1];
  const w = await run.lock(piece, take);
  console.log(JSON.stringify({ lock: w.design.lock }));
}
if (verb === 'direct') {
  const at = process.argv.indexOf('--review');
  if (at < 0) usage('direct needs --review <file>');
  const w = await run.direct(piece,
    fs.readFileSync(process.argv[at + 1], 'utf8'),
    // a kept take whose composition is to be mended
    process.argv[process.argv.indexOf('--base') + 1
      || process.argv.length]);
  console.log(JSON.stringify({ picture: w.picture, design: w.design },
    null, 1));
}
if (verb === 'read') console.log(JSON.stringify(await run.read(piece)));
if (verb === 'redraw') {
  console.log((await run.redraw(piece)).files.join(' '));
}
if (ACTS.includes(verb)) {
  await run.act({ piece, kind: verb, ...(text ? { text } : {}) });
}
if (verb === 'next') {
  await clearWait(records, order.client, order.id);
  try {
    for (const x of await run.tick()) console.log(`${x.slot}: ${x.state}`);
  } finally { await fileAccepted(kept); }
}
if (verb === 'words') await fileAccepted(kept);
const rec = await run.state();
if (!rec?.pieces.length) console.log('no piece made yet');
for (const p of rec?.pieces ?? []) {
  console.log(shape(p));
  if (p.scripting?.status === 'open') console.log(p.scripting.text.en);
}
console.log(rec?.delivered ? `delivered; zip under ${home}/work/zips`
  : `files under ${path.join(home, 'work', 'pieces')}`);
