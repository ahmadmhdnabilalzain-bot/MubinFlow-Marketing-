#!/usr/bin/env node
// Free scripted walk of the lifecycle: prints the rounds in which
// artifacts can start, for a client who came by a proposal and one who
// did not. Nothing is made and no model runs.
//   node tools/lifecycle-walk-run.mjs [artifact ...]
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadLifecycle } from './lib/split.mjs';
import { walk } from './lib/lifecycle-walk.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const org = JSON.parse(fs.readFileSync(path.join(root, 'org/org.json')));
const life = loadLifecycle(root, org).data.artifacts;
const watch = process.argv.slice(2);
const names = watch.length > 0 ? watch
  : ['proposal-draft', 'client-brief', 'cost-model', 'proposal'];

for (const [label, held] of [['came by a proposal', ['came-by-proposal']],
  ['came by self-serve', []]]) {
  const { rounds, stuck } = walk(life, held);
  console.log(`# ${label}: ${rounds.length} rounds, ${stuck.length} stuck`);
  rounds.forEach((r, i) => {
    const hit = r.filter((id) => names.includes(id));
    if (hit.length > 0) console.log(`round ${i + 1}: ${hit.join(', ')}`);
  });
  if (stuck.length > 0) {
    console.log(`stuck: ${stuck.join(', ')}`);
    process.exitCode = 1;
  }
}
