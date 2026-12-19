// `show` and `go` of tools/visual-flow.mjs (LEDGER 4ld, 4lc): the owner
// sees the five concepts the creative director approved, in plain text,
// and gives the go that lets the picture steps start. The go carries the
// sheet shown, the set and the fingerprint of the five, and the owner as
// who gave it; a concept changed after it needs a new sheet and a new go.
import fs from 'node:fs';
import path from 'node:path';
import { conceptFingerprint } from './step-loop.mjs';
import { readText } from './read-text.mjs';
import { uaeToday } from './uae-today.mjs';
import {
  goPreviewProblems, lastPrompt, passedIds, previewLines, previewOf,
  previewStands,
} from './preview-flow.mjs';

const list = (v) => (Array.isArray(v) ? v : []);
const write = (p, v) => fs.writeFileSync(p, JSON.stringify(v, null, 2) + '\n');
const SHEET = 'website-concept-sheet.md';

function refuse(bad) {
  for (const b of bad) console.log(`REFUSED ${b}`);
  process.exitCode = 1;
}

/** The made concept the order records, with its file; or why not. */
function recorded(order) {
  const rec = list(order.records).findLast((r) =>
    r.artifact === 'website-concept');
  const file = rec?.files?.[0];
  const text = file ? readText(file) : null;
  if (!text) return { why: 'no website-concept is recorded on the order' };
  const doc = JSON.parse(text);
  if (doc.body?.conceptReview?.awaitingGo !== true) {
    return { why: 'the recorded concept is not awaiting the owner\'s go' };
  }
  return { rec, file, doc };
}

/** One concept for a reader who is not a designer: what it says and
 * how the page looks and moves. */
function conceptText(c, n) {
  return [`${n}. ${c.headline}  [${c.id}]`, `   Idea: ${c.centralIdea}`,
    `   Says: ${c.message}`, `   Belief: ${c.leadBelief}`,
    `   Look: ${c.lookAndFeel}`, `   Page order: ${c.layout.join(' > ')}`,
    `   Colours: ${c.palette.join(', ')}`, `   Hero: ${c.heroTreatment}`,
    `   Products: ${c.suite.how}`, `   Moves: ${c.motion}`].join('\n');
}

/** The sheet the owner is shown, as text; ends with the fingerprint the
 * go will carry. `previews`: the concept-preview document (LEDGER 4qe):
 * the previews that passed with their captures, then the held ones. */
export function sheetOf(body, previews) {
  const five = list(body.landingConcepts).filter((c) =>
    c.status === 'approved');
  return [`The five landing concepts for our own site, approved by the `
    + 'creative director.', '', ...five.map((c, i) => conceptText(c, i + 1))
    .flatMap((t) => [t, '']), ...previewLines(previews, five), '',
  `Set: ${five.map((c) => c.id).sort().join(', ')}`,
  `Fingerprint: ${conceptFingerprint(list(body.landingConcepts))}`, ''
  ].join('\n');
}

/** `show <order>`: prints the five and files the sheet beside the order. */
export function showCommand(file, deps) {
  const order = deps.read(file);
  const got = recorded(order);
  if (got.why) return refuse([`show: ${got.why}`]);
  if (!previewStands(order, got.doc.body)) return refuse(['show: no '
    + 'concept preview stands for these five; run make concept-preview '
    + '(LEDGER 4qe: the owner sees the previews, not words alone)']);
  const text = sheetOf(got.doc.body, previewOf(order).doc);
  const out = path.join(path.dirname(path.resolve(file)), 'docs', SHEET);
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, text);
  console.log(text);
  console.log(`Sheet filed at ${path.relative(process.cwd(), out)}. `
    + 'The owner\'s go: go <order> --by <name> --said "<the owner\'s '
    + 'words>".');
}

/** What the go records of each chosen concept (LEDGER 4qh): its id, the
 * path of its preview image, its fingerprint and its last image prompt;
 * the later steps are given them as the reference. */
function chosenPreviews(order, body, ids, file) {
  const dir = path.dirname(path.resolve(file));
  const rows = list(previewOf(order).doc.body.previews);
  return ids.map((id) => {
    const row = rows.find((r) => r.concept === id);
    const text = row?.prompt ? readText(path.join(dir, row.prompt)) ?? ''
      : '';
    return { concept: id, image: row.image, fingerprint: conceptFingerprint(
      list(body.landingConcepts).filter((c) => c.id === id)),
    prompt: lastPrompt(text) };
  });
}

/** The go as the document holds it, or why it cannot be given. */
function goOf(order, got, opts, file, now) {
  const sheet = path.join(path.dirname(path.resolve(file)), 'docs', SHEET);
  const body = got.doc.body;
  const fp = conceptFingerprint(list(body.landingConcepts));
  const bad = [];
  if (order.job !== 'agency-only') {
    bad.push('go: only our own site has the owner\'s go (a client job '
      + 'shows no concept to the client)');
  }
  if (order.ownerGo) bad.push('go: the owner has already given the go');
  const chosen = String(opts.concept ?? '').split(',').map((x) => x.trim())
    .filter(Boolean);
  bad.push(...goPreviewProblems(order, body, chosen));
  if (typeof opts.by !== 'string' || opts.by.trim() === '') {
    bad.push('go: --by <the owner\'s name> is needed');
  }
  if (typeof opts.said !== 'string' || opts.said.trim() === '') {
    bad.push('go: --said "<the owner\'s words>" is needed; the lead '
      + 'does not give the go');
  }
  const shown = fs.existsSync(sheet) ? fs.readFileSync(sheet, 'utf8') : '';
  if (!shown.includes(`Fingerprint: ${fp}`)) {
    bad.push('go: the owner has not been shown these five (run show '
      + 'first); a concept changed after it needs a new sheet');
  }
  if (bad.length > 0) return { bad };
  const ids = chosen.length > 0 ? chosen : passedIds(previewOf(order).doc);
  const previews = chosenPreviews(order, body, ids, file);
  const empty = previews.filter((p) => p.prompt === '').map((p) => p.concept);
  if (empty.length > 0) return { bad: [`go: the prompt file of ${empty
    .join(', ')} is not on disk; the go records the last prompt (LEDGER 4qh)`
  ] };
  return { go: { previews, sheet: path.relative(process.cwd(), sheet),
    set: list(body.landingConcepts).filter((c) => c.status === 'approved')
      .map((c) => c.id), fingerprint: fp, chosen: chosen.length > 0
      ? chosen : passedIds(previewOf(order).doc),
    by: { name: opts.by.trim(), role: 'owner' },
    date: uaeToday(now) } };
}

/** `go <order> --by <name> --said <words>`: records the owner's go on
 * the five shown, as the concept's sign-off, through the flow's gates. */
export function goCommand(file, opts, deps) {
  const order = deps.read(file);
  const got = recorded(order);
  if (got.why) return refuse([`go: ${got.why}`]);
  const { go, bad } = goOf(order, got, opts, file, deps.now);
  if (bad) return refuse(bad);
  const body = { ...got.doc.body, conceptReview: {
    ...got.doc.body.conceptReview, ownerGo: go } };
  const at = new Date().toISOString();
  const rec = { ...got.rec, kind: 'sign-off', verdict: 'approved',
    files: [got.file], findings: 0, points: [], returns: 0,
    decidedBy: null, done: true, costUsd: 0, finished: at,
    ownerWords: opts.said.trim().slice(0, 300) };
  const { needs, producer, row } = deps.needsOf('website-concept', order);
  const why = deps.refusals(order, rec, { body }, needs, producer, row);
  if (why.length > 0) return refuse(why);
  write(path.resolve(got.file), { envelope: got.doc.envelope, body });
  order.records.push(rec);
  order.signed = [...new Set([...order.signed, 'website-concept'])];
  order.ownerGo = { chosen: go.previews };
  deps.write(file, order);
  console.log(`RECORDED website-concept sign-off: the go of ${go.by.name} `
    + `on ${go.set.length} concepts (${go.fingerprint})`);
}
