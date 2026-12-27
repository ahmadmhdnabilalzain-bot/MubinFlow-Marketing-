// The client's own pick reaches the order file once its lock time has
// come. A new record locks at the moment of the pick (LEDGER 4yc: no
// change window), so work starts at once.
// The app files the pick as a `concept-pick` record (packages/contract
// marketing-concept-pick); the flow reads `order.picks`. This is the
// one bridge: at `lockedAt` the record is put on the order through the
// same checks and the same keep as the owner's pick (visual-flow-moves
// `pick`), by the client; never before.
import { signedWithSite } from './site-approval.mjs';
import { approvalStands, buildOf, buildRecordOf, versionFaults }
  from './build-folder.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { fileHeldIn, rowGoneIn } from './held-file.mjs';
import { jobName } from './job-name.mjs';
import { heldRow } from './held-row.mjs';
import { writeAtomic } from './atomic-write.mjs';
import { keepShown } from './option-keep.mjs';
import { pickProblems } from './step-loop.mjs';
import { onCardPath } from './card-path.mjs';
import { takeCardPick } from './card-pick.mjs';
import { CLIENT_WORDS } from './card-expand-live.mjs';
import { keepOrderFile } from './order-profile.mjs';

const list = (v) => (Array.isArray(v) ? v : []);

/** The order file's pick made from a locked record; null while the
 * client may still change it, or when there is no record. */
export function lockedPick(rec, now) {
  if (!rec || !(Date.parse(now) >= Date.parse(rec.lockedAt))) return null;
  return { pick: rec.pick, order: rec.order, turnedDown: [],
    comments: rec.comments, by: { name: rec.by.name, role: 'client' },
    at: rec.lockedAt, ...(rec.print ? { print: rec.print } : {}) };
}

/** On a card order the client's pick goes through the one card seam;
 * the order as it was on any other order. */
function cardForm(file, order, p) {
  const had = order.ownerPick?.card?.id;
  if (had && had !== p.pick) {
    return { order, problems: [`pick: ${had} is already picked; it is not `
      + 'picked again'] };
  }
  if (!onCardPath(order) || had) return { problems: [], order };
  return takeCardPick(order, file, { ids: [p.pick],
    words: p.comments?.trim() || CLIENT_WORDS, fixes: {} }, p.by.name,
  p.at, p.by.role);
}

/** What the order is doing about the pick: `none` (no record), `had`
 * (already on the order), `waiting` (until the lock), `refused` (the
 * flow's own checks said no: it waits as before) or `taken`. */
export function takeLockedPick(file, rec, now) {
  const order = JSON.parse(fs.readFileSync(file, 'utf8'));
  if (list(order.picks).length > 0) return { status: 'had' };
  if (!rec) return { status: 'none' };
  const locked = lockedPick(rec, now);
  if (!locked) return { status: 'waiting', until: rec.lockedAt };
  // on our own site the owner is the customer (LEDGER 4xu): the app
  // files the pick as the client's, the flow reads it as the owner's
  const p = { ...locked, by: { ...locked.by, role: order.job === 'client'
    ? 'client' : 'owner' } };
  const bad = pickProblems(p, order.job, order.pictures, order.shortlist);
  if (bad.length > 0) return { status: 'refused', problems: bad };
  const card = cardForm(file, order, p);
  if (card.problems.length > 0) {
    return { status: 'refused', problems: card.problems };
  }
  const kept = keepShown({ ...card.order,
    picks: [...list(order.picks), p] },
    'website-concept-pictures', p.order, p.pick, p.at);
  writeAtomic(file, JSON.stringify(keepOrderFile(file, kept), null, 2)
    + '\n');
  return { status: 'taken' };
}

/** The exact build the client approved: the launch puts up no other. */
function approvedBuild(order, file, { version, at }) {
  const build = buildOf(order, file);
  if (!build || versionFaults(order, version).length > 0) return {};
  // a build finished after the approval was never seen by the client
  const finished = buildRecordOf(order).rec.finished;
  if (Date.parse(finished) > Date.parse(at)) return {};
  return { stamp: buildRecordOf(order).stamp };
}

/** What the client was shown when they clicked, never what is on disk
 * now: the launch accepts it only while it still matches. */
const shownOf = (a) => (a.fingerprint
  ? { fingerprint: a.fingerprint, inbox: a.inbox ?? null } : {});

/** A later version's approval replaces the earlier one, and so does a
 * newer one of the same version for what has changed since. */
const newer = (a, was) => !was || a.version > was.version
  || (a.version === was.version && a.at > was.at
    && Boolean(a.fingerprint) && a.fingerprint !== was.fingerprint);

/** An approval given before the build was taken back is of the old one. */
const takenBack = (order, a) => (order.remakes ?? []).some((r) =>
  r.artifact === 'website-build' && Date.parse(a.at) <= Date.parse(r.at));

/** An approval that no longer counts is never a silent stop: one row. */
function sayStale(file) {
  const order = JSON.parse(fs.readFileSync(file, 'utf8'));
  const dir = path.dirname(file);
  if (!order.approved || order.delivered || order.live === true
    || approvalStands(order)) return rowGoneIn(dir, AGAIN);
  // a file that names no job yet is named by its folder, as other rows are
  return fileHeldIn(dir, heldRow({ order: order.jobNumber ?? order.orderId
    ?? jobName(dir),
    matter: AGAIN, seat: 'account-manager', at: new Date().toISOString(),
    why: 'the client\'s approval does not name the newest build: ask them '
      + 'to approve this version again' }));
}
const AGAIN = 'approve-again';

/** The client's final approval and hand-over choice reach the order
 * file (WL-10): `approved` from the job's approval record, `hosting`
 * from its hosting record unless it says "no host yet" (that order
 * waits at the hosting step and is handed over as a zip). Records the
 * file already carries are left as they are. */
export function takeClientActs(file, acts) {
  const taken = takeActs(file, acts);
  sayStale(file);
  return taken;
}

function takeActs(file, acts) {
  const order = JSON.parse(fs.readFileSync(file, 'utf8'));
  // one of an older build gives way to any later one
  const fresh = acts.approval && (newer(acts.approval, order.approved)
    || (!approvalStands(order) && acts.approval.at > order.approved.at))
    && !takenBack(order, acts.approval);
  const next = fresh ? { ...signedWithSite(order, acts.approval) }
    : { ...order };
  if (fresh) next.approved = { by: acts.approval.approvedBy?.name,
    at: acts.approval.at, version: acts.approval.version,
    ...shownOf(acts.approval),
    ...approvedBuild(order, file, acts.approval) };
  const h = acts.hosting;
  if (h && h.host !== 'none-yet' && !order.hosting) {
    next.hosting = { host: h.host, registrar: h.registrar,
      dnsHolder: h.dnsHolder,
      ...(h.domain ? { domain: h.domain } : {}) };
  }
  if (next.approved === order.approved
    && next.hosting === order.hosting) return false;
  writeAtomic(file, JSON.stringify(keepOrderFile(file, next), null, 2)
    + '\n');
  return true;
}

/** Where the client's domain stands, filed for their page; a reading
 * that changed nothing writes nothing. */
async function keepDomain(store, client, record) {
  const had = await store.get(client, 'job-launch-domain',
    record.jobNumber);
  if (!had.ok) return store.create(client, 'job-launch-domain', record);
  if (Object.keys(record).every((k) => had.record[k] === record[k])) {
    return had;
  }
  return store.replace(client, 'job-launch-domain', record, had.version);
}

/** The pick and adjustment records of a store, for the order port:
 * the job's own. */
export const storePicks = (store, now) => ({
  now,
  world: { store, now },
  read: async (client, jobNumber) => {
    const g = await store.get(client, 'concept-pick', jobNumber);
    return g.ok ? g.record : null;
  },
  acts: async (client, jobNumber) => {
    // approvals are keyed by job and version: the newest stands
    const a = await store.list(client, 'job-approval',
      (r) => r.jobNumber === jobNumber);
    const h = await store.get(client, 'job-hosting', jobNumber);
    const top = a.ok ? a.records.map((x) => x.record)
      .sort((x, y) => y.version - x.version
        || y.at.localeCompare(x.at))[0] : undefined;
    return { approval: top ?? null,
      hosting: h.ok ? h.record : null };
  },
  report: (client, jobNumber, view) => keepDomain(store, client,
    { client, jobNumber, ...view }),
  // what a signed-in client wrote to support: the answer to a question
  // the senior seat asked them (4er)
  words: async (client) => {
    const l = await store.list(client, 'support-entry', (r) => r.signedIn
      && r.topic !== 'complaint' && r.topic !== 'payment');
    return l.ok ? l.records.map((x) => x.record) : [];
  },
  // null: unread, never "none". The failed reads' one row tells it
  changeAsks: async (client, jobNumber) => {
    const m = await import(new URL('../../packages/marketing/src/marketing/'
      + 'index.ts', import.meta.url).href);
    const l = await m.marketingKeptAll(store, client, 'job-adjustment',
      (r) => r.jobNumber === jobNumber);
    await m.marketingUnreadTell(store, client, now(), (what) =>
      what === 'the job-adjustment records');
    return l.is === 'found' ? l.records.map((x) => x.record) : null;
  },
  adjustments: async (client, jobNumber) => {
    const l = await store.list(client, 'concept-adjustment',
      (r) => r.jobNumber === jobNumber);
    return l.ok ? l.records.map((x) => x.record) : [];
  },
});
