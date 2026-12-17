// Builds before | after | reference pictures into the ignored folder
// lab/w-motion-email-visual/side-by-side/. Rival pictures are fetched
// here with tools/capture.mjs, never committed (LEDGER 4mg).
//   node lab/w-motion-email-visual/compose-side-by-side.mjs
// Needs ImageMagick and the audit's before pictures
// (lab/w-visual-audit/shots).
import { execFileSync } from 'node:child_process';
import { mkdirSync, readdirSync } from 'node:fs';
import path from 'node:path';

const L = 'lab/w-motion-email-visual/';
const out = L + 'side-by-side/';
const cap = out + 'refs/';
mkdirSync(cap, { recursive: true });
const refs = { feedbird: 'https://feedbird.com',
  monks: 'https://www.monks.com', superside: 'https://superside.com' };
for (const [k, u] of Object.entries(refs)) {
  execFileSync('node', ['--import', 'tsx', 'tools/capture.mjs', u,
    '--out', cap + k], { stdio: 'inherit' });
}
const first = (k) => {
  const d = cap + k;
  const f = readdirSync(d).find((x) => /phone.*\.(png|jpe?g|webp)$/i
    .test(x)) ?? readdirSync(d)[0];
  return path.join(d, f);
};
const A = 'lab/w-visual-audit/shots/';
const pairs = [
  ['email-en', A + 'email-en-phone.jpg', L + 'shots/campaign-en-phone.jpg',
    first('feedbird')],
  ['kinetic', A + 'social-kinetic-9x16.jpg', L + 'out/kinetic-9x16-b.jpg',
    first('monks')],
  ['end-card', A + 'social-end-card-9x16.jpg', L + 'out/end-card-9x16-c.jpg',
    first('superside')],
];
for (const [n, b, a, r] of pairs) {
  execFileSync('convert', [b, a, r, '-resize', 'x1300', '+append',
    out + n + '.jpg']);
}
