// The client's own pick reaches the order file only once it is locked
// (LEDGER 4rn): for five minutes after the first pick the client may
// change it in the app, and no work on the concept starts before then.
// The app files the pick as a `concept-pick` record (packages/contract
// marketing-concept-pick); the flow reads `order.picks`. This is the
// one bridge: at `lockedAt` the record is put on the order through the
// same checks and the same keep as the owner's pick (visual-flow-moves
// `pick`), by the client; never before.
import fs from 'node:fs';
import { keepShown } from './option-keep.mjs';
import { pickProblems } from './step-loop.mjs';

const list = (v) => (Array.isArray(v) ? v : []);

/** The order file's pick made from a locked record; null while the
 * client may still change it, or when there is no record. */
export function lockedPick(rec, now) {
  if (!rec || !(Date.parse(now) >= Date.parse(rec.lockedAt))) return null;
  return { pick: rec.pick, order: rec.order, turnedDown: [],
    comments: rec.comments, by: { name: rec.by.name, role: 'client' },
    at: rec.lockedAt };
}

/** What the order is doing about the pick: `none` (no record), `had`
 * (already on the order), `waiting` (until the lock), `refused` (the
 * flow's own checks said no: it waits as before) or `taken`. */
export function takeLockedPick(file, rec, now) {
  const order = JSON.parse(fs.readFileSync(file, 'utf8'));
  if (list(order.picks).length > 0) return { status: 'had' };
  if (!rec) return { status: 'none' };
  const p = lockedPick(rec, now);
  if (!p) return { status: 'waiting', until: rec.lockedAt };
  const bad = pickProblems(p, order.job, order.pictures, order.shortlist);
  if (bad.length > 0) return { status: 'refused', problems: bad };
  const kept = keepShown({ ...order, picks: [...list(order.picks), p] },
    'website-concept-pictures', p.order, p.pick, p.at);
  fs.writeFileSync(file, JSON.stringify(kept, null, 2) + '\n');
  return { status: 'taken' };
}

/** The pick and adjustment records of a store, for the order port:
 * the job's own. */
export const storePicks = (store, now) => ({
  now,
  read: async (client, jobNumber) => {
    const g = await store.get(client, 'concept-pick', jobNumber);
    return g.ok ? g.record : null;
  },
  adjustments: async (client, jobNumber) => {
    const l = await store.list(client, 'concept-adjustment',
      (r) => r.jobNumber === jobNumber);
    return l.ok ? l.records.map((x) => x.record) : [];
  },
});
