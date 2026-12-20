process.env.MF_USAGE_SERVICE ??= 'website';
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { parseArgs, problems } from './walkthrough.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const tool = path.join(here, 'walkthrough.mjs');

test('arguments: spec, flags and values are told apart', () => {
  const o = parseArgs(['s.json', '--brand', 'b.json', '--check']);
  assert.equal(o.spec, 's.json');
  assert.equal(o.brand, 'b.json');
  assert.ok(o.flags.has('--check'));
});

test('a render needs an output and sounds, or --silent', () => {
  const a = problems(parseArgs(['s.json', '--brand', 'b.json']));
  assert.match(a.join(), /--out/);
  assert.match(a.join(), /--sounds/);
  const b = problems(parseArgs(['s.json', '--brand', 'b.json', '--out',
    'o.mp4', '--silent']));
  assert.deepEqual(b, []);
  const c = problems(parseArgs(['s.json', '--brand', 'b.json', '--check']));
  assert.deepEqual(c, []);
});

test('a bad quality is refused', () => {
  const o = parseArgs(['s.json', '--brand', 'b.json', '--check',
    '--quality', 'best']);
  assert.match(problems(o).join(), /quality/);
});

test('--check refuses a spec that misses a part, naming it', () => {
  const dir = mkdtempSync(path.join(tmpdir(), 'wt-tool-'));
  const spec = path.join(dir, 'spec.json');
  const brand = path.join(dir, 'brand.json');
  writeFileSync(spec, JSON.stringify({ lang: 'en', device: 'phone' }));
  writeFileSync(brand, JSON.stringify({ name: 'X', colours: {
    ground: '#101820', ink: '#ffffff', accent: '#f2a900' },
  fonts: { display: 'DejaVu Sans', body: 'DejaVu Sans' } }));
  const r = spawnSync('node', [tool, spec, '--brand', brand, '--check'],
    { encoding: 'utf8' });
  assert.equal(r.status, 1);
  assert.match(r.stderr, /part 1 visual anchors/);
  assert.match(r.stderr, /part 5 virtual camera/);
  assert.match(execFileSync('node', [tool, '--help'], { encoding: 'utf8' }),
    /usage: walkthrough/);
});

function fixture(edit = (x) => x) {
  const dir = mkdtempSync(path.join(tmpdir(), 'wt-ok-'));
  const png = (n) => {
    const f = path.join(dir, `${n}.png`);
    execFileSync('ffmpeg', ['-v', 'error', '-y', '-f', 'lavfi', '-i',
      'color=c=0xdddddd:s=390x844', '-frames:v', '1', f]);
    return f;
  };
  const rc = (x, y, w, h) => ({ x, y, w, h });
  const spec = {
    lang: 'en', device: 'phone',
    anchors: { opening: 'A home screen, centred', refs: ['soft light'] },
    canvas: { format: '9:16', safe: 0.7, duration: 6, bpm: 96 },
    art: { background: '#101820', surface: '#1d2733', accent: '#f2a900',
      material: 'aluminium', lighting: 'one soft key',
      environment: 'studio-void' },
    choreography: { physics: 'snappy', beats: [
      { at: 1.2, verb: 'tap', screen: 'a', target: rc(60, 300, 270, 56) },
      { at: 2.4, verb: 'point', screen: 'a', target: rc(60, 520, 270, 56) },
      { at: 5.0, verb: 'tap', screen: 'b', target: rc(60, 400, 270, 56) }] },
    screens: [
      { id: 'a', file: png('a'), hold: 3, move: { kind: 'cut' } },
      { id: 'b', file: png('b'), hold: 3, move: { kind: 'crossfade' } }],
    camera: { rig: 'locked', lens: 'flat', moves: [] },
    words: [{ text: 'Book now', in: 0.3, out: 1.9 }],
    audio: { bed: 'foley', cues: [{ at: 1, cue: 'click' }] },
  };
  const brand = { name: 'X', colours: { ground: '#101820', ink: '#ffffff',
    accent: '#f2a900' }, fonts: { display: 'DejaVu Sans',
    body: 'DejaVu Sans' } };
  const sp = path.join(dir, 'spec.json');
  const bp = path.join(dir, 'brand.json');
  writeFileSync(sp, JSON.stringify(edit(spec)));
  writeFileSync(bp, JSON.stringify(brand));
  return { sp, bp };
}

test('--check says ok for a valid spec; cues must match the taps', () => {
  const { sp, bp } = fixture();
  const bad = spawnSync('node', [tool, sp, '--brand', bp, '--check'],
    { encoding: 'utf8' });
  assert.equal(bad.status, 1);
  assert.match(bad.stderr, /no click on the tap at 1.2/);
  const ok = spawnSync('node', [tool, sp, '--brand', bp, '--check',
    '--derive-cues'], { encoding: 'utf8' });
  assert.equal(ok.status, 0, ok.stderr);
  assert.match(ok.stdout, /ok: 9:16 en phone, 6 s, 3 beats, 2 sound cues/);
});

test('4pk: a spec that copies a reference note is refused', async () => {
  const { allNotes } = await import('./lib/note-overlap.mjs');
  const note = allNotes().find((n) => n.timeline.length > 2);
  const copied = note.timeline.map((e) => e.what).join(' ');
  const { sp, bp } = fixture((s) => ({ ...s,
    anchors: { ...s.anchors, opening: copied } }));
  const args = [tool, sp, '--brand', bp, '--check', '--derive-cues'];
  const r = spawnSync('node', args, { encoding: 'utf8' });
  assert.equal(r.status, 1);
  assert.match(r.stderr, /refused \(LEDGER 4pk\)/);
  const own = spawnSync('node', [...args, '--own', note.sha256],
    { encoding: 'utf8' });
  assert.equal(own.status, 0, own.stderr);
});
