// The client's sign-off of a made document (LEDGER 4lm): the typed
// confirming word alone.
import fs from 'node:fs';
import path from 'node:path';
import { conceptDocFaults } from './concept-set.mjs';
import { signoffProblems } from './make-rules.mjs';
import { readText } from './read-text.mjs';
import {
  approveDoc, confirmWordOf, docOf, json, logEvent, openMakeHost, refuse,
  uae,
} from './make-util.mjs';

/** What the client's approval puts on the order: the record, the
 * document file with its approval, the order's lists. */
function signOrder(order, artifact, who, typed, doc) {
  const mark = order.awaiting.find((a) => a.artifact === artifact);
  fs.writeFileSync(path.resolve(mark.doc), json({
    envelope: doc.envelope, body: doc.body }));
  order.records.push({ artifact, role: who.role, kind: 'sign-off',
    verdict: 'approved', typed: typed.trim(), round: 1, done: true,
    at: uae(Date.now()), files: [mark.doc], findings: 0, points: [],
    returns: 0, decidedBy: null, costUsd: 0,
    orderFileVersion: order.orderVersion ?? 1 });
  order.awaiting = order.awaiting.filter((a) => a.artifact !== artifact);
  order.signed.push(artifact);
}

/** A waiting concept that is not the picked card's is never signed. */
function cardFaults(order, artifact) {
  const mark = (order.awaiting ?? []).find((a) => a.artifact === artifact);
  if (artifact !== 'website-concept' || !mark) return [];
  const text = readText(path.resolve(mark.doc));
  return conceptDocFaults(order, text ? JSON.parse(text).body : undefined);
}

/** `signoff <order> <artifact> --typed <word> [--by name]`: the
 * client's approval, by the typed confirming word alone. */
export async function signoffCommand(fileName, artifact, opts, deps) {
  const order = deps.read(fileName);
  const isWord = await confirmWordOf(order);
  const bad = [...signoffProblems(order, artifact, opts.typed, opts.by,
    { isWord, agents: deps.agents, ownSite: order.ownSite === true }),
  ...cardFaults(order, artifact)];
  if (bad.length > 0) return refuse(bad);
  const w = await openMakeHost(fileName, order);
  try {
    const who = { name: String(opts.by ?? order.client).slice(0, 80),
      role: order.ownSite ? 'owner' : 'client',
      proof: `typed "${String(opts.typed).trim().slice(0, 40)}" at `
        + `${uae(Date.now())} through the signoff command` };
    const at = order.awaiting.find((a) => a.artifact === artifact);
    const done = await approveDoc(w, artifact, at.version ?? 1, who);
    if (!done.ok) return refuse([`signoff-store: ${done.message}`]);
    const doc = (await docOf(w, artifact, at.version ?? 1)).record;
    signOrder(order, artifact, who, String(opts.typed), doc);
    await logEvent(w, { kind: 'client', id: who.name }, 'client-approval',
      artifact, `${artifact}-v${at.version ?? 1}`, `${who.name} typed `
      + `the confirming word and approved ${artifact}`);
    deps.write(fileName, order);
    console.log(`SIGNED ${artifact} by the ${who.role} (typed word)`);
  } finally { await w.close(); }
}

