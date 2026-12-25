#!/usr/bin/env node
// Opens our own social order (three named pieces, one at a time) from the
// signed documents. Spends nothing and makes nothing.
//   node --import tsx tools/social-order-open.mjs [records-folder]
import path from 'node:path';
import { OWN, openOwnOrder } from './lib/social-own-order.mjs';
const { fileRecords } = await import(
  '../packages/worker-service/src/records.ts');

const root = path.resolve(import.meta.dirname, '..');
const dir = process.argv[2]
  ?? path.join(root, 'jobs', OWN.order, 'records');
const records = fileRecords(dir);
// the owner's language answer is given on the command line (5bf)
const asked = process.argv.indexOf('--languages');
await openOwnOrder(records, asked < 0 ? undefined
  : process.argv[asked + 1].split(','));
const facts = await records.get('social-facts',
  `${OWN.client}/${OWN.order}`);
console.log(`order ${OWN.order}: ${Object.keys(facts.perPeriod).join(', ')}`
  + `; one at a time; goal "${facts.brief.goals}"; no payment owed`);
console.log(`records: ${path.relative(root, dir)}`);
