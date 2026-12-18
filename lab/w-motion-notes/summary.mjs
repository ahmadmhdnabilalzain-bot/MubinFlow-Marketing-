// The pilot's notes, figures, word counts and cost, and the judge input
// built for two of the pilot videos (no model call is made here).
// node lab/w-motion-notes/summary.mjs <video ...>
import fs from 'node:fs';
import { contentOf } from '../../tools/lib/claude-ask.mjs';
import {
  hashOf, noteFor, wordFloor,
} from '../../tools/lib/motion-notes.mjs';
import { jobDir, readUsage } from '../../tools/lib/usage.mjs';

const files = process.argv.slice(2);
console.log('| video | s | fps | cuts | sound | LUFS | words | floor |');
console.log('|---|---|---|---|---|---|---|---|');
for (const f of files) {
  const bytes = new Uint8Array(fs.readFileSync(f));
  const n = noteFor(bytes, f);
  const m = n.measured;
  const label = f.split('/').slice(-2).join('/');
  console.log(`| ${label} | ${m.durationS} | ${m.fpsStated}/${m.fpsAverage}`
    + ` | ${m.cutCount} | ${m.hasAudio ? m.sampleRateHz : 'none'} `
    + `| ${m.loudnessLufs} | ${n.words} | ${wordFloor(m.durationS)} |`);
}
const dir = jobDir('lab/w-motion-notes/jobs', 'INT-motion-notes');
const lines = readUsage(dir).filter((l) => l.outcome === 'ok');
const cost = lines.reduce((s, l) => s + Number(l.costUsd), 0);
console.log(`\ncalls ${lines.length}, cost USD ${cost.toFixed(4)}, model `
  + `${[...new Set(lines.map((l) => l.model))].join(',')}`);
const probe = files.slice(0, 1).concat(files.slice(-1));
for (const f of probe) {
  const blocks = contentOf('(task)', [{ name: f.split('/').pop(),
    bytes: new Uint8Array(fs.readFileSync(f)) }]);
  console.log(`\n--- judge input for ${f.split('/').slice(-2).join('/')}: `
    + `${blocks.length} blocks, images ${blocks.filter((b) =>
      b.type === 'image').length}, hash ${hashOf(new Uint8Array(
      fs.readFileSync(f))).slice(0, 12)}`);
  console.log(blocks.map((b) => b.text).join('\n').slice(0, 1500));
}
