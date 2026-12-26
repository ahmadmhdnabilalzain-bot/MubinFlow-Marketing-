// The client's page on the one approval (LEDGER 4te, 4yn): what the app
// reads and writes. What waits comes from site-approval.mjs; the writes
// run the flow's own `signoff`, so the word, the checks and the job's
// history are the command line's. Each write names the version the
// client was shown; a changed document is refused, not signed.
import { waitFile } from './wait-file.mjs';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { SITE_APPROVAL, SITE_APPROVED, siteApproval }
  from './site-approval.mjs';
import { flatten, serial, viaFlow } from './owner-sign.mjs';
import { noteOf } from './site-return.mjs';
import { overName, overNote } from './client-bounds.mjs';
import { changesPage } from './site-legal-offer.mjs';
import { byLanguage } from './site-page-text.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)),
  '..', '..');
const read = (p) => JSON.parse(fs.readFileSync(p, 'utf8'));

/** The most the order page shows of one document; a longer one says so. */
const VIEW_MAX = 60_000;
const shown = (all) => (all.length <= VIEW_MAX ? all
  : `${all.slice(0, VIEW_MAX)}\n\n[This view stops here: ${
    all.length - VIEW_MAX} more characters are in the filed document.]`);

/** Only what the client is to read: never the envelope, the reviews, the
 * copy's own check notes or its claim list. */
export function contentOf(artifact, body) {
  if (artifact !== 'website-copy') {
    const text = shown(flatten(body).join('\n'));
    // a figure nobody gave shows its reason, never a zero
    return { text: text.replace(/^( *)Gloss:/gm, '$1Meaning:')
      .replace(/^( *Not (?:Given|Known): )Not (?:given|known): /gm, '$1') };
  }
  const screen = [
    ...(body.firstScreen ? [screenPage(body.firstScreen)] : []),
    ...(body.turns ? [turnsPage(body.turns)] : []),
    ...(body.legalChanges ? [changesPage(body.legalChanges)] : [])];
  return { pages: [...screen, ...(body.pages ?? []).map((p) => ({
    path: p.path, heading: p.heading, english: p.text.en?.body,
    arabic: p.text.ar?.body }))] };
}

/** The first screen's words, shown as the first thing to approve. */
function screenPage(s) {
  const lines = [s.headline, s.lead, ...s.actions.map((a) => a.label),
    s.demoLabel, ...s.menu].filter(Boolean);
  const text = (lang) => lines.map((l) => l[lang]).join('\n');
  return { path: 'first-screen', heading: 'First screen', english: text('en'),
    arabic: text('ar') };
}

/** The lines under the screens of each product's scroll turn. */
function turnsPage(turns) {
  const text = (lang) => turns.map((t) => t.line[lang]).join('\n');
  return { path: 'screen-tour', heading: 'Screen tour', english: text('en'),
    arabic: text('ar') };
}

function waitingDoc(file, order, artifact, mark) {
  const raw = fs.readFileSync(waitFile(file, order, mark.doc), 'utf8');
  const token = createHash('sha256').update(`${mark.version ?? 1}|${
    mark.since}|${raw}`).digest('hex').slice(0, 24);
  return { artifact, state: 'waiting', version: mark.version ?? 1, token,
    ...contentOf(artifact,
      byLanguage(artifact, JSON.parse(raw).body)) };
}

/** The version the client last approved, or nothing: it stays theirs to
 * read while a newer one waits. */
function approvedDoc(file, order, artifact) {
  // only the copy kept at the client's own yes: any other file may have
  // been written over by a version they never saw
  const kept = order.clientApproved?.[artifact];
  if (!kept) return {};
  // any fault costs this one document its "approved", nothing else
  try {
    const at = path.resolve(path.dirname(path.resolve(file)), kept.file);
    const raw = fs.readFileSync(waitFile(file, order, at), 'utf8');
    const print = createHash('sha256').update(raw).digest('hex');
    if (print !== kept.print) return { approvedFault: true };
    return { approved: { version: kept.version, ...contentOf(artifact,
      byLanguage(artifact, JSON.parse(raw).body)) } };
  } catch { return { approvedFault: true }; }
}

function docState(file, order, step, artifact) {
  const due = step.due.find((d) => d.artifact === artifact);
  if (due) {
    return { ...waitingDoc(file, order, artifact,
      order.awaiting.find((a) => a.artifact === artifact)),
    ...approvedDoc(file, order, artifact) };
  }
  if (step.approved.includes(artifact)) {
    return { artifact, state: 'approved' };
  }
  const asked = order.docChanges?.findLast((c) => c.artifact === artifact);
  return { artifact, state: asked ? 'change-asked' : 'preparing',
    ...(asked ? { note: asked.note } : {}) };
}

/** When the step was ready, approved, or a change was asked: for the
 * client's timeline and waiting notice. */
function factsOf(order, step, open) {
  const since = open ? step.due.map((d) => order.awaiting
    .find((a) => a.artifact === d.artifact).since).sort().at(-1) : null;
  const signed = (order.records ?? []).filter((r) => r.kind === 'sign-off'
    && r.typed && SITE_APPROVED.includes(r.artifact)).map((r) => r.at);
  const all = step.approved.length === SITE_APPROVED.length;
  return [
    ...(since ? [{ step: 'documents-ready', at: since }] : []),
    ...(all && signed.length ? [{ step: 'documents-approved',
      at: signed.sort().at(-1) }] : []),
    ...(order.docChanges ?? []).map((c) => ({ step: 'documents-changed',
      at: c.at }))];
}

export function siteDocsView(file) {
  const order = read(file);
  const step = siteApproval(order);
  const canApprove = step.due.length > 0 && step.blocked.length === 0;
  return { client: order.client, canApprove,
    docs: SITE_APPROVED.map((a) => docState(file, order, step, a)),
    facts: factsOf(order, step, canApprove) };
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
    const long = overName(by) ?? overName(typed, 'the word typed');
    if (long) return { ...no('too-long'), message: long };
    const v = siteDocsView(file);
    if (v.docs.every((d) => d.state === 'approved')) return { ok: true };
    if (!v.canApprove) return no('not-ready');
    if (v.docs.some((d) => d.state === 'waiting' && moved(d, shown))) {
      return no('changed');
    }
    const versions = v.docs.filter((d) => d.state === 'waiting')
      .map((d) => `${d.artifact}=${d.version}`).join(',');
    return flow(['signoff', file, SITE_APPROVAL, '--typed', String(typed),
      '--by', String(by), '--versions', versions]);
  });
}

export function askDocChange(file, artifact, { note, by, shown }) {
  return serial(async () => {
    const long = overNote(noteOf(note)) ?? overName(by);
    if (long) return { ...no('too-long'), message: long };
    const doc = siteDocsView(file).docs.find((d) => d.artifact === artifact);
    const said = noteOf(note);
    if (!said) return no('no-note');
    if (doc?.state === 'change-asked' && doc.note === said) {
      return { ok: true };
    }
    if (doc?.state !== 'waiting') return no('not-ready');
    if (moved(doc, shown)) return no('changed');
    return flow(['signoff', file, artifact, '--change', said,
      '--by', String(by)]);
  });
}
