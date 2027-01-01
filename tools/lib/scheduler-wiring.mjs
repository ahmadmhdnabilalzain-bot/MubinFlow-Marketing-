// The scheduler's ports over a file host (LEDGER 4qt, 4qz): clients
// from the store, the client's sign-in e-mail from the sign-up record,
// the build to compare from the builds folder, the development send
// channel (one file per message in an outbox folder: nothing is sent
// for real) and the scheduler's own records as files.
import fs from 'node:fs';
import path from 'node:path';
import { flowOrderWatch } from
  '../../packages/site-deploy/src/index.ts';
import { CLIENT_STEPS } from
  '../../packages/worker-service/src/order-steps.ts';
import { orderIsPaid } from './order-wiring.mjs';
import { websiteOrderPort } from './website-order-port.mjs';

/** The job number the order's reminders, rounds and approval are filed
 * under (WL-14): the file's `jobNumber`, never its kind (`client`). */
const jobOf = (o) => (typeof o.jobNumber === 'string' && o.jobNumber
  ? { job: o.jobNumber } : typeof o.job === 'string' ? { job: o.job }
    : {});

/** The order watch over the real website-order flow (LEDGER 4rg):
 * `files` maps a client to { orderId: path of its order file }. The
 * step, paid and job come from the flow's own functions and the order
 * file; `records` is the one the order job keeps (the service's). */
export function flowWatch({ store, records, files }) {
  const port = (client) => websiteOrderPort(client, files(client), null,
    true);
  return flowOrderWatch({ store, records,
    owes: (step) => CLIENT_STEPS[step] ?? null,
    flow: {
      orders: async (c) => port(c).orders(c),
      state: async (c, id) => port(c).state(c, id),
      facts: async (c, id) => {
        const o = JSON.parse(fs.readFileSync(files(c)[id], 'utf8'));
        return { paid: orderIsPaid(o),
          ...jobOf(o) };
      },
    } });
}
