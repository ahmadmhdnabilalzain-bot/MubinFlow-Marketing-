// Builds before | after pictures of our own work into the ignored
// folder lab/w-motion-email-visual/compare/ and writes compare.sha256.
// No rival picture is fetched or composed here: the rivals' actual
// video work and emails could not be obtained (see README), and a
// home-page crop or a cookie banner judges nothing (LEDGER 4mg).
//   node lab/w-motion-email-visual/compose-side-by-side.mjs
// Needs ImageMagick and the audit's before pictures
// (lab/w-visual-audit/shots).
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, readdirSync, writeFileSync }
  from 'node:fs';

const L = 'lab/w-motion-email-visual/';
const out = L + 'compare/';
mkdirSync(out, { recursive: true });
const A = 'lab/w-visual-audit/shots/';
const pairs = [
  ['email-en-phone', A + 'email-en-phone.jpg',
    L + 'shots/campaign-en-phone.jpg'],
  ['email-ar-phone', A + 'email-ar-phone.jpg',
    L + 'shots/campaign-ar-phone.jpg'],
  ['kinetic', A + 'social-kinetic-9x16.jpg', L + 'out/kinetic-9x16-b.jpg'],
  ['kinetic-ar', A + 'social-kinetic-ar-9x16.jpg',
    L + 'out/kinetic-ar-9x16-b.jpg'],
  ['end-card', A + 'social-end-card-9x16.jpg',
    L + 'out/end-card-9x16-c.jpg'],
  ['logo-reveal', A + 'social-logo-reveal.jpg',
    L + 'out/logo-reveal-c.jpg'],
  ['lower-third', A + 'social-lower-third.jpg', L + 'out/lower-third-b.jpg'],
];
for (const [n, b, a] of pairs) {
  execFileSync('convert', [b, a, '-resize', 'x1300', '+append',
    out + n + '.jpg']);
}
const sums = readdirSync(out).filter((f) => f.endsWith('.jpg')).sort()
  .map((f) => `${createHash('sha256').update(readFileSync(out + f))
    .digest('hex')}  ${out}${f}`);
writeFileSync(L + 'compare.sha256', sums.join('\n') + '\n');
