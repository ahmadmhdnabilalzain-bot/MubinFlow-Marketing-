// The concept preview in the flow (LEDGER 4qe): what the order holds
// of it, what `show` and `go` read, and `make <order> concept-preview`.
// Every concept the website-concept step files gets a coded page,
// captured on desktop and phone and judged by the floor gate before
// anyone sees it. No preview, no owner-go; the owner picks only from
// previews that passed; a held concept is never listed with a capture.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { conceptFingerprint } from './step-loop.mjs';
import { readText } from './read-text.mjs';
import { dirOf, json, rel, uae } from './make-util.mjs';

export const PREVIEW = 'concept-preview';
const list = (v) => (Array.isArray(v) ? v : []);
const approved = (body) => list(body?.landingConcepts).filter((c) =>
  c.status === 'approved');

/** The latest concept-preview record of the order with its document
 * (`{ rec, file, doc }`), or null. */
export function previewOf(order, read = readText) {
  const rec = list(order?.records).findLast((r) => r.artifact === PREVIEW);
  const file = rec?.files?.[0];
  const text = file ? read(file) : null;
  return text ? { rec, file, doc: JSON.parse(text) } : null;
}

/** The previews stand when a record's document was made for the very
 * concepts now filed (a concept changed needs a new preview). */
export function previewStands(order, conceptBody, read = readText) {
  const got = previewOf(order, read);
  return got !== null && got.doc.body?.fingerprint
    === conceptFingerprint(list(conceptBody?.landingConcepts));
}

/** The ids whose preview passed. */
export const passedIds = (doc) => list(doc?.body?.previews)
  .filter((p) => p.outcome === 'passed').map((p) => p.concept);

/** The lines `show` prints for the previews: passed ones with their
 * captures, then the held ones with their reasons in plain words. A
 * held concept's capture is never listed. */
export function previewLines(doc) {
  const rows = list(doc?.body?.previews);
  const ok = rows.filter((p) => p.outcome === 'passed');
  const held = rows.filter((p) => p.outcome !== 'passed');
  return ['Previews that passed the floor gate (desktop and phone):',
    ...ok.map((p) => `  ${p.concept}: ${p.headline}\n    desktop: `
      + `${p.desktop}\n    phone: ${p.phone}`),
    ...(ok.length === 0 ? ['  none'] : []), '',
    ...(held.length === 0 ? [] : ['Held, not shown:',
      ...held.map((p) => `  ${p.concept}: ${p.headline}: ${
        list(p.reasons).join('; ')}`)])];
}

/** Why `go` is refused on the previews: none stands, or a chosen
 * concept's preview did not pass. `chosen`: the ids named, if any. */
export function goPreviewProblems(order, body, chosen, read = readText) {
  if (!previewStands(order, body, read)) {
    return ['go: no concept preview stands for these five; run make '
      + 'concept-preview (LEDGER 4qe: no preview, no go)'];
  }
  const ok = passedIds(previewOf(order, read).doc);
  const five = approved(body).map((c) => c.id);
  const want = chosen.length > 0 ? chosen : five;
  if (chosen.length === 0 && ok.length < five.length) {
    return ['go: not every preview passed; name the concepts chosen '
      + `from the passed ones (--concept ${ok.join(',') || 'none'})`];
  }
  return want.filter((id) => !ok.includes(id)).map((id) => `go: the `
    + `preview of ${id} did not pass the floor gate (or there is none); `
    + 'the owner picks only from previews that passed');
}

/** The record of the made previews. */
export function recordOf(order, rows, docFile, model, started, cost) {
  return { artifact: PREVIEW, role: 'web-developer', kind: 'make',
    model, round: 1, files: [rel(docFile)], findings: 0, points: [],
    returns: 0, decidedBy: null, done: true, started,
    finished: uae(Date.now()), costUsd: Number(cost.toFixed(4)),
    orderFileVersion: order.orderVersion ?? 1 };
}

/** Takes an earlier preview off the order, kept in `superseded`. */
export function supersedePreview(order, fileName) {
  const old = list(order.records).filter((r) => r.artifact === PREVIEW);
  if (old.length === 0) return;
  const dir = path.join(dirOf(fileName), 'superseded');
  fs.mkdirSync(dir, { recursive: true });
  const at = new Date().toISOString().replace(/[:.]/g, '-');
  fs.writeFileSync(path.join(dir, `${at}-${PREVIEW}.records.json`),
    json({ records: old }));
  order.records = order.records.filter((r) => r.artifact !== PREVIEW);
  order.signed = list(order.signed).filter((a) => a !== PREVIEW);
}

/** A temporary folder for captures, removed after. */
export const tmpDir = () => fs.mkdtempSync(path.join(os.tmpdir(),
  'concept-preview-'));
