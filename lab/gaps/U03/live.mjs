// Live run of the flow gates (LEDGER 4kg) on a test website order for
// our own site: a step with no order file, with a stale one, then a
// signed one, with the real Gemini creative-director review (review.md)
// as the judgement file. Run: node lab/gaps/U03/live.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { gateProblems } from '../../../tools/lib/step-gates.mjs';
import { judgementProblems } from '../../../tools/gemini-review.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(here, '..', '..', '..');
const org = JSON.parse(fs.readFileSync(path.join(root, 'org/org.json')));
const agents = org.agents.map((a) => a.id);
const filed = path.join(here, 'jobs/internal/INT-u03-flow-gates/records.json');
const readFile = (f) => (fs.existsSync(path.join(root, f))
  ? fs.readFileSync(path.join(root, f), 'utf8') : null);
const ctx = { orderVersion: 3, businessVersion: 2, agents,
  businessRead: { file: 'lab/gaps/U03/business-read.md', version: 2,
    writtenBy: 'strategist', signedBy: 'creative-director' } };
const base = { artifact: 'website-concept', role: 'creative-director',
  kind: 'review', model: 'gemini-4-carbon', judgement: 'route',
  reviewFile: 'lab/gaps/U03/review.md', recommendation: 'Route 1',
  recommendedBy: 'creative-director', points: [] };
const records = [];

function attempt(label, rec, c = ctx) {
  const bad = [...gateProblems(rec, c), ...judgementProblems(rec, readFile)];
  console.log(`## ${label}`);
  if (bad.length) bad.forEach((b) => console.log(`REFUSED ${b}`));
  else { records.push(rec); console.log(`RECORDED ${rec.artifact} ` +
    `${rec.kind} by ${rec.role} (order file v${rec.orderFileVersion})`); }
  console.log('');
}
attempt('1. no order file version', { ...base });
attempt('2. a stale order file (v2, the order is at v3)',
  { ...base, orderFileVersion: 2 });
attempt('3. no signed business read',
  { ...base, orderFileVersion: 3 }, { ...ctx, businessRead: null });
attempt('4. no gemini-review file',
  { ...base, orderFileVersion: 3, reviewFile: undefined });
attempt('5. the lead named as the recommender',
  { ...base, orderFileVersion: 3, recommendedBy: 'lead' });
attempt('6. a third patch, unflagged', { ...base, orderFileVersion: 3,
  patches: [1, 2, 3].map((n) => ({ round: n, what: 'spacing' })) });
attempt('7. the owner asked to choose a tagline', { ...base,
  orderFileVersion: 3, ownerQuestions: [{ kind: 'copy',
    text: 'Which tagline do you prefer?' }] });
attempt('8. signed: order file v3, signed read, gemini review',
  { ...base, orderFileVersion: 3, businessRead: ctx.businessRead });
fs.writeFileSync(filed, JSON.stringify(records, null, 2) + '\n');
console.log(`filed ${records.length} record(s): ${path.relative(root, filed)}`);
