// The typed word that signs a client brief, as functions the app calls
// (LEDGER 4te). They run the flow's own signoff command, so the checks,
// the confirming word and the job's history are the same as at the
// command line; the app never judges the word itself.
// `ownerView` is what the card shows. No word is ever typed here.
import { waitFile } from './wait-file.mjs';
import { parseJson } from './own-record.mjs';
import { holdFor, unreadFaults, unreadOf } from './needed-file.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFile } from 'node:child_process';
import { currentArabic, linesOfBody } from './brief-arabic.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)),
  '..', '..');
const read = (p) => parseJson(fs.readFileSync(p, 'utf8'));
let busy = Promise.resolve();

<<<<<<< HEAD
/** The read-back page counts only when it was made after the client
 * brief was signed (an earlier page speaks for an older brief). */
export function readBackCurrent(order) {
  const rb = order.readBack;
  if (rb?.status !== 'awaiting-client') return false;
  if ((order.awaiting ?? []).some((a) => a.artifact === 'client-brief')) {
    return false;
  }
  const signed = (order.records ?? []).filter((r) => r.artifact
    === 'client-brief' && r.kind === 'sign-off' && r.typed)
    .map((r) => Date.parse(r.at)).filter((t) => !Number.isNaN(t));
  return signed.length === 0 || Date.parse(rb.at) >= Math.max(...signed);
}

/** The waiting brief: its document, or why it cannot be read. */
function waiting(at) {
||||||| merged common ancestors
/** The read-back page counts only when it was made after the client
 * brief was signed (an earlier page speaks for an older brief). */
export function readBackCurrent(order) {
  const rb = order.readBack;
  if (rb?.status !== 'awaiting-client') return false;
  if ((order.awaiting ?? []).some((a) => a.artifact === 'client-brief')) {
    return false;
  }
  const signed = (order.records ?? []).filter((r) => r.artifact
    === 'client-brief' && r.kind === 'sign-off' && r.typed)
    .map((r) => Date.parse(r.at)).filter((t) => !Number.isNaN(t));
  return signed.length === 0 || Date.parse(rb.at) >= Math.max(...signed);
}

/** The open items of the brief waiting for the word, as plain lines. */
function briefOpenItems(at) {
=======
/** The open items of the brief waiting for the word, as plain lines. */
function briefOpenItems(at) {
>>>>>>> origin/claude/w-fourth-join
  try {
    const file = at();
    const why = unreadOf('waiting brief', file);
    return why ? { why } : { doc: read(file) };
  } catch (e) { return { why: e.message }; }
}

const words = (k) => k.replace(/([a-z])([A-Z])/g, '$1 $2')
  .replace(/^./, (c) => c.toUpperCase());

/** The brief's body as plain indented lines: a heading for each
 * section, each fact on a line. */
export function flatten(v, name = '', depth = 0, out = []) {
  const pad = '  '.repeat(depth);
  if (v === null || v === undefined || v === '') return out;
  if (typeof v !== 'object') {
    out.push(`${pad}${name ? `${words(name)}: ` : ''}${v}`);
  } else if (Array.isArray(v)) {
    if (v.every((x) => typeof x !== 'object' || x === null)) {
      if (v.length > 0) out.push(`${pad}${words(name)}: ${v.join('; ')}`);
    } else v.forEach((x) => flatten(x, name, depth, out));
  } else {
    if (name) out.push(`${pad}${words(name)}`);
    for (const [k, x] of Object.entries(v)) {
      flatten(x, k, name ? depth + 1 : depth, out);
    }
  }
  return out;
}

/** The Arabic of the waiting brief, if it is the one for this English
 * text and the Arabic gate passed it; else null (the card shows no
 * Arabic and no English stand-in). */
function arabicOf(order, d) {
  try {
    const a = currentArabic(order, linesOfBody(d.body));
    // ungated Arabic is never shown (LEDGER 4me): only a draft the
    // Arabic gate has passed
    return a && a.gate === 'passed' ? { status: a.status, text: a.ar }
      : null;
  } catch { return null; }
}

<<<<<<< HEAD
/** The brief as the card shows it. One that cannot be read says so where
 * its items and words would be, holds, and files the row. */
function briefView(file, order, wait) {
  const at = () => waitFile(file, order, wait.doc);
  const { doc, why } = waiting(at);
  const faults = unreadFaults(order);
  holdFor(file, order.jobNumber ?? order.orderId,
    why && faults.length === 0 ? [why] : faults);
  return { version: wait.version ?? 1, since: wait.since,
    changes: (order.amendments ?? []).map((a, i) => ({ n: i + 1,
      said: String(a.said ?? '') })),
    ...(why && { unread: why }),
    open: why ? [why] : (doc.envelope?.openItems ?? [])
      .map((o) => String(o.item)),
    text: why ?? flatten(doc.body).join('\n'),
    ar: why ? null : arabicOf(order, doc) };
}

/** What the card shows: the brief waiting for the typed word, or the
 * read-back page, in the client's language and the other; else none. */
||||||| merged common ancestors
/** What the card shows: the brief waiting for the typed word, or the
 * read-back page, in the client's language and the other; else none. */
=======
/** What the card shows: the brief waiting for the typed word, or
 * none. */
>>>>>>> origin/claude/w-fourth-join
export function ownerView(file) {
  const order = read(file);
  const wait = (order.awaiting ?? []).find((a) => a.artifact
    === 'client-brief');
<<<<<<< HEAD
  const rb = readBackCurrent(order) ? order.readBack : null;
  const next = wait ? 'sign-brief' : rb ? 'confirm-readback'
    : order.readBack?.status === 'awaiting-client' ? 'readback-pending'
      : 'none';
||||||| merged common ancestors
  const at = () => waitFile(file, order, wait.doc);
  const rb = readBackCurrent(order) ? order.readBack : null;
  const next = wait ? 'sign-brief' : rb ? 'confirm-readback'
    : order.readBack?.status === 'awaiting-client' ? 'readback-pending'
      : 'none';
=======
  const at = () => waitFile(file, order, wait.doc);
  const next = wait ? 'sign-brief' : 'none';
>>>>>>> origin/claude/w-fourth-join
  return { order: order.orderId ?? order.client, client: order.client,
<<<<<<< HEAD
    next, brief: wait ? briefView(file, order, wait) : null,
    readBack: rb ? { status: rb.status, lang: clientLangOf(order),
      en: rb.summary?.en ?? '', ar: rb.summary?.ar ?? '' } : null };
||||||| merged common ancestors
    next, brief: wait ? { version: wait.version ?? 1, since: wait.since,
      changes: (order.amendments ?? []).map((a, i) => ({ n: i + 1,
        said: String(a.said ?? '') })),
      open: briefOpenItems(at), text: briefText(at),
      ar: arabicOf(order, at) } : null,
    readBack: rb ? { status: rb.status, lang: clientLangOf(order),
      en: rb.summary?.en ?? '', ar: rb.summary?.ar ?? '' } : null };
=======
    next, brief: wait ? { version: wait.version ?? 1, since: wait.since,
      changes: (order.amendments ?? []).map((a, i) => ({ n: i + 1,
        said: String(a.said ?? '') })),
      open: briefOpenItems(at), text: briefText(at),
      ar: arabicOf(order, at) } : null };
>>>>>>> origin/claude/w-fourth-join
}

/** Runs the flow tool as a child process from the repository's root
 * (the flow resolves the order's relative paths there; a server's own
 * working folder is left alone). The word goes as an argument, never
 * through a shell. */
export function viaFlow(args) {
  return new Promise((resolve) => {
    execFile(process.execPath, ['--import', 'tsx',
      path.join(root, 'tools', 'visual-flow.mjs'), ...args],
    { cwd: root, timeout: 120_000, maxBuffer: 1 << 20 },
    (err, out, errOut) => {
      const lines = String(out).split('\n').filter((l) =>
        /^(REFUSED|SIGNED|CONFIRMED|RETURNED)/.test(l));
      const ok = !err && lines.some((l) =>
        /^(SIGNED|CONFIRMED|RETURNED)/.test(l));
      resolve({ ok, lines: ok || lines.length > 0 ? lines
        : ['REFUSED the step did not run: '
          + String(errOut || err?.message)] });
    });
  });
}

<<<<<<< HEAD
/** The owner's typed word on `step` ('brief' or 'readback'). */
export function ownerSign(file, step, { typed, by }) {
  // every paper of the order, not only the one being signed
  const order = read(file);
  const unread = [...holdFor(file, order.jobNumber ?? order.orderId,
    unreadFaults(order)),
    ...[step === 'brief' && ownerView(file).brief?.unread].filter(Boolean)];
  if (unread.length) {
    return Promise.resolve({ ok: false,
      lines: [...new Set(unread)].map((u) => `REFUSED ${u}`) });
  }
  if (step === 'readback' && ownerView(file).next !== 'confirm-readback') {
    return Promise.resolve({ ok: false, lines: ['REFUSED the read-back '
      + 'page is not ready for your word (it is made again after the '
      + 'brief is signed)'] });
||||||| merged common ancestors
/** The owner's typed word on `step` ('brief' or 'readback'). */
export function ownerSign(file, step, { typed, by }) {
  if (step === 'readback' && ownerView(file).next !== 'confirm-readback') {
    return Promise.resolve({ ok: false, lines: ['REFUSED the read-back '
      + 'page is not ready for your word (it is made again after the '
      + 'brief is signed)'] });
=======
/** A client's act is signed by that client's own seat, known by its
 * client id and never by a name. A seat with no client is the owner's
 * signing page, which signs only an order whose client is ourselves. */
export const NOT_YOURS = 'sign-not-your-order: only the order\'s own '
  + 'client signs for it';

export const maySign = (order, client) => client
  ? client === order.client : order.ownSite === true;

/** The typed word on the brief, from the seat that may sign it. */
export function ownerSign(file, { typed, by, client }) {
  if (!maySign(read(file), client)) {
    return Promise.resolve({ ok: false, lines: [`REFUSED ${NOT_YOURS}`] });
>>>>>>> origin/claude/w-fourth-join
  }
  const seat = client ? ['--client', client] : [];
  return serial(() => viaFlow(['signoff', file, 'client-brief',
    '--typed', String(typed), '--by', String(by), ...seat]));
}

/** One write to an order file at a time, in this process. */
export function serial(run) {
  const next = busy.then(run);
  busy = next.catch(() => {});
  return next;
}
