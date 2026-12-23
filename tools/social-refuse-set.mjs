#!/usr/bin/env node
// The owner said no to an order's set: run once, by hand, before the next
// set is made. The order is closed in the service's records, so nothing
// more of it is approved or sent; then its answers and pieces are moved
// aside, never deleted, and its words are refused for that client.
//   node --import tsx tools/social-refuse-set.mjs \
//     <client> <order> <base> <jobsRoot> <records-folder>
import './lib/ts-load.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { asClient, keyNow } from './lib/social-folder-owner.mjs';
import { jobDir } from './lib/social-pictures.mjs';
import { refuseSet } from './lib/social-refused-sets.mjs';
const at = (f) => import(`../packages/worker-service/src/${f}.ts`);
const { fileRecords } = await at('records');
const { closeSocialOrder, SOCIAL_ORDER } = await at('social-order-close');

const [client, order, base, jobsRoot, folder] = process.argv.slice(2);
const stop = (why, code = 1) => {
  console.error(why);
  process.exit(code);
};
if (!folder) stop('social-refuse-set <client> <order> <base> <jobsRoot> '
  + '<records-folder>', 2);
const records = fileRecords(path.resolve(folder));
if (!await records.get(SOCIAL_ORDER, `${client}/${order}`)) stop(
  `nothing refused: no record of order ${order} for ${client}`);
const made = path.join(path.resolve(base), 'pieces', client, order);
if (!fs.existsSync(made) || !fs.readdirSync(made).some((f) =>
  /^p\d+(\.held)?\.json$/.test(f))) stop(
  `nothing refused: no piece of ${client}/${order} under ${base}`);
await closeSocialOrder(records, client, order, new Date().toISOString());
asClient(jobsRoot, client, order, () => refuseSet({
  base: path.resolve(base), client, order,
  jobFolder: jobDir(jobsRoot, `INT-social-${keyNow(order).toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')}`) }));
console.log(`refused: ${client}/${order}`);
