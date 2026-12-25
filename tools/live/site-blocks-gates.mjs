// The build's own browser gates (site QA, sideways scroll 320 to 1440,
// paint and layout shift) on a page holding every block, both looks. No
// model is called.
//   node tools/live/site-blocks-gates.mjs
import 'tsx';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { buildBlocks, LOOKS } from '../fixtures/site-blocks.mjs';
import { layoutFaults } from '../lib/site-build/gates.mjs';
import { QA_STANDINS } from '../lib/site-build/pages/needs.mjs';
import { FORM_HANDLER } from '../lib/site-form-bind.mjs';
import { launchQa, siteQaFaults } from '../lib/site-qa.mjs';
import { serve } from '../lib/site-qa-serve.mjs';
import { BLOCKS } from '../lib/site-build/blocks/index.mjs';

const files = ['en/index.html', 'ar/index.html'];

/** Keyboard alone turns before and after; 1920 px has no sideways scroll. */
async function keys(out, f) {
  const server = await serve(out);
  const browser = await launchQa();
  const page = await browser.newPage({ viewport: { width: 1920,
    height: 1080 } });
  await page.goto(`${server.origin}/${f}`, { waitUntil: 'load' });
  const shown = () => page.$$eval('.blk-switch .bk-panels ul', (l) => l.map(
    (e) => getComputedStyle(e).visibility === 'visible'));
  const before = await shown();
  await page.focus('.blk-switch input:checked');
  await page.keyboard.press(f.startsWith('ar') ? 'ArrowRight' : 'ArrowLeft');
  await page.waitForTimeout(600);
  const after = await shown();
  const over = await page.evaluate(() => document.documentElement.scrollWidth
    - innerWidth);
  await browser.close();
  await server.close();
  const ok = before.join() === 'false,true' && after.join() === 'true,false';
  return [...(ok ? [] : [`keys: ${before} then ${after}`]),
    ...(over > 0 ? [`1920 px: scrolls sideways by ${over}`] : [])];
}
let bad = 0;
for (const look of Object.keys(LOOKS)) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'gates-'));
  const built = await buildBlocks(dir, { ids: Object.keys(BLOCKS), look,
    pages: true, harden: true, system: { footer: 'index' } });
  if (!built.ok) throw new Error(JSON.stringify(built.faults));
  const layout = await layoutFaults(built.out, files);
  for (const f of files) {
    const faults = [...await siteQaFaults(path.join(built.out, f), {
      handlers: [FORM_HANDLER], root: built.out, ...QA_STANDINS }),
    ...(layout.faults.get(f) ?? []), ...await keys(built.out, f)];
    bad += faults.length;
    console.log(look, f, JSON.stringify(layout.lab.get(f) ?? {}),
      faults.length ? faults : 'no faults');
  }
  fs.rmSync(dir, { recursive: true, force: true });
}
process.exit(bad ? 1 : 0);
