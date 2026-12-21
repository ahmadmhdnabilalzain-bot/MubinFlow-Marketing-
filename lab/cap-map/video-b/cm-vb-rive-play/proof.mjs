// Re-runs the proof of cm-vb-rive-play through our real probeRive and
// renderRive: a state machine in two states, then plain timeline
// animations, one named and one first. Needs the Rive runtime
// (RIVE_RUNTIME_DIR, or @rive-app/canvas installed) and a Chromium.
//   node --import tsx lab/cap-map/video-b/cm-vb-rive-play/proof.mjs
//     [outDir]     (default: this folder)
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const rive = await import(path.join(here,
  '../../../../packages/studio/src/rive/index.ts'));
const file = path.join(here, 'source', 'birb.riv');
const out = process.argv[2] ?? here;
const size = { width: 384, height: 384, frames: 60, fps: 30 };

const line = (name, r) => console.log(`${name}: ${r.frames.length} frames `
  + `${r.width}x${r.height} @${r.fps}fps artboard="${r.artboard}" `
  + `machine=${JSON.stringify(r.stateMachine)} `
  + `animation=${JSON.stringify(r.animation)} `
  + `inputs=${JSON.stringify(r.inputs)} visible px min/max `
  + `${Math.min(...r.visiblePixels)}/${Math.max(...r.visiblePixels)}`);

const runs = [
  ['idle', { artboard: 'birb', inputs: { dance: false } }],
  ['dance', { artboard: 'birb', inputs: { dance: true } }],
  ['star', { artboard: 'starSingle' }],
  ['static', { artboard: 'LayoutStatic' }],
  ['slowDance', { artboard: 'birb', animation: 'slowDance' }],
];

console.log('contents:', JSON.stringify(await rive.probeRive(file)));
for (const [name, o] of runs) {
  const r = await rive.renderRive({ file, ...size, ...o,
    outDir: path.join(out, name), prefix: name });
  line(name, r);
}
try {
  await rive.renderRive({ file, ...size, artboard: 'birb',
    inputs: { dancing: true }, outDir: path.join(out, 'never') });
} catch (e) {
  console.log('refusal:', e.message);
}
try {
  await rive.renderRive({ file, width: 4096, height: 4096, frames: 1800,
    outDir: path.join(out, 'never') });
} catch (e) {
  console.log('refusal:', e.message);
}
