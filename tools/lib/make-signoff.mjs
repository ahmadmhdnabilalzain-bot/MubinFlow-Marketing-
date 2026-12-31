// The client's sign-off of a made document (LEDGER 4lm): the typed
// confirming word alone.
import { waitFile } from './wait-file.mjs';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { conceptDocFaults } from './concept-set.mjs';
import { signoffProblems } from './make-rules.mjs';
import { maySign, NOT_YOURS } from './owner-sign.mjs';
import { returnSiteDoc } from './site-return.mjs';
import { overName } from './client-bounds.mjs';
import { approvedBefore, reopenForNewBrief } from './brief-reopen.mjs';
import { SITE_APPROVAL, siteApproval, staleShown }
  from './site-approval.mjs';
import { readText } from './read-text.mjs';
import {
  approveDoc, confirmWordOf, docOf, json, logEvent, openMakeHost, refuse,
  uae,
} from './make-util.mjs';
import { writeAtomic } from './atomic-write.mjs';

/** The exact words the client signed, in a file named by their print,
 * written once: they stay readable while a later version waits. */
function keepApproved(fileName, order, artifact, version, words) {
  const print = createHash('sha256').update(words).digest('hex');
  // named from the order's own folder, so a moved folder keeps it
  const rel = path.join('approved', `${artifact}-${print}.json`);
  const file = path.join(path.dirname(path.resolve(fileName)), rel);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  if (!fs.existsSync(file)) fs.writeFileSync(file, words, { flag: 'wx' });
  order.clientApproved = { ...order.clientApproved,
    [artifact]: { version, file: rel, print } };
}

/** What the client's approval puts on the order: the record, the
 * document file with its approval, the order's lists. */
function signOrder(fileName, order, artifact, who, typed, doc, said) {
  const mark = order.awaiting.find((a) => a.artifact === artifact);
  const words = json({ envelope: doc.envelope, body: doc.body });
  writeAtomic(waitFile(fileName, order, mark.doc), words);
  keepApproved(fileName, order, artifact, mark.version ?? 1, words);
  order.records.push({ artifact, role: who.role, kind: 'sign-off',
    verdict: 'approved', version: mark.version ?? 1, typed: typed.trim(),
    // the whole sentence the word was in, with the question and date
    ...(said ? { said } : {}),
    // the round is the version shown: a yes counts for no other
    round: mark.version ?? 1, done: true,
    at: uae(Date.now()), files: [mark.doc], findings: 0, points: [],
    returns: 0, decidedBy: null, costUsd: 0,
    orderFileVersion: order.orderVersion ?? 1 });
  order.awaiting = order.awaiting.filter((a) => a.artifact !== artifact);
  order.signed = [...new Set([...order.signed, artifact])];
  // the client's yes: who, when and to which version of the brief
  if (artifact === 'client-brief') {
    order.briefYes = { by: who.name, at: new Date().toISOString(),
      version: mark.version ?? 1 };
  }
}

/** Signing is by the seat's client id (`--client`), never a name. */
const seatFaults = (order, opts) =>
  (maySign(order, opts.client) ? [] : [NOT_YOURS]);

/** `signoff <order> website-documents --typed <word> [--versions v]`:
 * one typed word, on one page that shows them together, approves each
 * waiting one at its version; none unless all pass. `--versions` is what
 * the page showed (`a=1,b=2`): a newer version waiting is refused. */
async function signSiteDocuments(fileName, opts, deps) {
  const order = deps.read(fileName);
  const step = siteApproval(order);
  const isWord = await confirmWordOf(order);
  const bad = step.due.flatMap((d) => signoffProblems(order, d.artifact,
    opts.typed, opts.by, { isWord, agents: deps.agents,
      ownSite: order.ownSite === true }));
  bad.push(...step.blocked.map((a) => 'signoff-not-awaiting: '
    + `${a} is not waiting for the client's sign-off`));
  if (step.due.length === 0) bad.push('signoff-not-awaiting: nothing waits');
  bad.push(...staleShown(step, opts.versions));
  bad.push(...seatFaults(order, opts));
  if (bad.length > 0) return refuse([...new Set(bad)]);
  for (const d of step.due) {
    await signOne(fileName, d.artifact, opts, deps);
  }
}

/** A waiting concept that is not the picked card's is never signed. */
function cardFaults(fileName, order, artifact) {
  const mark = (order.awaiting ?? []).find((a) => a.artifact === artifact);
  if (artifact !== 'website-concept' || !mark) return [];
  const text = readText(waitFile(fileName, order, mark.doc));
  return conceptDocFaults(order, text ? JSON.parse(text).body : undefined);
}

/** `signoff <order> <artifact> --typed <word> [--by name]`: the
 * client's approval, by the typed confirming word alone. */
export async function signoffCommand(fileName, artifact, opts, deps) {
  const long = overName(opts.by);
  if (long) return refuse([`signoff-long: ${long}`]);
  // `--change "<note>"`: the client asks for a change instead
  if (opts.change !== undefined) {
    return returnSiteDoc(fileName, artifact, opts, deps);
  }
  if (artifact === SITE_APPROVAL) {
    return signSiteDocuments(fileName, opts, deps);
  }
  const order = deps.read(fileName);
  const isWord = await confirmWordOf(order);
  const bad = [...signoffProblems(order, artifact, opts.typed, opts.by,
    { isWord, agents: deps.agents, ownSite: order.ownSite === true }),
  ...cardFaults(fileName, order, artifact), ...seatFaults(order, opts)];
  if (bad.length > 0) return refuse(bad);
  await signOne(fileName, artifact, opts, deps);
}

async function signOne(fileName, artifact, opts, deps) {
  const order = deps.read(fileName);
  const w = await openMakeHost(fileName, order);
  try {
    const who = { name: String(opts.by ?? order.client),
      role: order.ownSite ? 'owner' : 'client',
      proof: `typed "${String(opts.typed).trim().slice(0, 40)}" at `
        + `${uae(Date.now())} through the signoff command` };
    const at = order.awaiting.find((a) => a.artifact === artifact);
    const done = await approveDoc(w, artifact, at.version ?? 1, who);
    if (!done.ok) return refuse([`signoff-store: ${done.message}`]);
    const doc = (await docOf(w, artifact, at.version ?? 1)).record;
    const amends = artifact === 'client-brief'
      && await approvedBefore(w, at.version ?? 1);
    signOrder(fileName, order, artifact, who, String(opts.typed), doc,
      opts.said);
    if (amends) await reopenForNewBrief(w, fileName, order);
    await logEvent(w, { kind: 'client', id: who.name }, 'client-approval',
      artifact, `${artifact}-v${at.version ?? 1}`, `${who.name} typed `
      + `the confirming word and approved ${artifact}`);
    deps.write(fileName, order);
    console.log(`SIGNED ${artifact} by the ${who.role} (typed word)`);
  } finally { await w.close(); }
}

