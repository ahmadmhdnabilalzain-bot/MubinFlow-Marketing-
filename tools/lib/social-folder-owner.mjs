// Job and brief folders by client and order. The first client of an order
// id keeps the folder named by the id alone, so old folders are still
// found; another client with the same id gets a folder of their own.
// Inside a client's call `keyNow(order)` is the name to file under.
import { AsyncLocalStorage } from 'node:async_hooks';
import fs from 'node:fs';
import path from 'node:path';

const now = new AsyncLocalStorage();

/** True when `dir` is this client's, claiming it if nobody has. */
function claim(dir, client) {
  const file = path.join(dir, 'order-file', 'client');
  fs.mkdirSync(path.dirname(file), { recursive: true });
  try { fs.writeFileSync(file, String(client), { flag: 'wx' }); } catch (e) {
    if (e.code !== 'EEXIST') throw e;
    return fs.readFileSync(file, 'utf8') === String(client);
  }
  return true;
}

const slug = (s) => String(s).toLowerCase().replace(/[^a-z0-9]+/g, '-');

/** The name `client`'s order is filed under. */
export function folderKey(jobsRoot, client, order) {
  if (claim(path.join(jobsRoot, order), client)) return order;
  const own = `${slug(client)}--${order}`;
  if (claim(path.join(jobsRoot, own), client)) return own;
  throw new Error(`the folder ${own} belongs to another client`);
}

/** Runs `fn` with the order filed under the client's own name. */
export const asClient = (jobsRoot, client, order, fn) => now.run(
  { order, key: folderKey(jobsRoot, client, order) }, fn);

export const keyNow = (order) => {
  const held = now.getStore();
  return held?.order === order ? held.key : order;
};

/** Claims a job folder: two clients may never share one. */
export function claimJob(dir, client) {
  if (!claim(dir, client)) throw new Error(`the folder ${
    path.basename(dir)} belongs to another client`);
}
