#!/usr/bin/env node
// Proof for LEDGER 5aw with the real call builders and no paid call:
// `node --import tsx tools/guide-proof.mjs happy_wan > out.txt` runs the
// generation loop with a recording model for a film, then builds the
// prompt fields and the fal request body, and prints what each got.
import fs from 'node:fs';
import { buildPrompt } from '../packages/media-gen/src/prompt-build.ts';
import { planFalOp } from '../packages/media-gen/src/fal-run.ts';
import { loadRecords, ROOT } from './lib/guide-coverage.mjs';
import { generate } from './lib/gen-loop.mjs';
import { config, fakeModel, fakeRender, job } from
  './lib/gen-loop-testkit.mjs';
import { openGate } from './lib/pre-make.mjs';

const model = process.argv[2] ?? 'happy_wan';
const rec = loadRecords().find((r) => r.model === model);
if (!rec) throw new Error(`no coverage record for ${model}`);
const guide = rec.guide.map((g) => ({ g,
  text: fs.readFileSync(`${ROOT}/${g}`, 'utf8').trim() }));

const log = [];
await generate(job({ premakeConfig: openGate(), madeBy: 'gateway',
  kind: 'film', model }), { config: config(false),
  model: fakeModel({}, log), render: fakeRender() });
for (const c of log) {
  console.log(`== call: ${c.step}, ${c.task.length} characters`);
  const files = c.task.match(/^### from .+$/gm) ?? [];
  console.log(`craft pages: ${files.map((f) => f.slice(9)).join('\n  ')}`);
  for (const { g, text } of guide) {
    console.log(`whole ${g}: ${c.task.includes(text) ? 'yes' : 'NO'}`);
  }
}
const first = log[0].task;
const at = first.indexOf('# Happy Wan: how to write');
console.log('== start of the guide as the writer receives it');
console.log(first.slice(at, at + 900));
const built = buildPrompt({ version: 1, family: 'happy-wan',
  mode: 'text', aspect: '9:16', seconds: 8, ending: 'resolve',
  sound: { mode: 'set', ambience: ['oven fan'] },
  shots: [{ size: 'medium', move: 'push-in', speed: 'slow',
    subject: 'a baker in a plain white apron',
    action: 'lifts a tray of bread from the oven', seconds: 8 }] });
console.log('== builder fields', JSON.stringify(built.fields ?? built));
const op = planFalOp(model, 'text-to-video', { prompt: built.prompt,
  duration: 8, resolution: '480p', aspect_ratio: '9:16', audio: true },
{ check: { notes: [], sections: [] }, uploads: [] });
console.log('== fal plan', JSON.stringify(op, (k, v) =>
  k === 'prompt' ? `${String(v).slice(0, 60)}...` : v));
