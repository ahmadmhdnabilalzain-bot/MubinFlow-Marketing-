// Live run, LEDGER 4nz, 17 Dec 2026: client zero's real website-concept
// document (lab/client-zero, 13 concepts: 5 approved, 8 rejected) goes
// through the real owner drop and the real store, with no paid call.
//   node --import tsx lab/w-option-keep/run.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { dropConcepts } from '../../tools/drop-concepts.mjs';
import {
  marketingKeepShownOptions, marketingShownByDocument,
  marketingShownOptionsOf,
} from '../../packages/marketing/src/marketing/services/shown-options.ts';
import { marketingMemoryStore }
  from '../../packages/marketing/src/marketing/memory/store.ts';

const here = path.dirname(fileURLToPath(import.meta.url));
const docFile = path.join(here, '../client-zero/tree/clients/C-0001/jobs/'
  + 'C-0001-J001-website/steps/website-concept/v1/document.json');
const doc = JSON.parse(fs.readFileSync(docFile, 'utf8'));
const ORDER = doc.jobNumber;
const CLIENT = doc.client;
const AT = new Date().toISOString();
const out = [];
const say = (s) => { out.push(s); console.log(s); };

const concepts = doc.body.landingConcepts;
say(`document: ${ORDER} ${doc.envelope.artifact} v${doc.envelope.version}`
  + `, ${concepts.length} concepts`);
const shown = marketingShownByDocument('website-concept', doc.body, ORDER);
say(`shown to the owner (not rejected): ${shown.shown.join(', ')}`);

const store = marketingMemoryStore();
const k1 = await marketingKeepShownOptions(store, CLIENT, shown, AT);
say(`kept at submit: ${k1.ok}`);

// The owner drops two of the five, as in tools/drop-concepts.mjs.
const dropIds = ['c5-queue', 'c13-the-loupe'];
const r = dropConcepts(doc, { client: CLIENT, order: ORDER, ids: dropIds,
  reason: 'Live run: dropping two to prove nothing is deleted.', at: AT });
say(`after the drop: ${r.doc.body.landingConcepts.length} concepts `
  + `(${r.doc.body.landingConcepts.filter((c) => c.status === 'dropped')
    .map((c) => c.id).join(', ')} dropped)`);
const k2 = await marketingKeepShownOptions(store, CLIENT, r.shown, AT);
say(`kept at the drop: ${k2.ok} (same set, same time: one record)`);

const got = await marketingShownOptionsOf(store, CLIENT, ORDER);
say(`records kept for ${ORDER}: ${got.records.length}`);
const row = (await store.list(CLIENT, 'shown-options')).records[0];
const rep = await store.replace(CLIENT, 'shown-options', row.record,
  row.version);
const del = await store.remove(CLIENT, 'shown-options', 'x', row.version);
say(`replace refused: ${rep.ok ? 'NO' : rep.code}; remove refused: `
  + `${del.ok ? 'NO' : del.code}`);
const lost = shown.shown.filter((id) => !got.records
  .flatMap((x) => x.shown).includes(id));
say(`options shown and lost from the record: ${lost.length}`);

fs.writeFileSync(path.join(here, 'kept-record.json'),
  JSON.stringify(got.records, null, 2) + '\n');
fs.writeFileSync(path.join(here, 'run-output.txt'), out.join('\n') + '\n');
