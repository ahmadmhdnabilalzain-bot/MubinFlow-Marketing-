// Live proof (LEDGER 4ku, 4lb): the rejected five of job C-0001-J001 go
// through the real flow tool on a temp copy and are refused; then the
// owner's drop reaches the lessons loop by code. The rejected set was
// written before the new fields existed, so the copy takes them from the
// set's own notes (concepts-r3.md: headline, statement) and from the
// owner's finding: one message, one real approval screen in all five.
// Run: node --import tsx lab/concept-breadth/run.mjs > output.txt
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(here, '..', '..');
const cz = path.join(root, 'lab/client-zero/work/website-concept');
const tool = path.join(root, 'tools/visual-flow.mjs');
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'breadth-'));
const run = (...a) => spawnSync('node', a, { encoding: 'utf8', cwd: root });
const show = (label, r) => console.log(`## ${label}\n${(r.stdout
  + r.stderr).trim()}\n`);

const doc = JSON.parse(fs.readFileSync(path.join(cz, 'v1.json'), 'utf8'));
const notes = fs.readFileSync(path.join(cz, 'concepts-r3.md'), 'utf8');
const notesOf = (id) => notes.split(/^## /m).find((b) => b.startsWith(id))
  ?? '';
const OWNER_MESSAGE = 'You approve every piece.';
for (const c of doc.body.landingConcepts) {
  const n = notesOf(c.id);
  c.headline = n.match(/^Headline: (.+)$/m)?.[1] ?? '';
  c.message = c.headline === '' ? '' : OWNER_MESSAGE;
  c.statement = n.match(/Why it fits MubinFlow: (S\d+)/)?.[1] ?? 'S1';
  const led = c.product.led;
  c.product = { ...c.product, shows: led ? 'product' : 'none',
    screenIds: led ? ['approval-screen'] : [] };
}
const docFile = path.join(tmp, 'document.json');
fs.writeFileSync(docFile, JSON.stringify(doc, null, 2));
const flow = JSON.parse(fs.readFileSync(path.join(cz, 'flow-order.json'),
  'utf8'));

console.log('# The rejected five of C-0001-J001, through the flow tool\n');
const approved = doc.body.landingConcepts.filter((c) => c.status
  === 'approved');
console.log('approved concepts, as filed on the temp copy:');
for (const c of approved) {
  console.log(`- ${c.id}: ${c.statement}; headline "${c.headline}"; `
    + `screens ${c.product.screenIds.join(', ')}`);
}
console.log('');
const order = path.join(tmp, 'order.json');
show('init (our own site, the signed chain)', run(tool, 'init', order,
  '--signed', flow.signed.join(','), '--job', 'agency-only', '--read',
  'lab/visual-flow/business-read.md', '--read-by', 'strategist',
  '--read-signed-by', 'creative-director'));
const rec = path.join(tmp, 'rec.json');
fs.writeFileSync(rec, JSON.stringify({ artifact: 'website-concept',
  role: 'creative-director', kind: 'sign-off', orderFileVersion: 1,
  points: [], reviewFile: 'lab/gaps/U03/review.md' }));
show('the concept step signed with the five approved',
  run(tool, 'step', order, rec, '--doc', docFile));

const noReview = path.join(tmp, 'rec2.json');
fs.writeFileSync(noReview, JSON.stringify({ artifact: 'website-concept',
  role: 'creative-director', kind: 'sign-off', orderFileVersion: 1,
  points: [] }));
show('the same step with no Gemini review file (the taste gate)',
  run(tool, 'step', order, noReview, '--doc', docFile));

const out = path.join(tmp, 'dropped');
show('the owner drops the five: by code, with the owner\'s reason',
  run('--import', 'tsx', path.join(root, 'tools/drop-concepts.mjs'),
    docFile, '--client', flow.client, '--ids', approved.map((c) => c.id)
      .join(','), '--reason', 'All five carry one headline, one real '
      + 'approval screen and one message; only the scenery differs '
      + '(LEDGER 4ku).', '--out', out));
const lessons = JSON.parse(fs.readFileSync(path.join(out, 'lessons.json'),
  'utf8'));
fs.writeFileSync(path.join(here, 'lessons.json'),
  JSON.stringify(lessons, null, 2) + '\n');
console.log('lessons filed (also lab/concept-breadth/lessons.json):');
for (const l of lessons) {
  console.log(`- ${l.id.slice(0, 24)}: ${l.status}, ${l.trigger}, by `
    + `${l.proposedBy}, ground ${l.ground}, client ${l.client}`);
  for (const q of l.quotes ?? []) console.log(`    "${q.slice(0, 100)}"`);
}
