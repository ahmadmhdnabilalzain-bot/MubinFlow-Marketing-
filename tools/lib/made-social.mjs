// The made order as a social order: the same invented company, with a
// social set, its positioning, two plain wordmarks and its screens. Each
// test takes its own copy.
import './ts-load.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { madeOrder } from './made-order.mjs';
import { openFolderOrder } from './social-order-folder.mjs';

const line = (say) => ({ say, source: 'the client, in the chat' });
export const POSITIONING = {
  buyer: line('The owner of a UAE shop or clinic'),
  today: [line('Stock, bookings, payroll and many more sit in separate '
    + 'files that are not linked')],
  cost: [line('A booking is missed and an order is late')],
  difference: [line('One system for stock and bookings, built for shops '
    + 'and clinics')],
  notYet: [line('Never say the customer app is on an app store today'),
    line('Say "many shops": never a number, never a named rival'),
    line('The clients get their own app: never say portal')],
};

const svg = (fill) => '<svg xmlns="http://www.w3.org/2000/svg" '
  + `viewBox="0 0 200 40"><text x="0" y="30" fill="${fill}">Nakhla`
  + '</text></svg>\n';

/** A copy of the made order with its social set on it; `social` changes
 * the set, `order` other parts of the order. */
export function madeSocialOrder(top, social = {}, patch = {}) {
  const made = madeOrder(top);
  const order = JSON.parse(fs.readFileSync(made.file, 'utf8'));
  const mark = (name, fill) => {
    const file = path.join(made.dir, `wordmark-${name}.svg`);
    fs.writeFileSync(file, svg(fill));
    return file;
  };
  order.positioning = { ...order.positioning, brand: POSITIONING };
  order.social = { package: 'social-package-1', oneByOne: true,
    wordmark: { onDark: mark('paper', '#F3EEE2'),
      onLight: mark('ink', '#12302A') }, ...social };
  Object.assign(order, patch);
  fs.writeFileSync(made.file, `${JSON.stringify(order, null, 2)}\n`);
  return { ...made, order, client: order.client, id: order.orderId,
    key: `${order.client}/${order.orderId}` };
}

/** The made social order opened in `records` and paid by a stand-in
 * event, so its job may run on stand-ins. */
export async function openMadeSocial(records, languages, social) {
  const made = madeSocialOrder(undefined, social);
  await openFolderOrder(records, made.dir, languages);
  const { markSocialPaid } = await import(
    '../../packages/worker-service/src/social-order-store.ts');
  const { testPayment } = await import('./social-order-pay.mjs');
  await markSocialPaid(records, made.client, made.id, testPayment({
    client: made.client, order: made.id, amount: 90000,
    id: `made-${made.id}`, nowMs: Date.parse('2026-12-20T05:00:00Z') }));
  return made;
}
