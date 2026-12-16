// Live run of the concept and picture steps (LEDGER 4kg, 4kz): the real
// flow tool, concepts written and reviewed by subagents (concepts.json).
// Part A is the real case: eight concepts, three approved, so the flow
// refuses. Part B uses the contract's fictional, valid fixtures to show
// what the flow accepts and refuses on the way to a choice.
// Run: node lab/visual-flow/run.mjs > lab/visual-flow/output.txt
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(here, '..', '..');
const tool = path.join(root, 'tools', 'visual-flow.mjs');
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'vflow-'));
const order = path.join(tmp, 'order.json');
const CHAIN = ['client-brief', 'research-dossier', 'marketing-strategy',
  'brand-guidelines', 'creative-direction', 'assessment-website',
  'website-brief'];
const join = (v) => Array.isArray(v) ? v.map(join) : v && typeof v ===
  'object' ? (v.$lines ? v.$lines.map(join).join(' ') : Object.fromEntries(
    Object.entries(v).map(([k, x]) => [k, join(x)]))) : v;
const fixture = (id) => join(JSON.parse(fs.readFileSync(path.join(root,
  `packages/contract/tests/fixtures/marketing/${id}.json`), 'utf8')));
const rec = (artifact, o = {}) => ({ artifact, role: 'creative-director',
  kind: 'sign-off', orderFileVersion: 1, points: [], costUsd: 0,
  reviewFile: 'lab/gaps/U03/review.md', ...o });

function run(label, record, doc) {
  const rf = path.join(tmp, 'rec.json');
  fs.writeFileSync(rf, JSON.stringify(record));
  const args = [tool, 'step', order, rf];
  if (doc) {
    const df = path.join(tmp, 'doc.json');
    fs.writeFileSync(df, JSON.stringify(doc));
    args.push('--doc', df);
  }
  const r = spawnSync('node', args, { encoding: 'utf8' });
  console.log(`## ${label}\n${r.stdout.trim()}${r.stderr.trim()}\n`);
}
function pick(label) {
  const pf = path.join(tmp, 'pick.json');
  fs.writeFileSync(pf, JSON.stringify({ pick: 'drum-glow', order: ['drum-glow',
    'cup-layers', 'bean-path', 'quoz-map', 'sack-skyline'] }));
  const r = spawnSync('node', [tool, 'pick', order, pf], { encoding: 'utf8' });
  console.log(`## ${label}\n${r.stdout.trim()}${r.stderr.trim()}\n`);
}
const init = (signed, job = 'client') => console.log(spawnSync('node', [tool,
  'init', order, '--signed', signed.join(','), '--job', job, '--read',
  'lab/visual-flow/business-read.md', '--read-by', 'strategist',
  '--read-signed-by', 'creative-director'],
{ encoding: 'utf8' }).stdout.trim() + '\n');

// ---- A: the real case, MubinFlow's landing page ----
console.log('# A. the real eight concepts (the loop is not finished)\n');
const real = JSON.parse(fs.readFileSync(path.join(here, 'concepts.json'),
  'utf8')).concepts.map(({ picture, comments, ...c }) => c);
const realDoc = { body: { landingConcepts: real, conceptComments: [],
  business: { software: true },
  conceptReview: { job: 'agency-only' },
  sourcesRead: [{ source: 'marketing-strategy' }] } };
init(CHAIN.slice(0, 6), 'agency-only');
run('A1 concept with the chain incomplete (no website-brief)',
  rec('website-concept', { kind: 'make' }));
init(CHAIN, 'agency-only');
run('A2 sign-off with three approved of eight, one source cited',
  rec('website-concept'), realDoc);
run('A3 a picture step before the concepts are approved',
  rec('website-concept-pictures', { role: 'generation-specialist',
    kind: 'make' }));

// ---- B: fictional, valid fixtures ----
console.log('# B. the mechanics on the fictional valid fixtures\n');
const concept = fixture('website-concept');
const pics = fixture('website-concept-pictures');
init(CHAIN);
run('B1 concept signed with the client go: eight written, five approved, sources cited',
  rec('website-concept'), concept);
run('B1a a client job that shows its concepts to the client',
  rec('website-concept'), (() => { const c = structuredClone(concept);
    c.body.conceptReview.shownToClient = true; return c; })());
pick('B1b the client picks before the five pictures exist');
run('B2 concept-pictures signed by the maker (generation-specialist)',
  rec('website-concept-pictures', { role: 'generation-specialist' }), pics);
run('B3 concept-pictures signed by the web-developer',
  rec('website-concept-pictures', { role: 'web-developer' }), pics);
run('B4 decided by the owner',
  rec('website-concept-pictures', { decidedBy: 'owner' }), pics);
run('B6 signed by the creative director',
  rec('website-concept-pictures'), pics);
pick('B6a the client picks among the five pictures');
run('B7 motion before an approved set',
  rec('website-motion', { role: 'web-developer', kind: 'make' }));
run('B8 the set after the chosen concept picture',
  rec('website-visuals', { role: 'generation-specialist', kind: 'make' }));

// a point the creative director raised and nobody answered
init(CHAIN);
run('B9 an open point of the creative director, then the next step',
  rec('website-concept', { kind: 'make', points: [{ id: 'P1',
    raisedBy: 'creative-director', kind: 'blocking', status: 'open' }] }));
run('B9b the next step is blocked by it',
  rec('website-concept-pictures', { role: 'generation-specialist',
    kind: 'make' }));


// ---- C: our own site, with the owner's go ----
console.log('# C. our own site (agency-only): the owner reviews\n');
const own = structuredClone(concept);
const SUITE = { live: ['Marketing', 'Insurance Brokers'], coming: [
  'Projects Management', 'Legal', 'F&B', 'Event Management',
  'Facilities Management', 'Factories'], how: 'one wall of the suite' };
for (const c of own.body.landingConcepts) c.suite = SUITE;
own.body.conceptReview = { job: 'agency-only',
  bench: 'lab/visual-flow/bench-fixture.json' };
init(CHAIN, 'agency-only');
run('C1 concept signed with no owner go', rec('website-concept'), own);
own.body.conceptReview.ownerGo = { sheet: 'sheets/five-concepts.pdf',
  set: ['bean-path', 'drum-glow', 'quoz-map', 'cup-layers', 'sack-skyline'],
  fingerprint: '7746eb63a07fd', by: { name: 'The owner', role: 'owner' },
  date: '2026-12-19' };
run('C2 concept signed with the owner\'s go on the five',
  rec('website-concept'), own);
run('C3 the pictures follow', rec('website-concept-pictures',
  { role: 'generation-specialist', kind: 'make' }));
pick('C4 a client selection on our own site');
