// Cases of social-layers.mjs run under tsx (the studio is TypeScript);
// social-layers.test.mjs reads the JSON this prints. The doors are
// stand-ins that record what they were asked; the last case renders for
// real through the studio's composition route.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { buildComposition, catalogueSummary, motionRefusal, renderMotion,
  CANVAS } from './social-motion.mjs';
import { isMade, makeLayers, stubLayers } from './social-layers.mjs';

const out = {};
const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'layers-t-'));
const M = (component, props) => ({ family: 'made', component, props });
const ctx = { canvas: { width: 1080, height: 1920, fps: 30 },
  plateFile: '../assets/plates/x.png', frames: 150 };
const calls = [];
const doors = {
  assets: async (need) => { calls.push(['assets', need]); return '/a'; },
  shot: async (shot, o) => { calls.push(['shot', shot, o]);
    return { frames: 120 }; },
  footage: async () => ({ ok: true, file: '/w/clip.mp4' }),
  track: async (file, spec, o) => { calls.push(['track', file, spec, o]);
    return { lostAt: null, track: { width: 1080, height: 1920, fps: 30,
      frames: Array.from({ length: 150 }, (_, i) => ({ frame: i,
        found: true, x: 500 + i, y: 900 })) } }; },
  pin: async (t) => ({ width: t.width, height: t.height, fps: t.fps,
    points: t.frames.map((f) => [f.x, f.y]) }),
};
// the order's liquid clip: a test pattern stands in for a generated plate
const clipOf = (seconds) => {
  const at = path.join(tmp(), 'ink.mp4');
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'lavfi', '-i',
    `testsrc2=size=540x960:rate=30:duration=${seconds}`, '-pix_fmt',
    'yuv420p', at]);
  return { id: 'ink-plate', kind: 'clip', path: at, facts: { seconds } };
};
const files = { 'ink-plate': clipOf(5) };
const make = (motion, d = doors, given = files) => makeLayers({ motion,
  work: tmp(), ctx, doors: d, files: given });

out.made = ['liquid-flow', 'scene-3d', 'pinned-label', 'puppet-figure',
  'picture'].map((c) => isMade(M(c, {})));
out.stubs = ['liquid-flow', 'scene-3d', 'pinned-label', 'puppet-figure']
  .map((c) => stubLayers(M(c, {}))?.sources[0]?.kind ?? null);

const liq = await make(M('liquid-flow', { file: 'ink-plate' }));
out.liquid = { ok: liq.ok, sources: liq.made.sources };
out.liquidNone = await make(M('liquid-flow', { file: 'ink-plate' }), doors,
  {});
out.liquidShort = await make(M('liquid-flow', { file: 'ink-plate' }), doors,
  { 'ink-plate': clipOf(4) });

calls.length = 0;
const t3 = await make(M('scene-3d', { subject: 'text', text: 'Dubai',
  lang: 'en', flight: 'spline' }));
const shotCall = calls.find((c) => c[0] === 'shot');
out.three = { ok: t3.ok, source: t3.made.sources[0],
  transparent: shotCall[1].render.transparent,
  keys: shotCall[1].camera.path.keys.length,
  assets: calls.find((c) => c[0] === 'assets')[1] };
const bad = await make(M('scene-3d', { subject: 'text' }));
out.threeBad = bad;
const glb = await make(M('scene-3d', { subject: 'bottle', flight: 'orbit' }));
out.glb = { ok: glb.ok, assets: calls.filter((c) => c[0] === 'assets')
  .at(-1)[1] };

calls.length = 0;
const pin = await make(M('pinned-label', { text: { text: 'Al Seef',
  lang: 'en' }, x: 0.25, y: 0.75, drift: 'up' }));
out.pin = { ok: pin.ok, under: pin.made.under,
  source: pin.made.sources[0], tracked: pin.made.tracked,
  at: calls.find((c) => c[0] === 'track')[2].at,
  frames: calls.find((c) => c[0] === 'track')[3].frames,
  trackPoints: JSON.parse(pin.made.props.track).points.length };
const lost = await make(M('pinned-label', { text: { text: 'x', lang: 'en' } }),
  { ...doors, track: async () => ({ lostAt: 40,
    reason: 'the track is lost from frame 40: too few features' }) });
out.lost = lost;
const clipFail = await make(M('pinned-label', { text: { text: 'x',
  lang: 'en' } }), { ...doors, footage: async () => ({ ok: false,
  message: 'no clip' }) });
out.clipFail = clipFail;

const motion = M('pinned-label', { text: { text: 'Al Seef', lang: 'en' } });
const comp = buildComposition(motion, '../assets/plates/x.png', 150,
  { sources: pin.made.sources, under: pin.made.under, props: pin.made.props });
out.comp = { ids: comp.sources.map((s) => s.id),
  under: comp.tracks[0].clips[0].props.source,
  push: comp.tracks[0].clips[0].props.push,
  hasTrack: Boolean(comp.tracks[1].clips[0].props.track) };
const plain = buildComposition(M('puppet-figure', {}), 'p.png');
out.plain = { ids: plain.sources.map((s) => s.id),
  under: plain.tracks[0].clips[0].props.source };

out.refusals = {
  liquidOk: await motionRefusal(M('liquid-flow', { file: 'ink-plate' })),
  liquidBad: await motionRefusal(M('liquid-flow', { look: 'ink-marble' })),
  threeOk: await motionRefusal(M('scene-3d', { subject: 'text',
    text: 'Dubai', lang: 'en' })),
  threeDrawn: await motionRefusal(M('scene-3d', { subject: 'bottle' })),
  threeBad: await motionRefusal(M('scene-3d', { subject: 'text' })),
  pinOk: await motionRefusal(M('pinned-label', { text: { text: 'x',
    lang: 'en' } })),
  pinBad: await motionRefusal(M('pinned-label', { text: { text: 'x',
    lang: 'en' }, x: 2 })),
  puppetOk: await motionRefusal(M('puppet-figure', {})),
  puppetBad: await motionRefusal(M('puppet-figure', { motion: 'dance' })),
};
const cat = await catalogueSummary();
out.catalogue = ['liquid-flow', 'scene-3d', 'pinned-label', 'puppet-figure',
  'family `made`'].map((w) => cat.includes(w));

const dir = tmp();
const plate = fs.readFileSync(path.join(os.tmpdir(), 'layers-plate.png'));
const person = await renderMotion({ motion: M('puppet-figure', { motion:
  'wave' }), plate, id: 'pf', dir });
out.person = { ok: person.ok, message: person.message };
const r = await renderMotion({ motion: M('liquid-flow', { file:
  'ink-plate' }), plate, id: 'lq', dir, files });
out.real = { ok: r.ok, frames: r.measures?.framesWritten,
  film: r.ok && fs.statSync(r.film).size > 10_000, message: r.message };
console.log(JSON.stringify(out));
