// The file of a document that waits for the client. An order names it
// from the repository root, so on a copy of the order that name is the
// real order's file: it is always taken beside the order file instead.
import path from 'node:path';

const inside = (home, file) => !path.relative(home, file)
  .startsWith('..') && !path.isAbsolute(path.relative(home, file));

export function waitFile(orderFile, order, stored) {
  const home = path.dirname(path.resolve(orderFile));
  const direct = path.resolve(String(stored));
  if (inside(home, direct)) return direct;
  const named = /(?:^|\/)jobs\/([^/]+)\/(.+)$/.exec(path.normalize(stored));
  if (named && [order.client, order.orderId].includes(named[1])) {
    const own = path.join(home, named[2]);
    if (inside(home, own)) return own;
  }
  throw new Error(`wait-outside-order: ${stored} is not in the folder of `
    + 'this order');
}
