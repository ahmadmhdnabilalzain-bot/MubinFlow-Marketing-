// LEDGER 5bb, 4tl, 5ad: a website's "3D made in advance" files its own
// model by the one road, and the build takes no other. The paid services
// are stood in at the network, so the real gate meters and prices them.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { openGate } from './lib/pre-make.mjs';
import { config, fakeModel } from './lib/gen-loop-testkit.mjs';
import { modelProblems, recordFile } from './lib/motion-model.mjs';
import { motionMaker } from './lib/website-motion-maker.mjs';
import { planFromRecords } from './lib/rich-media-record.mjs';
import { jobDir, readUsage } from './lib/usage.mjs';
import { useTestPool } from './lib/clean-testkit.mjs';

useTestPool();
import { dryRun, fakeRender, findBpy, orderCtx }
  from './lib/motion-model-testkit.mjs';

const bpy = findBpy();

/** queue.fal.run and its file store, answering without a paid call. */
function falStandIn(glb, calls) {
  const json = (v) => new Response(JSON.stringify(v),
    { headers: { 'content-type': 'application/json' } });
  return async (url, init = {}) => {
    const u = String(url);
    if (init.method === 'POST') calls.push(u);
    if (u.startsWith('https://files/')) return new Response(glb);
    const mesh = /hunyuan/.test(u);
    if (init.method === 'POST') {
      return json({ request_id: `r${calls.length}`,
        status_url: `${u}/status`, response_url: `${u}/result` });
    }
    if (u.endsWith('/status')) return json({ status: 'COMPLETED' });
    return json(mesh ? { model_glb: { url: 'https://files/m.glb' } }
      : { images: [{ url: 'https://files/p.png' }], usage: {
        prompt_tokens: 50, completion_tokens: 1120 } });
  };
}

test('a dry run files the model, renders it and passes the build check',
  { skip: !bpy && 'no bpy' }, async () => {
    // the real Blender cleans the mesh; the 24-view render is stood in
    // here (minutes on a CPU) and runs in the recorded proof
    const run = await dryRun({ vendor: falStandIn,
      config: config(false), ask: fakeModel(),
      premake: openGate(), motionRender: fakeRender });
    const { r, ctx, root, calls } = run;
    assert.ok(r.records, r.message);
    const glb = path.join(path.dirname(ctx.file), 'motion/model/model.glb');
    assert.deepEqual(modelProblems(glb, root), []);
    const rec = JSON.parse(fs.readFileSync(recordFile(glb), 'utf8'));
    assert.match(rec.prompt, /Studio product photograph/);
    assert.equal(rec.licence.termsUrl, 'https://fal.ai/terms');
    // two pictures and one mesh were asked, each on a priced usage line
    const lines = readUsage(jobDir(root, ctx.jobNumber));
    // one picture and one mesh: nothing is bought twice
    assert.equal(calls.filter((u) => /nano-banana/.test(u)).length, 1);
    assert.equal(calls.filter((u) => /hunyuan/.test(u)).length, 1);
    const fal = lines.filter((l) => l.provider === 'fal' && l.costUsd > 0);
    assert.equal(fal.length, 2, JSON.stringify(lines));
    assert.ok(r.cost >= 0.375, `cost ${r.cost}`);
    const plan = planFromRecords({ ...ctx.order,
      records: [...ctx.order.records, ...r.records] }, run.build(r), root);
    assert.deepEqual(plan.problems, []);
    // the model changed since it was filed: the build refuses it
    fs.appendFileSync(glb, 'x');
    const after = planFromRecords({ ...ctx.order,
      records: [...ctx.order.records, ...r.records] }, run.build(r), root);
    assert.match(after.problems.join(' '), /checksum/);
  });

test('an unfiled or hand-made model is refused', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'model-'));
  const glb = path.join(dir, 'model.glb');
  assert.match(modelProblems(glb)[0], /not there/);
  fs.writeFileSync(glb, 'hand-made');
  assert.match(modelProblems(glb)[0], /unfiled, refused/);
  fs.writeFileSync(recordFile(glb), JSON.stringify({ madeBy: 'a hand' }));
  const why = modelProblems(glb).join(' ');
  assert.match(why, /not made by/);
  assert.match(why, /checksum/);
  assert.match(why, /no licence/);
});

test('an unfiled model on the order is not used: the road is asked',
  async () => {
    const ctx = orderCtx();
    const glb = path.join(path.dirname(ctx.file), 'hand.glb');
    fs.writeFileSync(glb, 'hand-made');
    ctx.order.records.push({ artifact: 'model-3d', kind: 'make',
      files: [glb], madeBy: 'gateway-picture+image-to-3d+blender-clean' });
    let asked = 0;
    const r = await motionMaker({ motionRender: async () => {},
      blenderClean: () => {}, config: null,
      jobsRoot: path.dirname(ctx.file),
      ask: async () => { asked += 1; throw new Error('road asked'); } })(ctx);
    assert.match(r.message, /road asked/);
    assert.equal(asked, 1);
  });

test('while the review is held (4ts) nothing is filed or rendered',
  async () => {
    const run = await dryRun({ vendor: falStandIn,
      config: config(true), ask: fakeModel(),
      premake: openGate(), motionRender: async () => assert.fail('render'),
      blenderClean: () => assert.fail('clean') });
    assert.match(run.r.message, /no model is filed/);
  });
