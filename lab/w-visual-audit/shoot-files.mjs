// Pictures of the file outputs made by make-files.mjs: HTML pages in
// a browser (phone and desktop), PDFs and Office files as page one.
// Usage: node lab/w-visual-audit/shoot-files.mjs <work-dir> <out-dir>
//   [<run-page-folder>]
import { createRequire } from 'node:module';
import { execFileSync } from 'node:child_process';
import { mkdirSync, copyFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { shot, squeeze } from './shot.mjs';

const { chromium } = createRequire(import.meta.url)('playwright');
const [work, out, runPage] = process.argv.slice(2);
mkdirSync(out, { recursive: true });
const tmp = path.join(out, '..', 'tmp-pdf');
mkdirSync(tmp, { recursive: true });
const W = (p) => path.join(work, p);

const HTML = [
  ['brand-guide', W('brand-kit/guide.html')],
  ['card-page-en', W('business-kit/card/1-en.html')],
  ['card-page-ar', W('business-kit/card/1-ar.html')],
  ['email-signature', W('business-kit/signature/email-signature-1.html')],
  ['email-en', W('email/email-en.html')],
  ['email-ar', W('email/email-ar.html')],
];
if (runPage) HTML.push(['run-page', path.join(runPage, 'index.html')],
  ['run-client-page', path.join(runPage, 'client.html')]);
const SIZES = { phone: { width: 390, height: 844 },
  desktop: { width: 1440, height: 900 } };
const b = await chromium.launch();
for (const [name, file] of HTML) {
  for (const [dev, vp] of Object.entries(SIZES)) {
    const ctx = await b.newContext({ viewport: vp,
      deviceScaleFactor: dev === 'phone' ? 2 : 1 });
    const p = await ctx.newPage();
    await p.goto('file://' + file, { waitUntil: 'load' });
    await p.waitForTimeout(800);
    await shot(p, path.join(out, `${name}-${dev}.jpg`));
    await ctx.close();
  }
}
await b.close();

/** Page one of a PDF as a picture. */
function pdf(name, file, dpi = 110) {
  const base = path.join(tmp, name);
  execFileSync('pdftoppm', ['-r', String(dpi), '-f', '1', '-l', '1',
    '-png', '-singlefile', file, base]);
  const dest = path.join(out, `${name}.jpg`);
  execFileSync('convert', [base + '.png', '-background', 'white',
    '-alpha', 'remove', '-quality', '82', dest]);
  squeeze(dest);
}
function office(name, file) {
  execFileSync('soffice', ['--headless', '--convert-to', 'pdf',
    '--outdir', tmp, file], { stdio: 'ignore' });
  pdf(name, path.join(tmp, path.basename(file).replace(/\.\w+$/, '.pdf')));
}
for (const l of ['en', 'ar']) {
  pdf(`profile-${l}`, W(`business-kit/profile/profile-${l}.pdf`));
  pdf(`letterhead-${l}`, W(`business-kit/print/letterhead-${l}.pdf`));
}
pdf('card-front-en', W('business-kit/print/card-1-front-en.pdf'), 200);
pdf('card-back-ar', W('business-kit/print/card-1-back-ar.pdf'), 200);
office('deck-en', W('business-kit/deck/deck-en.pptx'));
office('deck-ar', W('business-kit/deck/deck-ar.pptx'));
for (const f of readdirSync(W('forms'))) {
  pdf('form-' + f.replace('.pdf', ''), W('forms/' + f), 90);
}
// brand kit pictures, as the client receives them
const png = (name, rel, w) => {
  const dest = path.join(out, name + '.jpg');
  execFileSync('convert', [W('brand-kit/' + rel), '-background', 'white',
    '-alpha', 'remove', '-resize', `${w}x`, '-quality', '82', dest]);
  squeeze(dest);
};
png('brand-logo-colour', 'png/sidra-horizontal-colour-512-ground.png', 900);
png('brand-social-instagram', 'social/sidra-instagram-1080-light.png', 900);
png('brand-social-linkedin-cover',
  'social/sidra-linkedin-cover-1584x396-light.png', 1200);
png('brand-social-youtube-banner',
  'social/sidra-youtube-banner-2560x1440-dark.png', 1200);
png('brand-app-icon', 'icons/icon-512.png', 512);
console.log('done');
