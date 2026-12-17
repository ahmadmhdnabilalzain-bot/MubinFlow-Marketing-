// Renders the motion templates for made-up brands as MP4 and takes
// stills at key moments. Needs ffmpeg and the HyperFrames renderer.
//   node --import tsx lab/w-motion-email-visual/make-motion.mjs <out> [q]
import { mkdirSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import path from 'node:path';

const out = path.resolve(process.argv[2]);
const quality = process.argv[3] ?? 'draft';
mkdirSync(out, { recursive: true });
const M = path.resolve('packages/motion-html') + '/';
const m = await import(M + 'src/index.ts');
const F = path.resolve('packages/brand-kit/fonts') + '/';
const PIC = path.resolve('lab/w-motion-email-visual/pics') + '/';
const fonts = (latin, ar) => ({ display: latin ? 'Inter' : 'Noto Sans Arabic',
  body: latin ? 'Inter' : 'Noto Sans Arabic', files: [latin
    ? { family: 'Inter', file: F + 'Inter-Bold.otf', weight: 700 }
    : { family: 'Noto Sans Arabic', file: F + 'NotoSansArabic-Bold.ttf',
      weight: 700 }] });
const sidraMark = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 142 '
  + '142"><path fill="#F7F1E3" d="M117 71C117 96.41 96.41 117 71 117C45.59 '
  + '117 25 96.41 25 71C25 45.59 45.59 25 71 25C96.41 25 117 45.59 117 '
  + '71ZM102 71C102 53.88 88.12 40 71 40C53.88 40 40 53.88 40 71C40 88.12 '
  + '53.88 102 71 102C88.12 102 102 88.12 102 71Z"/><path fill="#D9A441" '
  + 'd="M71 45C86 59 86 83 71 97C56 83 56 59 71 45Z"/></svg>';
const emberMark = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 '
  + '100"><path fill="#F4EBDD" d="M50 8C72 8 90 26 90 50C90 74 72 92 50 '
  + '92C28 92 10 74 10 50C10 26 28 8 50 8Z"/><path fill="#17110D" d="M50 '
  + '14C58 30 40 42 50 56C60 70 44 80 50 88C34 84 18 68 18 50C18 32 32 '
  + '18 50 14Z" opacity=".9"/><path fill="#E0793A" d="M62 22C74 34 76 '
  + '60 56 84C66 62 60 44 62 22Z"/></svg>';
const pearlMark = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 '
  + '100"><circle cx="50" cy="50" r="36" fill="none" stroke="#EAF6F2" '
  + 'stroke-width="9"/><circle cx="50" cy="50" r="14" fill="#7FD6C2"/>'
  + '<circle cx="50" cy="14" r="7" fill="#7FD6C2"/></svg>';
const B = (name, ground, ink, accent, mark, latin = true) => ({
  name, colours: { ground, ink, accent, accentInk: ground },
  fonts: fonts(latin), logoSvg: mark });
const sidra = B('Sidra', '#10291E', '#F7F1E3', '#D9A441', sidraMark);
const sidraAr = B('سدرة', '#10291E', '#F7F1E3', '#D9A441', sidraMark,
  false);
const ember = B('Ember Roastery', '#17110D', '#F4EBDD', '#E0793A',
  emberMark);
const emberAr = B('إمبر للتحميص', '#17110D', '#F4EBDD', '#E0793A',
  emberMark, false);
const pearl = B('Pearl Dental', '#0E2A2B', '#EAF6F2', '#7FD6C2', pearlMark);
const pieces = {
  'logo-reveal': [m.logoReveal(sidra, { tagline: 'Tea house, Dubai',
    image: PIC + 'tea-room.jpg' }), '1:1', sidra],
  'kinetic-9x16': [m.kineticType(ember, { kicker: 'Small batch',
    text: 'Fresh roast every Friday in Dubai', accentWords: [0, 1],
    image: PIC + 'roast-bg.jpg' }), '9:16', ember],
  'kinetic-ar-9x16': [m.kineticType(emberAr, { kicker: 'دفعات صغيرة',
    text: 'تحميص طازج كل جمعة في دبي', accentWords: [0, 1],
    image: PIC + 'roast-bg.jpg' }), '9:16', emberAr],
  'lower-third': [m.lowerThird(ember, { title: 'Sara Example',
    subtitle: 'Head roaster', image: PIC + 'roast-wide.jpg' }), '16:9',
  ember],
  'lower-third-ar': [m.lowerThird(emberAr, { title: 'سارة مثال',
    subtitle: 'رئيسة التحميص', image: PIC + 'roast-wide.jpg' }), '16:9',
  emberAr],
  'end-card-9x16': [m.endCard(pearl, { headline: 'Book your visit today',
    cta: 'Call the clinic', contact: 'hello@example.ae  |  04 000 0000',
    image: PIC + 'dental-bg.jpg' }), '9:16', pearl],
};
const only = process.argv[4];
for (const [name, [piece, fmt, brand]] of Object.entries(pieces)) {
  if (only && only !== name) continue;
  const mp4 = path.join(out, name + '.mp4');
  try {
    await m.renderPiece(piece, brand, { out: mp4, format: fmt, quality });
    const d = piece.duration;
    for (const [tag, at] of [['a', d * 0.25], ['b', d * 0.5],
      ['c', d * 0.75]]) {
      execFileSync('ffmpeg', ['-y', '-ss', String(at), '-i', mp4,
        '-frames:v', '1', path.join(out, `${name}-${tag}.png`)],
      { stdio: 'ignore' });
    }
    console.log('ok', name);
  } catch (e) { console.log('FAIL', name, String(e.message).slice(0, 400)); }
}
