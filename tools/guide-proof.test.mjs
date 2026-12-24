// Proof for LEDGER 5aw with the real call builders and no paid call:
// the generation loop runs with a recording model, then the prompt
// fields and the fal request body are built. To keep the printed calls:
// GUIDE_PROOF_OUT=docs/proof/guide-calls-happy-wan.txt node --import tsx
//   --test tools/guide-proof.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { buildPrompt } from '../packages/media-gen/src/prompt-build.ts';
import { planFalOp } from '../packages/media-gen/src/fal-run.ts';
import { loadRecords, ROOT } from './lib/guide-coverage.mjs';
import { generate } from './lib/gen-loop.mjs';
import { config, fakeModel, fakeRender, job } from
  './lib/gen-loop-testkit.mjs';
import { openGate } from './lib/pre-make.mjs';

const model = 'happy_wan';
const rec = loadRecords().find((r) => r.model === model);
const guide = rec.guide.map((g) => ({ g,
  text: fs.readFileSync(`${ROOT}/${g}`, 'utf8').trim() }));

async function calls(out) {
  const log = [];
  await generate(job({ premakeConfig: openGate(), madeBy: 'gateway',
    kind: 'film', model }), { config: config(false),
    model: fakeModel({}, log), render: fakeRender() });
  for (const c of log) {
    out.push(`== call: ${c.step}, ${c.task.length} characters`);
    const files = c.task.match(/^### from .+$/gm) ?? [];
    out.push(`craft pages: ${files.map((f) => f.slice(9)).join('\n  ')}`);
    for (const { g, text } of guide) {
      out.push(`whole ${g}: ${c.task.includes(text) ? 'yes' : 'NO'}`);
    }
  }
  const at = log[0].task.indexOf('# Happy Wan: how to write');
  out.push('== start of the guide as the writer receives it',
    log[0].task.slice(at, at + 900));
  return log;
}

function request(out) {
  const built = buildPrompt({ version: 1, family: 'happy-wan',
    mode: 'text', aspect: '9:16', seconds: 8, ending: 'resolve',
    sound: { mode: 'set', ambience: ['oven fan'] },
    shots: [{ size: 'medium', move: 'push-in', speed: 'slow',
      subject: 'a baker in a plain white apron',
      action: 'lifts a tray of bread from the oven', seconds: 8 }] });
  out.push(`== builder fields ${JSON.stringify(built.fields)}`);
  const op = planFalOp(model, 'text-to-video', { prompt: built.prompt,
    duration: 8, resolution: '720p', aspect_ratio: '9:16', audio: true },
  { check: { notes: [], sections: [] }, uploads: [] });
  out.push(`== fal plan ${JSON.stringify(op, (k, v) =>
    k === 'prompt' ? `${String(v).slice(0, 60)}...` : v)}`);
  return built;
}

test('5aw: the whole guide reaches every call of its model', async () => {
  const out = [];
  const log = await calls(out);
  assert.equal(log.length, 3);
  assert.doesNotMatch(out.join('\n'), /: NO$/m);
  assert.equal(request(out).fields.audio, true);
  const file = process.env.GUIDE_PROOF_OUT;
  if (file) fs.writeFileSync(file, `${out.join('\n')}\n`);
});
