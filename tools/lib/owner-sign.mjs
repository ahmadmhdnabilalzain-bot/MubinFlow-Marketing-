// The owner's two typed words on a website order, as functions the app
// calls (LEDGER 4te): sign the client brief, and confirm the read-back.
// They run the flow's own commands (signoffCommand, readback-confirm),
// so the checks, the confirming word and the job's history are the
// same as at the command line; the app never judges the word itself.
// `ownerView` is what the card shows. No word is ever typed here.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFile } from 'node:child_process';
import { clientLangOf } from './read-back.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)),
  '..', '..');
const read = (p) => JSON.parse(fs.readFileSync(p, 'utf8'));
let busy = Promise.resolve();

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
function briefOpenItems(wait) {
  try {
    return (read(path.resolve(wait.doc)).envelope?.openItems ?? [])
      .map((o) => String(o.item).slice(0, 200));
  } catch { return []; }
}

/** What the card shows: the brief waiting for the typed word, or the
 * read-back page, in the client's language and the other; else none. */
export function ownerView(file) {
  const order = read(file);
  const wait = (order.awaiting ?? []).find((a) => a.artifact
    === 'client-brief');
  const rb = readBackCurrent(order) ? order.readBack : null;
  const next = wait ? 'sign-brief' : rb ? 'confirm-readback'
    : order.readBack?.status === 'awaiting-client' ? 'readback-pending'
      : 'none';
  return { order: order.orderId ?? order.client, client: order.client,
    next, brief: wait ? { version: wait.version ?? 1, since: wait.since,
      changes: (order.amendments ?? []).map((a, i) => ({ n: i + 1,
        said: String(a.said ?? '').slice(0, 700) })),
      open: briefOpenItems(wait) } : null,
    readBack: rb ? { status: rb.status, lang: clientLangOf(order),
      en: rb.summary?.en ?? '', ar: rb.summary?.ar ?? '' } : null };
}

/** Runs the flow tool as a child process from the repository's root
 * (the flow resolves the order's relative paths there; a server's own
 * working folder is left alone). The word goes as an argument, never
 * through a shell. */
function viaFlow(args) {
  return new Promise((resolve) => {
    execFile(process.execPath, ['--import', 'tsx',
      path.join(root, 'tools', 'visual-flow.mjs'), ...args],
    { cwd: root, timeout: 120_000, maxBuffer: 1 << 20 },
    (err, out, errOut) => {
      const lines = String(out).split('\n').filter((l) =>
        /^(REFUSED|SIGNED|CONFIRMED)/.test(l));
      const ok = !err && lines.some((l) => /^(SIGNED|CONFIRMED)/.test(l));
      resolve({ ok, lines: ok || lines.length > 0 ? lines
        : [`REFUSED the step did not run: ${String(errOut || err?.message)
          .slice(0, 120)}`] });
    });
  });
}

/** The owner's typed word on `step` ('brief' or 'readback'). */
export function ownerSign(file, step, { typed, by }) {
  if (step === 'readback' && ownerView(file).next !== 'confirm-readback') {
    return Promise.resolve({ ok: false, lines: ['REFUSED the read-back '
      + 'page is not ready for your word (it is made again after the '
      + 'brief is signed)'] });
  }
  const who = ['--typed', String(typed), '--by', String(by)];
  const args = step === 'brief'
    ? ['signoff', file, 'client-brief', ...who]
    : ['readback-confirm', file, ...who];
  const next = busy.then(() => viaFlow(args));
  busy = next.catch(() => {});
  return next;
}
