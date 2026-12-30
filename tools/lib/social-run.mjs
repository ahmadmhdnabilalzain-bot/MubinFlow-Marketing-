// The job of our own social order on a given wiring: one tick of the
// app's own job row, and the owner's word recorded through the app's own
// door. The rehearsal gives stand-ins; the real run gives nothing.
import './ts-load.mjs';
import path from 'node:path';
import { OWN, ownProfile } from './social-own-order.mjs';
import { socialOrderWiring } from './social-order-wiring.mjs';

const WS = '../../packages/worker-service/src/';
const { client: C, order: O } = OWN;

/** `wiring` is what socialOrderWiring takes beside the records and
 * folders; `say` takes each line. A piece that cannot be made says why. */
export async function openRun({ records, folder, say, wiring = {},
  clock = () => Date.now() }) {
  const ws = await import(`${WS}index.ts`);
  const { socialOrderJobs } = await import(`${WS}social-order.ts`);
  const { JOBS } = await import(`${WS}jobs-table.ts`);
  const { SERVICE_DEFAULTS } = await import(`${WS}settings.ts`);
  // the delivery gate reads the client's talks: this host's own store
  const { marketingMemoryStore } = await import(
    '../../packages/marketing/src/marketing/memory/store.ts');
  const talks = marketingMemoryStore();
  process.env.MARKETING_ZIPS_DIR = path.join(folder, 'zips');
  const wired = await socialOrderWiring({ records, base: folder,
    // the agency's one profile, never a second book of its facts (4zq)
    profile: ownProfile(records), jobsRoot: path.join(folder, 'jobs'),
    ...wiring });
  const make = wired.ports.makeNext;
  wired.ports.makeNext = async (...a) => {
    const made = await make(...a);
    if (!made.ok) say(`  STOP: ${made.message}`);
    return made;
  };
  const env = { records, settings: SERVICE_DEFAULTS, owner: 'social-run',
    ports: { socialOrders: wired.ports }, host: { run: {}, ports: {
      notify: { put: async () => ({ ok: true }) },
      // the records are kept, so a held row can be raised and answered
      store: { get: (...a) => talks.get(...a),
        list: (...a) => talks.list(...a),
        create: (...a) => talks.create(...a),
        replace: (...a) => talks.replace(...a),
        acquireRunLease: async () => ({ ok: true }),
        renewRunLease: async () => ({ ok: true }),
        releaseRunLease: async () => ({ ok: true }) } } } };
  const row = JOBS.find((j) => j.id === 'social-order');
  const iso = () => new Date(clock()).toISOString();
  return { records, ws, alarms: talks,
    tick: () => socialOrderJobs(env, row, C, iso(), 'Asia/Dubai'),
    // the act's id is its moment: a second run never overwrites one
    act: (a) => ws.recordSocialAct(records, C, O,
      { ...a, id: `owner-${clock()}-${a.piece}` }, iso()),
    read: async (id) => wired.ports.read(C, O, { id }),
    // the words of the change a piece waits for, before any picture
    draft: async (id, review, fresh, cover, only) => {
      const rec = await records.get('social-order', `${C}/${O}`);
      const p = rec?.pieces.find((x) => x.id === id);
      if (!p?.request) throw new Error(`${id} waits for no change`);
      return wired.ports.draft(C, O, p, review, fresh, cover, only);
    },
    // new pictures for the change a piece waits for; its words stay
    direct: async (id, review, base) => {
      const rec = await records.get('social-order', `${C}/${O}`);
      const p = rec?.pieces.find((x) => x.id === id);
      if (!p?.request) throw new Error(`${id} waits for no change`);
      return wired.ports.direct(C, O, p, review, base);
    },
    say: async (id, change) => {
      const rec = await records.get('social-order', `${C}/${O}`);
      const p = rec?.pieces.find((x) => x.id === id);
      if (!p?.request) throw new Error(`${id} waits for no change`);
      return wired.ports.say(C, O, p, change);
    },
    lock: async (id, take) => {
      const rec = await records.get('social-order', `${C}/${O}`);
      const p = rec?.pieces.find((x) => x.id === id);
      if (!p?.request) throw new Error(`${id} waits for no change`);
      return wired.ports.lock(C, O, p, take);
    },
    redraw: async (id) => {
      const rec = await records.get('social-order', `${C}/${O}`);
      const p = rec?.pieces.find((x) => x.id === id);
      if (!p) throw new Error(`no piece ${id}`);
      return wired.ports.redraw(C, O, p);
    },
    state: () => records.get('social-order', `${C}/${O}`) };
}

/** A run a person starts now does not sit out a retry wait: the order's
 * own, and those of its videos and changes. True when one was cleared. */
export async function clearWait(records, name = `social-order:${O}`) {
  const key = `${C}/${name}`;
  const rows = await records.list('job-state', key);
  let cleared = false;
  for (const { key: at, value: was } of rows) {
    // "order-1" is not "order-10": the name ends, or a part follows
    if (at !== key && !at.startsWith(`${key}:`)) continue;
    if (!was?.nextTryAt && was?.state !== 'gave-up') continue;
    const { nextTryAt: _wait, doneSlot: _done, ...rest } = was;
    await records.put('job-state', at, { ...rest, failures: 0,
      state: 'retrying' });
    cleared = true;
  }
  return cleared;
}

export const shape = (p) => `${p.id} ${p.form} ${p.status}`
  + (p.scripting ? `, script ${p.scripting.status}` : '')
  + `, ${p.files.length} file(s)`;
