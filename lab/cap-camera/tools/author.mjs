// node tools/author.mjs: write the Theatre state files from key tables.
import fs from 'node:fs';
import { pathState, revealState } from '../src/rig/author.js';

fs.mkdirSync('public/state', { recursive: true });
for (const [file, state] of [['camera', pathState()],
  ['reveal', revealState()]]) {
  const json = JSON.stringify(state, null, 1);
  fs.writeFileSync(`public/state/${file}.json`, json + '\n');
  console.log('wrote', file, json.length, 'bytes');
}
