// LEDGER 4pa, 4pb, 4pc: pictures only by Nano Banana 3, video only by
// Muse Video 2.0 and Happy Wan. Fails when the allow-list changes shape,
// when a removed model's name appears in a generation path outside a
// listed exemption, or when the scan itself stops seeing a planted one.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {
  listProblems, offListHits, OFF_LIST,
} from './lib/gen-models.mjs';

const list = () => JSON.parse(fs.readFileSync('org/gen-models.json'));

test('4pa, 4pc: the allow-list is exactly the five models', () => {
  assert.deepEqual(listProblems(list()), []);
  const bad = list();
  bad.video.push({ id: 'kling_3', ledger: '4pa', names: ['kling_3'] });
  assert.match(listProblems(bad).join(), /must be exactly happy_wan/);
  const pic = list();
  pic.picture[0].id = 'gpt_image';
  assert.match(listProblems(pic).join(),
    /exactly flux_3_1,muse_image_2,nano_banana_3/);
});

test('4pa, 4pc: each model has its provider and an endpoint per function',
  () => {
    const l = list();
    for (const m of [...l.picture, ...l.video]) {
      assert.equal(m.provider, 'fal');
      assert.ok(m.functions.length >= 2, m.id);
    }
    const none = list();
    none.video[0].provider = 'someone';
    assert.match(listProblems(none).join(), /not on fal/);
    const bare = list();
    bare.video[1].functions[0].endpoint = '';
    assert.match(listProblems(bare).join(), /no endpoint/);
  });

test('4pa, 4pc: the schemas held cover every function, and no more', () => {
  const s = JSON.parse(fs.readFileSync(
    'packages/media-gen/src/fal-schemas.json'));
  const l = list();
  const want = [...l.picture, ...l.video].flatMap((m) =>
    m.functions.map((f) => f.endpoint)).sort();
  const have = Object.keys(s.endpoints).filter((e) =>
    !e.includes('/prime/')).sort();
  assert.deepEqual(have, want);
  assert.equal(Object.keys(s.endpoints).length, want.length + 5);
});

test('4pa, 4pc: no removed model is named in a generation path', () => {
  assert.deepEqual(offListHits('.', list().exemptions ?? []), []);
});

test('FIX-GREEN-2: the exemptions lift the pool and rival notes, not a '
  + 'generation path', () => {
  const ex = list().exemptions;
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'gm-'));
  for (const [rel, text, hit] of [
    ['org/pool-baseline.json', '"samples-cinema-kling-2.md": "9f4f"', 0],
    ['org/rival-gaps/x.json', '{"rival": "kling"}', 0],
    ['org/pricing.json', '{"model": "kling-video/v4.0"}', 1],
    ['packages/x/src/a.ts', 'const m = "seedance-2.5";', 1],
    ['tools/c.mjs', "const v = 'veo-3.1';", 1]]) {
    fs.mkdirSync(path.dirname(path.join(root, rel)), { recursive: true });
    fs.writeFileSync(path.join(root, rel), text);
    assert.equal(offListHits(root, ex).filter((h) => h.startsWith(rel))
      .length, hit, rel);
  }
  fs.rmSync(root, { recursive: true });
});

test('4pa, 4pc: the scan sees a planted model in each generation path',
  () => {
    const root = fs.mkdtempSync(path.join(os.tmpdir(), 'gm-'));
    for (const [rel, text] of [
      ['packages/x/src/a.ts', 'const m = "seedance-2.5";'],
      ['packages/x/scripts/b.ts', 'model: "gpt-image-2.6"'],
      ['tools/c.mjs', "const v = 'kling-video/v4.0';"],
      ['org/d.json', '{"model": "veo-3.1"}'],
      ['packages/x/src/e.ts', 'prices["alibaba/wan-3.0/text-to-video"]']]) {
      fs.mkdirSync(path.dirname(path.join(root, rel)), { recursive: true });
      fs.writeFileSync(path.join(root, rel), text);
    }
    const hits = offListHits(root, []);
    assert.equal(hits.length, 5, hits.join('\n'));
    // An exemption with a reason lifts one file only.
    assert.equal(offListHits(root, [{ path: 'org/d.json' }]).length, 4);
    // Tests may name a removed model, to assert it is refused.
    fs.mkdirSync(path.join(root, 'packages/x/tests'), { recursive: true });
    fs.writeFileSync(path.join(root, 'packages/x/tests/f.test.ts'),
      'seedance');
    assert.equal(offListHits(root, []).length, 5);
    fs.rmSync(root, { recursive: true });
  });

test('4pa, 4pc: the allowed models are not on the off-list', () => {
  for (const e of [...list().picture, ...list().video]) {
    for (const n of e.names) {
      assert.equal(OFF_LIST.find((r) => r.test(n)), undefined, n);
    }
  }
});

test('4pa: Muse Video 2 is the only Muse; others are off-list', () => {
  const m = list().video.find((e) => e.id === 'muse_video_2_0');
  assert.equal(m.name, 'Muse Video 2');
  for (const n of ['muse_video_1', 'meta/muse-video-1/text-to-video',
    'meta/muse-video-3/text-to-video', 'fal-ai/muse-pose']) {
    assert.ok(OFF_LIST.some((r) => r.test(n)), n);
  }
  const bad = structuredClone(list());
  bad.video[0].names.push('meta/muse-video-1/text-to-video');
  assert.ok(listProblems(bad).length > 0);
  const named = structuredClone(list());
  named.video.find((e) => e.id === 'muse_video_2_0').name = 'Muse';
  assert.ok(listProblems(named).some((x) => /Muse Video 2/.test(x)));
});

test('4pa: lip-sync is removed: no adapter file, no provider row', () => {
  const src = fs.readdirSync('packages/media-gen/src');
  const gone = /^(lipsync-|sync-|adapter-sync|prices-sync)/;
  assert.deepEqual(src.filter((f) => gone.test(f)), []);
  const clear = JSON.parse(fs.readFileSync('org/provider-clearance.json'));
  assert.ok(!JSON.stringify(clear).includes('"sync"'));
  assert.ok(!(list().exemptions ?? []).some((e) => /lipsync/i
    .test(e.area ?? '')));
});
