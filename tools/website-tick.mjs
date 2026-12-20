// One free, dry tick of the website-order job over a copy of an order
// folder: nothing is run or sent; it prints what the job would do and
// the client messages it would queue. Never writes under the folder
// it is given (it works on a temp copy).
//   node --import tsx tools/website-tick.mjs <order-folder> [client]
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { websiteOrderPort } from './lib/website-order-port.mjs';
import { orderJobs } from '../packages/worker-service/src/website-order.ts';
import { memoryRecords } from '../packages/worker-service/src/records.ts';
import { queuedMessages } from
  '../packages/worker-service/src/client-messages.ts';
import { SERVICE_DEFAULTS } from
  '../packages/worker-service/src/settings.ts';

const src = path.resolve(process.argv[2] ?? '');
const client = process.argv[3] ?? path.basename(src);
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'tick-'));
fs.cpSync(src, tmp, { recursive: true });
const files = { [client]: path.join(tmp, 'order.json') };
const records = memoryRecords();
const host = { run: {}, ports: { notify: { put: async () => ({ ok: true }) },
  store: { get: async () => ({ ok: false }),
    acquireRunLease: async () => ({ ok: true }),
    releaseRunLease: async () => ({ ok: true }) },
  audit: { append: async () => ({ ok: true }) },
  connector: {}, clock: {} } };
const ports = { websiteOrders: websiteOrderPort(client, files, null, true) };
const env = { host, ports, records, settings: SERVICE_DEFAULTS,
  owner: 'dry-tick' };
const at = new Date().toISOString();
const ran = await orderJobs(env, { id: 'website-order', every: 'order',
  hour: 0, what: '' }, client, at, 'Asia/Dubai');
console.log('RAN', JSON.stringify(ran));
console.log('STATE', JSON.stringify(await ports.websiteOrders.state(
  client, client)));
for (const m of await queuedMessages(records)) {
  console.log(`MSG [${m.kind}] EN: ${m.en}\n    AR: ${m.ar}`);
}
fs.rmSync(tmp, { recursive: true, force: true });
