#!/usr/bin/env node
// The owner said no to an order's set: run once, by hand, before the next
// set is made. Its answers and pieces are moved aside, never deleted, and
// its words are refused for that client from then on.
//   node tools/social-refuse-set.mjs <client> <order> <base> <jobsRoot>
import path from 'node:path';
import { asClient, keyNow } from './lib/social-folder-owner.mjs';
import { jobDir } from './lib/social-pictures.mjs';
import { refuseSet } from './lib/social-refused-sets.mjs';

const [client, order, base, jobsRoot] = process.argv.slice(2);
if (!jobsRoot) {
  console.error('social-refuse-set <client> <order> <base> <jobsRoot>');
  process.exit(2);
}
asClient(jobsRoot, client, order, () => refuseSet({
  base: path.resolve(base), client, order,
  jobFolder: jobDir(jobsRoot, `INT-social-${keyNow(order).toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')}`) }));
console.log(`refused: ${client}/${order}`);
