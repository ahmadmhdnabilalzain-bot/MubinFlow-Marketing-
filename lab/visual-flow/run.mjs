// Live run of the picture steps (LEDGER 4kg): the real flow tool, five
// concepts written by a subagent, the ranking by Gemini (review.md).
// Run: node lab/visual-flow/run.mjs > lab/visual-flow/output.txt
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const tool = path.join(here, '..', '..', 'tools', 'visual-flow.mjs');
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'vflow-'));
const order = path.join(tmp, 'order.json');
const { concepts } = JSON.parse(fs.readFileSync(
  path.join(here, 'concepts.json'), 'utf8'));

// Ranks as Gemini gave them in review.md (concept, rank, bar).
const RANK = [['endless-loop', 1, 'premium'], ['company-frame', 2, 'premium'],
  ['sector-windows', 3, 'not premium'], ['built-in-layers', 4, 'not premium'],
  ['connected-board', 5, 'not premium']];
const body = (winner, list = concepts) => ({ body: { concepts: list,
  ranking: RANK.map(([concept, rank, bar]) => ({ concept, rank, bar })),
  choice: { winner, approvedBy: 'creative-director' } } });
const rec = (artifact, o = {}) => ({ artifact, role: 'creative-director',
  kind: 'sign-off', orderFileVersion: 1, points: [], costUsd: 0, ...o });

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

const init = spawnSync('node', [tool, 'init', order, '--client', 'fictional',
  '--signed', 'brand-guidelines,website-concept'], { encoding: 'utf8' });
console.log(init.stdout.trim() + '\n');
run('1 set before a chosen concept picture',
  rec('website-visuals', { role: 'generation-specialist', kind: 'make' }));
run('2 four concepts', rec('website-concept-pictures'),
  body('endless-loop', concepts.slice(0, 4)));
run('3 approval by the web-developer', rec('website-concept-pictures',
  { role: 'web-developer' }), body('endless-loop'));
run('4 decided by the owner', rec('website-concept-pictures',
  { decidedBy: 'owner' }), body('endless-loop'));
run('5 a not premium winner', rec('website-concept-pictures'),
  body('sector-windows'));
run('6 five concepts, premium winner, creative-director',
  rec('website-concept-pictures', { costUsd: 0.1451 }),
  body('endless-loop'));
run('7 motion before an approved set',
  rec('website-motion', { role: 'web-developer', kind: 'make' }));
run('8 the set after the chosen concept picture',
  rec('website-visuals', { role: 'generation-specialist', kind: 'make' }));
fs.copyFileSync(order, path.join(here, 'order.json'));
