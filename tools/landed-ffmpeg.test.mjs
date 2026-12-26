// Checks that the FFmpeg mastery unit landed (LEDGER 4gs): the shared
// pack, its holders, the motion-design pointer, the evals and the two
// scripts with their cases.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { checkProbe, format }
  from '../skills/ffmpeg/scripts/check-probe-spec.mjs';
import spec from '../skills/ffmpeg/scripts/spec-social-9x16.mjs';
import { buildPass2, parseMeasurement }
  from '../skills/ffmpeg/scripts/loudnorm-pass2.mjs';
import { runScriptTests } from './lib/script-test.mjs';

const PACK = 'skills/ffmpeg';
const read = (p) => fs.readFileSync(p, 'utf8');
const HOLDERS = ['film-editor', 'colour-grading', 'compositing', 'sound-design',
  'generation-specialist', 'quality-reviewer', 'creative-director',
  'graphic-designer', 'social-media-manager'];
const TOPICS = fs.readdirSync(PACK)
  .filter((f) => f.endsWith('.md') && f !== 'SKILL.md' && f !== 'sources.md');

test('the pack has the topic files, all routed, and 35 sources', () => {
  assert.ok(TOPICS.length >= 25, `${TOPICS.length} topic files`);
  const router = read(`${PACK}/SKILL.md`);
  for (const t of TOPICS) assert.ok(router.includes(`(${t})`), t);
  const sources = read(`${PACK}/sources.md`).match(/^## S\d+$/gm) ?? [];
  assert.ok(sources.length >= 35, `${sources.length} sources`);
});

test('the test bench says what was run and what the build lacks', () => {
  const bench = read(`${PACK}/test-bench.md`);
  assert.match(bench, /ffmpeg 6\.1\.1/);
  assert.match(bench, /\[not in this build\]/);
  assert.match(bench, /libvmaf/);
});

test('every holder links the pack and stays within 250 lines', () => {
  for (const h of HOLDERS) {
    const text = read(`skills/${h}/SKILL.md`);
    assert.ok(text.includes('(../ffmpeg/SKILL.md)'), `${h} links ffmpeg`);
    assert.ok(text.split('\n').length <= 251, `${h} within 250 lines`);
  }
});

test('the pack is listed as a shared pack in org/packs.json', () => {
  const packs = JSON.parse(read('org/packs.json')).packs;
  assert.equal(packs.ffmpeg.kind, 'shared');
  assert.ok(packs.ffmpeg.minTopicFiles >= 25);
});

test('motion-design keeps editly and points to the pack', () => {
  const text = read('skills/motion-design/tool-ffmpeg-assembly.md');
  assert.match(text, /editly/);
  assert.ok(text.includes('(../ffmpeg/SKILL.md)'));
});

test('at least 32 questions, each naming a file that exists', () => {
  const dir = 'evals/ffmpeg';
  let n = 0;
  for (const f of fs.readdirSync(dir).filter((x) => /^questions/.test(x))) {
    const text = read(path.join(dir, f));
    n += (text.match(/^### Q/gm) ?? []).length;
    for (const m of text.matchAll(/^File: `([^`]+)`/gm)) {
      assert.ok(fs.existsSync(path.join(PACK, m[1])), m[1]);
    }
  }
  assert.ok(n >= 32, `${n} questions`);
});

test('the spec checker passes a good probe and prints each failure', () => {
  const good = { streams: [
    { codec_type: 'video', codec_name: 'h264', pix_fmt: 'yuv420p',
      width: 1080, height: 1920, avg_frame_rate: '30/1',
      color_space: 'bt709' },
    { codec_type: 'audio', codec_name: 'aac', sample_rate: '48000',
      channels: 2 }],
  format: { format_name: 'mov,mp4,m4a,3gp,3g2,mj2', duration: '6' } };
  assert.equal(format(checkProbe(good, spec)), 'PASS');
  const bad = structuredClone(good);
  bad.streams[0].width = 1920;
  bad.streams.pop();
  const out = format(checkProbe(bad, spec));
  assert.match(out, /FAIL video\.width: got 1920, want 1080/);
  assert.match(out, /FAIL audio: got "missing"/);
});

test('the loudness helper builds a command and refuses silence', () => {
  const m = parseMeasurement('{"input_i":"-20.1","input_tp":"-9.0",'
    + '"input_lra":"6.0","input_thresh":"-30.5","target_offset":"0.1"}');
  const r = buildPass2(m, { I: -14, TP: -1, LRA: 11 },
    { in: 'a.mp4', out: 'b.mp4' });
  assert.match(r.command, /measured_I=-20.1/);
  assert.deepEqual(r.warnings, []);
  const silent = parseMeasurement('{"input_i":"-inf","input_tp":"-inf",'
    + '"input_lra":"0","input_thresh":"-70","target_offset":"0"}');
  assert.throws(() => buildPass2(silent, {}, { in: 'a', out: 'b' }));
});

test('the script cases beside the scripts pass', () => {
  const dir = `${PACK}/scripts`;
  runScriptTests(...fs.readdirSync(dir).filter((n) => n.endsWith('.test.mjs'))
    .map((n) => `${dir}/${n}`));
});
