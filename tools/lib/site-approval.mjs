// The client's one approval of the website brief, the Arabic brand sheet
// and the site copy, as functions the app calls (LEDGER 4te, 4yn). The
// writes run the flow's own `signoff`, so the word, the checks and the
// job's history are the command line's. Each write names the version
// the client was shown; a changed document is refused, not signed.
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { SITE_APPROVAL, SITE_APPROVED } from './make-signoff.mjs';
import { flatten, serial, viaFlow } from './owner-sign.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)),
  '..', '..');
const read = (p) => JSON.parse(fs.readFileSync(p, 'utf8'));

/** Only what the client is to read: never the envelope, the reviews, the
 * copy's own check notes or its claim list. */
function contentOf(artifact, body) {
  if (artifact !== 'website-copy') {
    const text = flatten(body).join('\n').slice(0, 60_000);
    return { text: text.replace(/^( *)Gloss:/gm, '$1Meaning:') };
  }
  return { pages: (body.pages ?? []).map((p) => ({ path: p.path,
    heading: p.heading, english: p.english, arabic: p.arabic })) };
}

function waitingDoc(artifact, mark) {
  const raw = fs.readFileSync(path.resolve(root, mark.doc), 'utf8');
  const token = createHash('sha256').update(`${mark.version ?? 1}|${
    mark.since}|${raw}`).digest('hex').slice(0, 24);
  return { artifact, state: 'waiting', version: mark.version ?? 1, token,
    ...contentOf(artifact, JSON.parse(raw).body) };
}

function docState(order, artifact) {
  if (order.signed?.includes(artifact)) {
    return { artifact, state: 'approved' };
  }
  const mark = order.awaiting?.find((a) => a.artifact === artifact);
  if (mark) return waitingDoc(artifact, mark);
  const asked = order.docChanges?.findLast((c) => c.artifact === artifact);
  return { artifact, state: asked ? 'change-asked' : 'preparing',
    ...(asked ? { note: asked.note } : {}) };
}

/** When the three were ready, approved, or a change was asked: for the
 * client's timeline and waiting notice. */
function factsOf(order) {
  const waits = (order.awaiting ?? []).filter((a) =>
    SITE_APPROVED.includes(a.artifact));
  const signed = (order.records ?? []).filter((r) => r.kind === 'sign-off'
    && r.typed && SITE_APPROVED.includes(r.artifact)).map((r) => r.at);
  const all = SITE_APPROVED.every((a) => order.signed?.includes(a));
  return [
    ...(waits.length === SITE_APPROVED.length
      ? [{ step: 'documents-ready', at: waits.map((a) => a.since)
        .sort().at(-1) }] : []),
    ...(all && signed.length ? [{ step: 'documents-approved',
      at: signed.sort().at(-1) }] : []),
    ...(order.docChanges ?? []).map((c) => ({ step: 'documents-changed',
      at: c.at }))];
}

export function siteDocsView(file) {
  const order = read(file);
  const docs = SITE_APPROVED.map((a) => docState(order, a));
  const open = docs.filter((d) => d.state !== 'approved');
  return { client: order.client, docs, facts: factsOf(order),
    canApprove: open.length > 0 && open.every((d) => d.state === 'waiting') };
}

const no = (code) => ({ ok: false, code });
const moved = (doc, shown) => shown[doc.artifact] !== doc.token;
const flow = async (args) => {
  const r = await viaFlow(args);
  if (r.ok) return { ok: true };
  return no(/confirming word/i.test(r.lines.join(' ')) ? 'wrong-word'
    : 'not-ready');
};

/** `shown` is the token of each document on the page the client saw. A
 * second press after the first finds them signed: done, not twice. */
export function approveSiteDocs(file, { typed, by, shown }) {
  return serial(async () => {
    const v = siteDocsView(file);
    if (v.docs.every((d) => d.state === 'approved')) return { ok: true };
    if (!v.canApprove) return no('not-ready');
    if (v.docs.some((d) => d.state === 'waiting' && moved(d, shown))) {
      return no('changed');
    }
    return flow(['signoff', file, SITE_APPROVAL, '--typed', String(typed),
      '--by', String(by)]);
  });
}

export function askDocChange(file, artifact, { note, by, shown }) {
  return serial(async () => {
    const doc = siteDocsView(file).docs.find((d) => d.artifact === artifact);
    const said = String(note).trim().slice(0, 280);
    if (!said) return no('no-note');
    if (doc?.state === 'change-asked' && doc.note === said) {
      return { ok: true };
    }
    if (doc?.state !== 'waiting') return no('not-ready');
    if (moved(doc, shown)) return no('changed');
    // a leading dash would read as a flag
    return flow(['signoff', file, artifact, '--change',
      said.replace(/^-+\s*/, ''), '--by', String(by)]);
  });
}
