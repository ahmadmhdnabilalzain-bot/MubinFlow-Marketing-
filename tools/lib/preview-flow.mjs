// The concept preview in the flow (LEDGER 4qe): what the order holds
// of it, what the sign-off reads, and `make <order> concept-preview`.
// Every concept the website-concept step files gets a coded page,
// captured on desktop and phone and judged by the floor gate before
// anyone sees it. No preview, no sign-off; the creative director signs
// off only with previews that passed; a held concept is never listed
// with a capture.
import { cardPickOf, cardPictureProblems } from './card-pick.mjs';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { ownerJudges } from './judge-by.mjs';
import { pictureFaultsOnFile } from './cheap-look/gate.mjs';
import { madeProblems } from './picture-record.mjs';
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

const ARABIC_RUN = new RegExp('[\\u0600-\\u06FF\\u0750-\\u077F\\u08A0-'
  + '\\u08FF\\uFB50-\\uFDFF\\uFE70-\\uFEFF][\\u0600-\\u06FF\\u0750-'
  + '\\u077F\\u08A0-\\u08FF\\uFB50-\\uFDFF\\uFE70-\\uFEFF\\s\\p{P}\\d]*',
'gu');

/** A concept's headlines as `show` gives them (LEDGER 4qg): the English
 * headline (the headline's Latin part) and the Arabic ones as text (the
 * Arabic runs of its headline, message and lead belief). */
export function headlinesOf(c) {
  const head = String(c?.headline ?? '');
  const english = head.replace(ARABIC_RUN, ' ').replace(/\s+/g, ' ')
    .replace(/^[\s|/\-\u2013\u2014:.,]+|[\s|/\-\u2013\u2014:.,]+$/g, '');
  const arabic = [head, c?.message, c?.leadBelief].flatMap((t) =>
    String(t ?? '').match(ARABIC_RUN) ?? []).map((x) => x.trim())
    .filter(Boolean);
  return { english, arabic: [...new Set(arabic)] };
}

/** The lines `show` prints for the previews: the passed ones with the
 * PNG path, the English headline and the Arabic headlines as text, then
 * the held ones with their reasons in plain words and no image.
 * `concepts`: the filed concepts, for their headlines. */
export function previewLines(doc, concepts = []) {
  const rows = list(doc?.body?.previews);
  const ok = rows.filter((p) => p.outcome === 'passed');
  const wait = rows.filter((p) => p.outcome === 'awaiting-owner');
  const held = rows.filter((p) => p.outcome === 'held');
  const by = (id) => list(concepts).find((c) => c.id === id);
  return ['Previews that passed the floor gate (one image each, English '
    + 'only; the Arabic headlines are the text beside it):',
  ...ok.flatMap((p) => {
    const h = headlinesOf(by(p.concept) ?? { headline: p.headline });
    return [`  ${p.concept}: ${h.english || p.headline}`,
      `    image: ${p.image}`,
      ...(h.arabic.length > 0 ? [`    Arabic headlines: ${h.arabic
        .join(' | ')}`] : [])];
  }),
  ...(ok.length === 0 ? ['  none'] : []), '',
  ...(wait.length === 0 ? [] : ['Awaiting the owner (no model judged them; '
    + 'hard checks ran):', ...wait.map((p) => `  ${p.concept}: ${p.headline}`
    + `\n    image: ${p.image}\n    checks: ${list(p.hardChecks).join(' | ')}`),
  '']),
  ...(held.length === 0 ? [] : ['Held, not shown:',
    ...held.map((p) => `  ${p.concept}: ${p.headline}: ${
      list(p.reasons).join('; ')}`)])];
}

/** The last prompt of a concept's prompt file (each round's is under
 * its own `=== round n ... ===` line). */
export function lastPrompt(text) {
  const parts = String(text).split(/^=== round [^\n]*===\n/m);
  return (parts.at(-1) ?? '').trim();
}

/** Why the creative director's sign-off of the concept is refused on
 * the previews: none stands, or none of the five passed the floor gate
 * (a concept whose preview was held is not carried forward). */
export function signoffPreviewProblems(order, body, read = readText) {
  // card path (4yg): the picture the owner picked is the preview
  if (cardPickOf(order)) return cardPictureProblems(order);
  if (!previewStands(order, body, read)) {
    return ['sign-off: no concept preview stands for these five; run make '
      + 'concept-preview (LEDGER 4qe: no preview, no sign-off)'];
  }
  const { doc, file } = previewOf(order, read);
  const rows = list(doc?.body?.previews);
  // every picture shown was made by a picture seat (4sf, 5bc)
  const job = path.dirname(path.dirname(path.resolve(file)));
  const unmade = rows.filter((p) => p.image).flatMap((p) => madeProblems(
    path.resolve(job, p.image)).map((x) => `sign-off: ${p.concept}: ${x}`));
  if (unmade.length > 0) return unmade;
  // 5co: no picture is signed off without a clear review of its bytes
  const cheap = rows.filter((p) => p.image && p.outcome !== 'held')
    .flatMap((p) => pictureFaultsOnFile(path.resolve(job, p.image))
      .map((x) => `sign-off: ${p.concept}: ${x}`));
  if (cheap.length > 0) return cheap;
  // judgeBy owner (4xe, 4xl): the creative director signs off the seen
  // concepts; the owner's pick comes after, so awaiting-owner stands
  if (ownerJudges(order)) {
    return rows.some((p) => p.outcome !== 'held') ? [] : ['sign-off: every '
      + 'preview was held; the concepts go back before the owner sees them'];
  }
  return passedIds(doc).length > 0 ? [] : ['sign-off: no preview passed '
    + 'the floor gate; the concepts go back before any picture call'];
}

/** The record of the made previews. */
export function recordOf(order, rows, docFile, model, started, cost) {
  return { artifact: PREVIEW, role: 'generation-specialist', kind: 'make',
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
