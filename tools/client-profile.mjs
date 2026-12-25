// The client's profile from the command line (LEDGER 4zq).
//   node --import tsx tools/client-profile.mjs add <folder> <client>
//     <file-or-link> [--product name]
//   node --import tsx tools/client-profile.mjs show <folder> <client>
//     [--product name]
//   node --import tsx tools/client-profile.mjs check <profile.json>...
// <folder> is the service folder; `add` reads the whole document and
// makes its fact sheet (two seats, spend recorded).
import 'tsx';
import fs from 'node:fs';
import path from 'node:path';
import {
  MarketingDossier,
} from '../packages/contract/src/marketing-dossier.ts';
import {
  marketingDossierUncovered,
} from '../packages/contract/src/marketing-dossier-ops.ts';
import { giveFacts } from './lib/client-dossier.mjs';

const flag = (argv, name) => {
  const i = argv.indexOf(name);
  return i < 0 ? undefined : argv.splice(i, 2)[1];
};

// where the profile says a document came from; no model service
const ORIGIN = 'command-line';

async function add(records, client, what, product) {
  const { readFileText, readLinkText, sheetAsk } = await import(
    './lib/document-read.mjs');
  const { fileDocument } = await import('./lib/document-sheet.mjs');
  const { withUsage } = await import('./lib/usage.mjs');
  const d = /^https?:/.test(what) ? readLinkText(what)
    : await readFileText(what);
  return withUsage({ job: `INT-profile-${client}`, step: 'fact-sheet',
    role: 'client-onboarding', service: 'website', preBrief: true },
  () => fileDocument(records,
    client, { ...d, service: ORIGIN, product }, { ask: sheetAsk }));
}

/** The faults of profile files: a document no sheet covers. */
export function profileFileFaults(files) {
  return files.flatMap((f) => marketingDossierUncovered(
    MarketingDossier.parse(JSON.parse(fs.readFileSync(f, 'utf8')))));
}

export async function main(argv) {
  const args = [...argv];
  const product = flag(args, '--product');
  const [act, ...rest] = args;
  if (act === 'check') {
    const faults = profileFileFaults(rest);
    faults.forEach((f) => console.error(f));
    return faults.length ? 1 : 0;
  }
  const [folder, client, what] = rest;
  const { fileRecords } = await import(
    '../packages/worker-service/src/records.ts');
  const records = fileRecords(path.join(folder, 'service'));
  if (act === 'add') {
    const r = await add(records, client, what, product);
    console.log(JSON.stringify({ document: r.document,
      added: r.added.length, foundByCheck: r.lost }, null, 2));
    return r.document.sheet ? 0 : 1;
  }
  console.log((await giveFacts(records, client, { product })).block);
  return 0;
}

if (process.argv[1] === import.meta.filename) {
  process.exitCode = await main(process.argv.slice(2));
}
