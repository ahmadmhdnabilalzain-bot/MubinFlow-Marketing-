// Renders the designed poster from the live 3D scene: the stage at the
// hero camera, no text, one still per language and layout. Run after a
// build with the preview server up; the stills are committed.
import { execFileSync } from 'node:child_process';
import { mkdirSync, unlinkSync } from 'node:fs';
import { launch, BASE } from './pw.mjs';

const OUT = new URL('../public/poster/', import.meta.url).pathname;
mkdirSync(OUT, { recursive: true });
const b = await launch();
const CSS = '.hero-copy,.bar,.rail,.cue,main,.skip{visibility:hidden}';
for (const lang of ['en', 'ar']) {
  for (const [kind, w, h] of [['wide', 1600, 900], ['tall', 780, 1500]]) {
    const ctx = await b.newContext({ viewport: { width: w, height: h } });
    const p = await ctx.newPage();
    await p.goto(`${BASE}/${lang}/?mode=3d`, { waitUntil: 'load' });
    await p.addStyleTag({ content: CSS });
    await p.waitForTimeout(6000);
    const png = `${OUT}${lang}-${kind}.png`;
    const el = kind === 'wide' ? await p.$('.stage') : null;
    await (el || p).screenshot({ path: png });
    execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', png, '-quality',
      '72', `${OUT}${lang}-${kind}.webp`]);
    unlinkSync(png);
    console.log('poster', lang, kind);
    await ctx.close();
  }
}
await b.close();
