// Where a paper an order names lies. One resolver for the check and for
// every reader, so both take the same file, and the same order gives the
// same answer wherever the command is started:
// - an absolute name is that file;
// - a bare name (no folder in it) is only the file beside the order file;
// - a name with a folder is taken from the repository root, else beside
//   the order file; two different files under it are no answer.
// The working folder is never looked in.
import { AsyncLocalStorage } from 'node:async_hooks';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('../..', import.meta.url));
/** An order's folder rides on it: copied with it, never written out. */
const HOME = Symbol.for('mf.order.folder');

/** The file of the order a run is about (sector-bar-door withOrderFile). */
export const orderFiles = new AsyncLocalStorage();
export const orderFileInHand = () => orderFiles.getStore()
  ?? process.env.MF_ORDER_FILE;

/** `order`, known to be filed at `file`. */
export function homedOrder(order, file) {
  if (order && typeof order === 'object') {
    order[HOME] = path.dirname(path.resolve(file));
  }
  return order;
}

const homeOf = (order) => order?.[HOME]
  ?? (orderFileInHand() && path.dirname(path.resolve(orderFileInHand())));

const differ = (a, b) => {
  try {
    return !fs.readFileSync(a).equals(fs.readFileSync(b));
  } catch {
    return true;
  }
};

/** `{ path }`, or `{ why }` where no one file answers to the name. */
export function paperAt(name, home) {
  if (path.isAbsolute(name)) return { path: name };
  const beside = home ? path.resolve(home, name) : undefined;
  if (path.dirname(name) === '.') {
    return beside ? { path: beside }
      : { why: 'it names no folder, and the order\'s folder is not known' };
  }
  const root = path.resolve(ROOT, name);
  const there = (f) => f !== undefined && fs.existsSync(f);
  if (there(root) && there(beside) && root !== beside && differ(root, beside)) {
    return { why: 'two different files bear this name' };
  }
  return { path: !there(root) && there(beside) ? beside : root };
}

/** The file a reader of `order` opens for `name`; throws where none. */
export function paperPath(order, name) {
  const got = paperAt(String(name), homeOf(order));
  if (got.why === undefined) return got.path;
  throw Object.assign(new Error(`unreadable: ${name} cannot be read (${
    got.why})`), { unprepared: true });
}
