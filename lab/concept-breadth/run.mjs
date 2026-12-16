// Live proof (LEDGER 4ku, 4lb, 4lj, 4ll): the rejected five of job
// C-0001-J001 go through the real flow tool on a temp copy and are
// refused, each fault named; a hand-made set of five whole page designs
// (five-designs.json) passes; the owner's drop reaches the lessons loop by
// code. No model is called. The rejected set was written before the new
// fields existed, so the copy takes headline and statement from the set's
// own notes (concepts-r3.md) and, from the owner's finding, one message,
// one lead belief and one real approval screen in all five, and a suite
// narrowed to one product.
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
  c.leadBelief = c.message;
  c.statement = n.match(/Why it fits MubinFlow: (S\d+)/)?.[1] ?? 'S1';
  c.screenIds = c.product.led ? ['approval-screen'] : [];
  c.suite = { live: ['Marketing'], coming: [], how: 'one feature' };
  delete c.product;
}
doc.body.sourcesRead = ['marketing-strategy', 'creative-direction',
  'product-screen-inventory'].map((source) => ({ source }));
const docFile = path.join(tmp, 'document.json');
fs.writeFileSync(docFile, JSON.stringify(doc, null, 2));
const flow = JSON.parse(fs.readFileSync(path.join(cz, 'flow-order.json'),
  'utf8'));
const CHAIN = ['client-brief', 'research-dossier', 'marketing-strategy',
  'brand-guidelines', 'assessment-website', 'website-brief'];
const rec = path.join(tmp, 'rec.json');
const GOOD = 'lab/gaps/U03/review.md';
const record = (o) => fs.writeFileSync(rec, JSON.stringify({ artifact:
  'website-concept', role: 'creative-director', kind: 'sign-off',
  orderFileVersion: 1, points: [], reviewFile: GOOD, ...o }));
const order = path.join(tmp, 'order.json');
const init = () => run(tool, 'init', order, '--signed', CHAIN.join(','),
  '--job', 'agency-only', '--read', 'lab/visual-flow/business-read.md',
  '--read-by', 'strategist', '--read-signed-by', 'creative-director');

console.log('# 1. The rejected five of C-0001-J001, through the flow tool\n');
const approved = doc.body.landingConcepts.filter((c) => c.status
  === 'approved');
console.log('approved concepts, as filed on the temp copy:');
for (const c of approved) {
  console.log(`- ${c.id}: ${c.statement}; headline "${c.headline}"; `
    + `screens ${c.screenIds.join(', ')}`);
}
console.log('');
show('init (our own site; the chain has no creative-direction)', init());
record({});
show('the old five signed (faults: shared headline, message, lead belief, '
  + 'screen; no whole design; one product; no bench)',
run(tool, 'step', order, rec, '--doc', docFile));
record({ reviewFile: undefined });
show('the same with no Gemini review file (the taste gate)',
  run(tool, 'step', order, rec, '--doc', docFile));
const none = structuredClone(doc);
for (const c of none.body.landingConcepts) {
  c.status = 'rejected';
  c.rejectedWhy = 'dropped';
}
const noneFile = path.join(tmp, 'none.json');
fs.writeFileSync(noneFile, JSON.stringify(none));
record({ kind: 'make' });
show('a fully rejected round is stored as a version (E)',
  run(tool, 'step', order, rec, '--doc', noneFile));

console.log('# 2. Five whole page designs, made by hand as a fixture\n');
const five = JSON.parse(fs.readFileSync(path.join(here,
  'five-designs.json'), 'utf8'));
const fiveFile = path.join(here, 'five-designs.json');
init();
record({ kind: 'make' });
show('awaiting the owner\'s go: whole designs, the bench recorded',
  run(tool, 'step', order, rec, '--doc', fiveFile));
const twin = structuredClone(five);
const [a, b] = twin.body.landingConcepts;
b.layout = a.layout;
b.palette = a.palette;
b.headline = `${a.headline}.`;
const twinFile = path.join(tmp, 'twin.json');
fs.writeFileSync(twinFile, JSON.stringify(twin));
init();
show('planted: two designs with one layout, palette and headline',
  run(tool, 'step', order, rec, '--doc', twinFile));
const one = structuredClone(five);
one.body.landingConcepts[2].suite = { live: ['Marketing'], coming: [],
  how: 'one product' };
one.body.landingConcepts[3].headline = 'Certified in Riyadh, with AI';
const oneFile = path.join(tmp, 'one.json');
fs.writeFileSync(oneFile, JSON.stringify(one));
init();
show('planted: one concept covers a single product; one breaks fixed facts',
  run(tool, 'step', order, rec, '--doc', oneFile));
const lost = path.join(tmp, 'lost.json');
const beaten = JSON.parse(fs.readFileSync(path.join(here,
  'bench-fixture.json'), 'utf8'));
for (const l of Object.keys(beaten.mapping)) {
  beaten.scores[l].premium = beaten.mapping[l] === 'ours' ? 2 : 9;
}
fs.writeFileSync(lost, JSON.stringify(beaten));
const lose = structuredClone(five);
lose.body.conceptReview.bench = path.relative(root, lost);
const loseFile = path.join(tmp, 'lose.json');
fs.writeFileSync(loseFile, JSON.stringify(lose));
init();
show('planted: the blind bench is lost to the owner\'s five',
  run(tool, 'step', order, rec, '--doc', loseFile));

console.log('# 3. The owner drops the old five: by code\n');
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
