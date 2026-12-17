// Renders the motion templates (social video / story) as clips for a
// made-up brand, then takes a frame of each. Needs ffmpeg and the
// HyperFrames renderer (packages/motion-html).
// Usage: node --import tsx lab/w-visual-audit/make-motion.mjs <out-dir>
import { mkdirSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import path from 'node:path';

const out = path.resolve(process.argv[2]);
mkdirSync(out, { recursive: true });
const M = path.resolve('packages/motion-html') + '/';
const m = await import(M + 'src/index.ts');
const fx = await import(M + 'tests/fixtures.ts');
const pieces = {
  'logo-reveal': [m.logoReveal(fx.brand), '1:1'],
  'kinetic-9x16': [m.kineticType(fx.brand,
    { text: 'Fresh roast every Friday in Dubai' }), '9:16'],
  'kinetic-ar-9x16': [m.kineticType(fx.brandAr,
    { text: fx.arabicLine }), '9:16', fx.brandAr],
  'lower-third': [m.lowerThird(fx.brand,
    { name: 'Sara Example', title: 'Managing Director' }), '16:9'],
  'end-card-9x16': [m.endCard(fx.brand, { headline: 'Book today',
    cta: 'Call us', contact: 'hello@example.ae' }), '9:16'],
};
for (const [name, [piece, fmt, brand]] of Object.entries(pieces)) {
  const mp4 = path.join(out, name + '.mp4');
  try {
    await m.renderPiece(piece, brand ?? fx.brand, { out: mp4, format: fmt,
      quality: 'draft' });
    execFileSync('ffmpeg', ['-y', '-ss', '1.6', '-i', mp4, '-frames:v',
      '1', path.join(out, name + '.png')], { stdio: 'ignore' });
    console.log('ok', name);
  } catch (e) { console.log('FAIL', name, String(e.message).slice(0, 200)); }
}
