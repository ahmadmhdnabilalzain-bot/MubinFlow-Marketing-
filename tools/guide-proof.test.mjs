// Proof for LEDGER 5aw with the real call builders and no paid call:
// the generation loop runs with a recording model, then the prompt
// fields and the fal request body are built. To keep the printed calls:
// GUIDE_PROOF_OUT=docs/proof/guide-calls-happy-wan.txt node --import tsx
//   --test tools/guide-proof.test.mjs
// GUIDE_PROOF_DIR=docs/proof keeps the picture models' calls.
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
const guideOf = (id) => loadRecords().find((r) => r.model === id).guide
  .map((g) => ({ g,
    text: fs.readFileSync(`${ROOT}/${g}`, 'utf8').trim() }));
const guide = guideOf(model);

// each picture model: its guide, its own dialect's fields and fal plan
const pictures = [{ model: 'flux_3_1', family: 'flux',
  head: '# Flux 3.1: how to write',
  fields: { aspect_ratio: '4:5', enable_prompt_expansion: false },
  plan: ['generate', (b) => ({ prompt: b.prompt, ...b.fields })] },
{ model: 'muse_image_2', family: 'muse-image',
  head: '# Muse Image 2: how to write for it',
  fields: { aspect_ratio: '4:5' },
  plan: ['generate', (b) => ({ prompt: b.prompt, ...b.fields })] },
{ model: 'nano_banana_3', family: 'nano-banana',
  head: '# Nano Banana 3: how to write for it',
  fields: { aspect_ratio: '4:5' },
  plan: ['generate', (b) => ({ prompt: b.prompt, ...b.fields })] }];

async function pictureCalls(model, out) {
  const log = [];
  await generate(job({ premakeConfig: openGate(), madeBy: 'gateway',
    kind: 'picture', model }), { config: config(false),
    model: fakeModel({}, log), render: fakeRender() });
  for (const c of log) {
    out.push(`== call: ${c.step}, ${c.task.length} characters`);
    for (const { g, text } of guideOf(model)) {
      out.push(`whole ${g}: ${c.task.includes(text) ? 'yes' : 'NO'}`);
    }
  }
  return log;
}

function pictureRequest(p, out) {
  const built = buildPrompt({ family: p.family, kind: 'product',
    aspect: '4:5', use: 'a product photograph for a feed advertisement',
    scene: 'it stands on a pale stone counter in a small bakery',
    subject: 'a plain tin, centred in the lower half',
    light: 'soft window light from the left' });
  out.push(`== builder prompt: ${built.prompt}`,
    `== builder fields ${JSON.stringify(built.fields)}`);
  const op = planFalOp(p.model, p.plan[0], p.plan[1](built),
    { check: { notes: [], sections: [] }, uploads: [] });
  out.push(`== fal plan ${JSON.stringify(op, (k, v) =>
    k === 'prompt' ? `${String(v).slice(0, 60)}...` : v)}`);
  assert.equal(op.model, p.model, op.message);
  return built;
}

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

for (const p of pictures) {
  test(`5aw: ${p.model}'s whole guide reaches its calls`, async () => {
    const out = [];
    const log = await pictureCalls(p.model, out);
    assert.ok(log.length >= 2);
    assert.doesNotMatch(out.join('\n'), /: NO$/m);
    assert.ok(log[0].task.includes(p.head));
    assert.deepEqual(pictureRequest(p, out).fields, p.fields);
    const dir = process.env.GUIDE_PROOF_DIR;
    if (dir) fs.writeFileSync(`${dir}/guide-calls-${p.family}.txt`,
      `${out.join('\n')}\n`);
  });
}
