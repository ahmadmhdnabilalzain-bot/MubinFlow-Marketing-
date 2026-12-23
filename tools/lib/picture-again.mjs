// "You can ask for another picture": a change request that names a
// picture, on a site with a part made without one, makes that part and
// what is built on it again. The order's own steps then run it, review
// it and put it to the client once more. No person is needed.
import { readOrder } from './card-record.mjs';
import { writeOrderFile } from './hand-edit.mjs';
import { JUDGED_STEPS } from './judge-seat.mjs';

const ASKS = /\b(picture|photo|photograph|image)s?\b|صور/i;
const REBUILT = [...JUDGED_STEPS, 'website-build', 'build-match'];
const OWN = ['make', 'sign-off'];

const composedFrom = (order) => REBUILT.findIndex((step) =>
  (order.records ?? []).findLast((r) => r.artifact === step
    && r.kind === 'make')?.composed === true);

const without = (map, gone) => Object.fromEntries(Object.entries(map ?? {})
  .filter(([k]) => !gone.includes(k)));

/** The order with `gone` to be made again; what they held is kept. */
function reopened(order, gone) {
  const old = (r) => gone.includes(r.artifact) && OWN.includes(r.kind);
  const { approved: _a, ...rest } = order;
  return { ...rest,
    records: order.records.filter((r) => !old(r)),
    superseded: [...(order.superseded ?? []),
      ...order.records.filter(old)],
    signed: (order.signed ?? []).filter((a) => !gone.includes(a)),
    modelsTried: without(order.modelsTried, gone),
    outages: without(order.outages, gone),
    remakeTried: (order.remakeTried ?? []).filter((a) => !gone.includes(a)),
    waits: without(order.waits, gone) };
}

/** `asks`: the client's change requests `{ round, request }`. Each is
 * answered once. True when the order was opened again. A live site is
 * left as it is. */
export function takePictureAsks(file, asks) {
  const order = readOrder(file);
  const had = order.pictureAsks ?? [];
  const news = asks.filter((a) => ASKS.test(a.request ?? '')
    && !had.includes(a.round));
  const from = composedFrom(order);
  if (!news.length || from < 0 || order.live) return false;
  writeOrderFile(file, { ...reopened(order, REBUILT.slice(from)),
    pictureAsks: [...had, ...news.map((a) => a.round)] });
  return true;
}
