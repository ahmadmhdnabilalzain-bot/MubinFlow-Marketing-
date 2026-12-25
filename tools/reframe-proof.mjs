// The proof run of the reframe, beats and hand-off steps, free and
// local: a test clip rendered by ffmpeg (a subject whose path is
// known), the three crops, the beats of the pulse bed with cuts
// snapped, the .otio files, and the .otio read back by the real
// OpenTimelineIO library when it is installed. It files its output in
// docs/verification/reframe/ and docs/verification/reframe.txt.
// Run: node --import tsx tools/reframe-proof.mjs. No paid call is made.
import 'tsx';
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync, spawnSync } from 'node:child_process';
import { reframeFilm, trackSubject } from './lib/reframe.mjs';
import { beatCuts, readBeats, BEDS } from './lib/beat-cuts.mjs';
import { handoffFiles } from './lib/edit-handoff.mjs';
import { motionRefusal } from './lib/social-motion.mjs';

const root = new URL('../', import.meta.url).pathname;
const dir = path.join(root, 'docs/verification/reframe');
fs.rmSync(dir, { recursive: true, force: true });
fs.mkdirSync(dir, { recursive: true });
const lines = [];
const say = (s = '') => { lines.push(s); console.log(s); };
const ff = (...a) => execFileSync('ffmpeg', ['-v', 'error', '-y', ...a]);
const SEC = 6;
const truth = (n) => [200 + 230 * n / 30, 300 + 120 * Math.sin(n / 15),
  240, 320];

say('Reframe, beats and hand-off: proof run (free, local, no order)');
say(`ran ${new Date().toISOString().slice(0, 10)} by node tools/`
  + 'reframe-proof.mjs');
say('Nothing here judges how the crops look: it records measures and '
  + 'files. A person looks at the grabs.');

// 1. the test clip
const film = path.join(dir, 'master.mp4');
ff('-f', 'lavfi', '-i', `gradients=s=1280x720:r=30:d=${SEC}:speed=0.02`,
  '-f', 'lavfi', '-i', `testsrc2=s=160x214:r=30:d=${SEC}`,
  '-filter_complex', "[0][1]overlay=x='140+150*t':y='200+80*sin(t*2)'",
  '-pix_fmt', 'yuv420p', '-c:v', 'libx264', '-crf', '24', film);
const tr = (n) => [140 + 150 * n / 30, 200 + 80 * Math.sin(n / 15), 160,
  214];
void truth;
say('\n1. Test clip: master.mp4, 1280 x 720, 30 fps, 6 s, made by ffmpeg '
  + '(a textured 160 x 214 subject drifting right and bobbing).');
const spec = { subject: { x: 140 / 1280, y: 200 / 720, w: 160 / 1280,
  h: 214 / 720 } };

// 2. the three crops
const t = await trackSubject(film, spec.subject);
const err = t.boxes.map((b, n) => Math.hypot(b[0] + b[2] / 2 - (tr(n)[0]
  + 80), b[1] + b[3] / 2 - (tr(n)[1] + 107)));
say('\n2. Reframe: OpenCV TrackerMIL (Apache-2.0), subject box given on '
  + 'frame 0.');
say(`   tracked centre against the known path over ${err.length} frames: `
  + `mean ${(err.reduce((a, b) => a + b) / err.length).toFixed(1)} px, `
  + `worst ${Math.max(...err).toFixed(1)} px, lost frames `
  + `${t.boxes.filter((b) => !b).length}`);
const r = await reframeFilm({ film, spec, id: 'edit', dir });
if (r.error) throw new Error(r.error);
for (const c of r.record.crops) {
  const inside = c.path.every((k) => {
    const b = tr(Math.round(k.t * 30));
    return b[0] >= k.x && b[1] >= k.y && b[0] + b[2] <= k.x + c.crop.w
      && b[1] + b[3] <= k.y + c.crop.h;
  });
  say(`   ${c.ratio}: crop ${c.crop.w} x ${c.crop.h}, biggest step `
    + `${c.measures.maxStepPx} px a frame, least room round the subject `
    + `${c.measures.minRoomPx} px, known subject box inside the crop at `
    + `every kept half second: ${inside ? 'yes' : 'NO'}`);
  say(`      film ${c.file}; frame grabs (start, middle, end) ${c.grab}`);
}
const big = await reframeFilm({ film, id: 'x', dir: fs.mkdtempSync(
  '/tmp/reframe-x-'), spec: { subject: { x: 0.05, y: 0.1, w: 0.8,
    h: 0.5 } } });
say(`   refused, subject too big for every crop: ${big.error}`);

// 3. the beats
const rec = await beatCuts({ id: 'edit', dir, seconds: SEC, spec: { bed:
  'pulse-120', cuts: [1.04, 2.3, 3.93] } });
if (rec.error) throw new Error(rec.error);
const b = rec.record;
say(`\n3. Beats: bed pulse-120 (${BEDS['pulse-120']}, synthesised, CC0).`);
say(`   found ${b.bpm} beats a minute, first beat ${b.firstBeat}s, `
  + `confidence ${b.confidence}`);
say(`   beat list (${b.beats.length} in the film): ${b.beats.join(' ')}`);
say(`   cut offers, every ${b.every} beats: ${b.offered.join(' ')}`);
for (const s of b.snapped) say(`   cut asked ${s.asked}s -> ${s.at}s `
  + `(moved ${s.shift}s)`);
for (const s of b.unsnapped) say(`   cut asked ${s.asked}s kept, ${s.reason}`);
ff('-f', 'lavfi', '-i', 'anoisesrc=d=8:c=white:r=22050:a=0.3', '-ac', '1',
  '/tmp/reframe-noise.wav');
say(`   refused, music with no beat: ${(await readBeats(
  '/tmp/reframe-noise.wav')).error}`);

// 4. the hand-off
const h = await handoffFiles({ film, id: 'edit', dir, reframe: r.record,
  beats: b });
if (h.error) throw new Error(h.error);
say(`\n4. Hand-off: ${h.files.join(', ')} (OpenTimelineIO JSON).`);
say(`   cuts at ${h.record.cuts.join(', ')} s; ${h.record.markers} markers `
  + '(beats and cut offers); the bed as an audio track.');
const py = spawnSync('python3', ['-c', `
import opentimelineio as otio, sys
for f in sys.argv[1:]:
    t = otio.adapters.read_from_file(f)
    v = t.video_tracks()[0]
    print('   OpenTimelineIO', otio.__version__, 'reads', f.split('/')[-1],
          '- video clips', len(list(v.find_clips())), 'audio tracks',
          len(t.audio_tracks()), 'markers', len(v.markers),
          'duration %.2f s' % t.duration().to_seconds())
`, ...h.files.map((f) => path.join(dir, f))], { encoding: 'utf8' });
say(py.status === 0 ? py.stdout.trimEnd() : '   the OpenTimelineIO '
  + 'library is not installed here; the files were not read by it');

// 5. the order's own gate
const bad = await motionRefusal({ family: 'geo', component: 'geo-route',
  props: { from: 'dubai', to: 'abu-dhabi', lang: 'en', duration: 60 },
  reframe: { subject: 'auto', ratios: ['2:1'] }, beats: { bed: 'rock' } });
say('\n5. The order refuses bad options before any render:');
for (const m of bad) say(`   ${m}`);
say('\nFiles: this text, the folder docs/verification/reframe/ (master '
  + 'clip, the three crops, their frame grabs, the beat list and the '
  + '.otio files).');
fs.writeFileSync(path.join(root, 'docs/verification/reframe.txt'),
  `${lines.join('\n')}\n`);
