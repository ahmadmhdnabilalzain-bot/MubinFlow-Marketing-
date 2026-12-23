// Cases for the reframe, beats and hand-off steps of a reel's order
// (run under tsx by tools/reframe.test.mjs): a test clip made by
// ffmpeg with a subject whose path is known, the three crops of it,
// the refusals in words, the beats of the pulse bed with cuts snapped,
// the .otio written and read back, and one pass through the order's
// own render (renderMotion) with the three steps. Prints one JSON line.
import os from 'node:os';
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync, spawnSync } from 'node:child_process';
import { motionRefusal, renderMotion } from './social-motion.mjs';
import { reframeFilm, reframeRefusal } from './reframe.mjs';
import { fillGaps } from './reframe-path.mjs';
import { beatCuts, readBeats, snapCuts, BEDS } from './beat-cuts.mjs';
import { standInPng } from './social-pictures.mjs';

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'reframe-'));
const ff = (...a) => execFileSync('ffmpeg', ['-v', 'error', '-y', ...a]);
const out = {};

/** The test clip: 4 seconds at 1920 x 1080, a textured 240 x 320
 * subject drifting right and bobbing; its box on frame n is known. */
const truth = (n) => [200 + 230 * n / 30, 300 + 120 * Math.sin(n / 15),
  240, 320];
const film = path.join(tmp, 'master.mp4');
ff('-f', 'lavfi', '-i', 'gradients=s=1920x1080:r=30:d=4:speed=0.02',
  '-f', 'lavfi', '-i', 'testsrc2=s=240x320:r=30:d=4', '-filter_complex',
  "[0][1]overlay=x='200+230*t':y='300+120*sin(t*2)'", '-pix_fmt',
  'yuv420p', '-c:v', 'libx264', film);
const spec = { subject: { x: 200 / 1920, y: 300 / 1080, w: 240 / 1920,
  h: 320 / 1080 } };
const r = await reframeFilm({ film, spec, id: 't', dir: tmp });
out.crops = r.record?.crops.map((c) => ({ ratio: c.ratio, size: c.crop,
  room: c.measures.minRoomPx, step: c.measures.maxStepPx,
  files: [c.file, c.grab].every((f) => fs.existsSync(path.join(tmp, f))),
  // the true box inside the crop at every kept half-second
  inside: c.path.every((k) => {
    const b = truth(Math.round(k.t * 30));
    return b[0] >= k.x && b[1] >= k.y && b[0] + b[2] <= k.x + c.crop.w
      && b[1] + b[3] <= k.y + c.crop.h;
  }) }));
out.error = r.error;
// the refusals in words
const big = await reframeFilm({ film, id: 'b', dir: tmp, spec: { subject:
  { x: 0.05, y: 0.1, w: 0.7, h: 0.5 }, ratios: ['9:16'] } });
const some = await reframeFilm({ film, id: 's', dir: tmp, spec: { subject:
  { x: 0.1, y: 0.28, w: 0.36, h: 0.3 } } });
out.refusals = { everyCrop: big.error, oneCrop: some.record?.refused,
  made: some.record?.crops.map((c) => c.ratio),
  spec: [reframeRefusal({ subject: 'me' }), reframeRefusal({ subject:
    'auto', ratios: ['2:1'] }), reframeRefusal({ subject: 'auto', x: 1 }),
  reframeRefusal({ subject: 'auto' })],
  lost: fillGaps([[0, 0, 9, 9], ...Array(20).fill(null), [9, 0, 9, 9]],
    30, 100, 100).why,
  gone: fillGaps([[200, 0, 9, 9], [300, 0, 9, 9]], 30, 100, 100).why };
// beats: the bed, the snapped cuts, a bed with no beat
const b = await beatCuts({ id: 'b', dir: tmp, seconds: 5, spec: { bed:
  'pulse-120', cuts: [1.03, 2.2, 3.9] } });
out.beats = { bpm: b.record.bpm, conf: b.record.confidence > 5,
  snapped: b.record.snapped, unsnapped: b.record.unsnapped,
  offered: b.record.offered, file: fs.existsSync(path.join(tmp,
    'b-beats.json')), beds: Object.keys(BEDS) };
ff('-f', 'lavfi', '-i', 'anoisesrc=d=8:c=white:r=22050:a=0.3', '-ac', '1',
  path.join(tmp, 'noise.wav'));
out.noBeat = (await readBeats(path.join(tmp, 'noise.wav'))).error;
out.snap = snapCuts({ beats: [0, 0.5, 1] }, [0.52, 0.8], 0.12);
// the order's own render, with the three steps, on the studio
// a headline stands where the drawn map route did
const geo = { family: 'type-in-motion', component: 'headline', props: {
  text: { text: 'Dubai', lang: 'en' }, size: 96, y: 0.4 } };
const order = { ...geo, reframe: { subject: { x: 0.3, y: 0.3, w: 0.4,
  h: 0.2 }, ratios: ['4:5', '1:1'] }, beats: { bed: 'pulse-96', cuts:
  [2.4] }, handoff: true };
out.order = { good: await motionRefusal(order),
  badRatio: await motionRefusal({ ...geo, reframe: { subject: 'auto',
    ratios: ['2:1'] } }), badBed: await motionRefusal({ ...geo, beats:
    { bed: 'rock' } }), badHandoff: await motionRefusal({ ...geo,
    handoff: 'yes' }) };
const d2 = path.join(tmp, 'order');
fs.mkdirSync(d2);
const g = await renderMotion({ motion: order, plate: standInPng(72),
  id: 'g', dir: d2 });
out.rendered = { ok: g.ok, message: g.message, files: g.more?.files,
  keys: Object.keys(g.more?.record ?? {}),
  errors: Object.entries(g.more?.record ?? {}).filter(([, v]) => v.error)
    .map(([k, v]) => `${k}: ${v.error}`) };
const otio = (f) => JSON.parse(fs.readFileSync(path.join(d2, f), 'utf8'));
const m = otio('g-master.otio');
const { fromOtio } = await import('../../packages/edit/src/otio.ts');
out.otio = { schema: m.OTIO_SCHEMA, tracks: m.tracks.children
  .map((t) => t.kind), markers: m.tracks.children[0].markers.length,
  clips: m.tracks.children[0].children.length,
  back: fromOtio(m).tracks[0].items.length,
  crops: m.metadata.mubinflow.handoff.crops.map((c) => c.ratio),
  perCrop: fs.readdirSync(d2).filter((f) => /^g-\dx\d\.otio$/.test(f)) };
const kinds = JSON.stringify(m).match(/"OTIO_SCHEMA": ?"Clip\.\d"/g);
out.clipSchemas = [...new Set(kinds)];
// the real OpenTimelineIO library, where it is installed
const py = spawnSync('python3', ['-c', 'import sys, opentimelineio as o;'
  + 't = o.adapters.read_from_file(sys.argv[1]);'
  + 'print(len(list(t.video_tracks()[0].find_clips())),'
  + 'len(t.audio_tracks()), len(t.video_tracks()[0].markers))',
  path.join(d2, 'g-master.otio')], { encoding: 'utf8' });
out.realOtio = py.stderr.includes('No module named') ? null
  : py.stdout.trim();
console.log(JSON.stringify(out));
