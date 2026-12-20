// The scheduler's ports over a file host (LEDGER 4qt, 4qz): clients
// from the store, the client's sign-in e-mail from the sign-up record,
// the build to compare from the builds folder, the development send
// channel (one file per message in an outbox folder: nothing is sent
// for real) and the scheduler's own records as files.
import path from 'node:path';
import { gatedFetch } from './usage.mjs';
import { fileRecords } from
  '../../packages/worker-service/src/records.ts';
import { marketingFolderChannel } from
  '../../packages/marketing/src/marketing/index.ts';
import { readBuildOf, systemResolver } from
  '../../packages/site-deploy/src/index.ts';

/** `host` is a file host (ports.store); `folder` holds the outbox and
 * the scheduler's records. `http` and `resolver` default to the real
 * ones; a scenario passes a local server and a scripted resolver. */
export function schedulerDeps({ host, folder, builds, now, http,
  resolver, channel, hostIp }) {
  const store = host.ports.store;
  return {
    env: { store, now },
    records: fileRecords(path.join(folder, 'scheduler')),
    channel: channel ?? marketingFolderChannel(path.join(folder, 'outbox')),
    emailOf: async (client) => {
      const a = await store.get(client, 'signup-account', client);
      return a.ok ? a.record.email : null;
    },
    clients: async () => {
      const r = await store.operatorViewClientIds();
      return r.ok ? r.clients : [];
    },
    liveInput: async (_client, job, domain) => {
      let pages;
      try {
        pages = readBuildOf({ root: builds, name: job.toLowerCase() });
      } catch { return null; }
      return pages.length === 0 ? null : { jobNumber: job, domain,
        version: 1, pages, pointsAt: { type: 'A', content: hostIp ?? '' } };
    },
    http: http ?? (async (r) => {
      const res = await gatedFetch(r.url, { redirect: 'manual' });
      return { status: res.status, headers: {},
        body: new Uint8Array(await res.arrayBuffer()) };
    }),
    resolver: resolver ?? systemResolver,
  };
}
