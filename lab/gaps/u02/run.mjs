// Live run for U02 (LEDGER 4kg): the real flow tool on a website order,
// the real engine on a video order. Run:
//   node lab/gaps/u02/run.mjs > lab/gaps/u02/output.txt
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(here, '..', '..', '..');
const tool = path.join(root, 'tools', 'visual-flow.mjs');
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'u02-'));
const order = path.join(tmp, 'order.json');
const CHAIN = ['client-brief', 'research-dossier', 'marketing-strategy',
  'brand-guidelines', 'creative-direction', 'assessment-website',
  'website-brief'];
const rec = (artifact, o = {}) => ({ artifact, role: 'creative-director',
  kind: 'make', orderFileVersion: 1, points: [], costUsd: 0, ...o });

function run(label, record) {
  const rf = path.join(tmp, 'rec.json');
  fs.writeFileSync(rf, JSON.stringify(record));
  const r = spawnSync('node', [tool, 'step', order, rf], { encoding: 'utf8' });
  console.log(`## ${label}\n${r.stdout.trim()}${r.stderr.trim()}\n`);
}

console.log('# U02 live run: a test website order, the real flow tool\n');
console.log(spawnSync('node', [tool, 'init', order, '--signed',
  CHAIN.join(','), '--job', 'client'], { encoding: 'utf8' }).stdout.trim()
  + '\n');
run('W1 the set before any concept picture', rec('website-visuals',
  { role: 'generation-specialist' }));
run('W2a page design before the set', rec('website-design',
  { role: 'graphic-designer' }));
run('W2 animation concepts before the set', rec('website-motion',
  { role: 'web-developer' }));
run('W3 concept pictures before five approved concepts',
  rec('website-concept-pictures', { role: 'generation-specialist' }));
