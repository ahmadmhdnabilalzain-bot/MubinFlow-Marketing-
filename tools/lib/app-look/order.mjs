// The order for the client app's own look (LEDGER 4wx): its file, its
// steps in order, and the filing of one record. The record gates are
// the website order's own (order-file version, closed points).
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { writeAtomic } from '../atomic-write.mjs';
import { orderFileProblems } from '../step-gates.mjs';
import { doneProblems } from '../step-loop.mjs';
import { jobDir } from '../usage.mjs';
import { receiptFaults } from '../social-receipt.mjs';

export const CLIENT = 'mubinflow-app-look';
export const STEPS = ['app-read', 'app-directions', 'app-pick',
  'app-system', 'app-screens', 'app-checks', 'app-judging', 'app-yes',
  'app-apply'];
/** The two steps only the owner can file. */
export const OWNER_STEPS = ['app-pick', 'app-yes'];

export const sha = (bytes) => crypto.createHash('sha256').update(bytes)
  .digest('hex');
export const shaFile = (f) => sha(fs.readFileSync(f));

export const dirOf = (file) => path.dirname(path.resolve(file));
export const load = (file) => JSON.parse(fs.readFileSync(file, 'utf8'));
export const save = (file, order) => writeAtomic(file,
  `${JSON.stringify(order, null, 1)}\n`);

export function newOrder(file, over = {}) {
  if (fs.existsSync(file)) throw new Error(`${file} is already there`);
  fs.mkdirSync(dirOf(file), { recursive: true });
  // the sector opens the bar every website call carries: our own app is a
  // software platform
  const order = { client: CLIENT, kind: 'app-look', ownSite: true,
    sector: 'software',
    job: `INT-${CLIENT}`, orderVersion: 1, signed: [], records: [],
    ...over };
  save(file, order);
  return order;
}

export const stepOf = (order) => STEPS.find((s) => !order.signed.includes(s))
  ?? 'done';

export const lastOf = (order, artifact) => order.records
  .findLast((r) => r.artifact === artifact);

/** Why a record cannot be filed; [] when it can. */
export function recordProblems(order, rec) {
  const at = stepOf(order);
  const out = [];
  if (rec.artifact !== at) {
    out.push(`${rec.artifact} is out of sequence: the order stands at ${at}`);
  }
  out.push(...orderFileProblems(rec.artifact, rec, order.orderVersion));
  if (OWNER_STEPS.includes(rec.artifact)) {
    if (rec.role !== 'owner' || !rec.words?.trim()) {
      out.push(`${rec.artifact}: only the owner's recorded words file it`);
    }
  } else if (rec.role === 'owner') {
    out.push(`${rec.artifact}: the owner makes no step`);
  }
  if (rec.done) out.push(...doneProblems(rec));
  return out;
}

/** A step a seat made or judged opened its guides in every call (4zt). */
export function guideFaults(file, order, artifact) {
  const at = jobDir(dirOf(file), order.job);
  return receiptFaults({ dir: at, keepIn: path.join(dirOf(file), 'receipts'),
    artifact });
}

/** Files a record on the order; throws with every reason it may not. */
export function fileRecord(file, rec) {
  const order = load(file);
  const full = { orderFileVersion: order.orderVersion, points: [],
    talks: [], done: true,
    finished: new Date().toISOString(), ...rec };
  const bad = recordProblems(order, full);
  if (bad.length) throw new Error(`refused: ${bad.join('; ')}`);
  order.records.push(full);
  if (full.done) order.signed.push(full.artifact);
  save(file, order);
  return order;
}
