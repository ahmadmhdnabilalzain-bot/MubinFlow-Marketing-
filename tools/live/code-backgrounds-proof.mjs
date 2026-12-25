// Live proof of the no-drawn-background rule: the real website build of
// a stand-in order (no paid call). The design seat asks for the old
// 'shader-light' background, is refused, asks for a picture, and the
// built site is photographed at 1440 and on a phone.
//   node --import tsx tools/live/code-backgrounds-proof.mjs <outDir>
import 'tsx';
import '../lib/own-site-fixture.mjs';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { chromium, devices } from 'playwright';
import { standInOrder } from '../lib/site-build-standin.mjs';
import { standInAsk } from '../lib/site-build-fixture.mjs';
import { guidelinesOf } from '../lib/plan-guidelines.mjs';
import { config as pipeline } from '../lib/pre-make.mjs';
import { buildMaker } from '../lib/website-build-maker.mjs';
import { config, emptyReview, withFixed }
  from '../lib/gen-loop-testkit.mjs';
import { assemble } from '../lib/web-assemble.mjs';
import { serve } from '../lib/site-qa-serve.mjs';

const out = path.resolve(process.argv[2] ?? 'code-backgrounds-proof');
fs.mkdirSync(out, { recursive: true });
const log = [];
const say = (line) => { log.push(line); console.log(line); };

// 1. an old-style page that mounts the shader is refused by name
const drawn = '<html><head></head><body><div data-mf-block="shader-light">'
  + '<p>Words</p></div></body></html>';
const r0 = await assemble(drawn,
  { dir: fs.mkdtempSync(path.join(os.tmpdir(), 'cbp-')), files: [] });
say(`assembler on shader-light: ok=${r0.ok}; ${r0.faults?.join(' | ')}`);

// 2. the real build: the design seat asks for shader-light first
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'cbp-build-'));
const { file, order, deps } = standInOrder(dir);
const answer = standInAsk();
let asked = 0;
// the draft is the stand-in's; the review has nothing to adjust
const ask = async (c) => {
  if (c.step !== 'draft') return emptyReview(c);
  const said = await answer({ unit: c.unit, model: c.model });
  // this stand-in page puts a lazy screen on the first screen at 1024 px
  // (on the unchanged head too), so its first section is plain prose
  if (c.unit === 'page-insurance-brokers') {
    const plan = JSON.parse(said.text);
    plan.sections[0] = { layout: 'prose', screen: null };
    return { ...said, text: withFixed(c.task, JSON.stringify(plan)) };
  }
  if (c.unit !== 'system') return { ...said,
    text: withFixed(c.task, said.text) };
  if (asked++) {
    say(`design seat was told: ${/refused: (.*?)\. Change/s
      .exec(c.task)?.[1]}`);
    return { ...said, text: withFixed(c.task, said.text) };
  }
  say('design seat answers: scene "shader-light"');
  return { ...said, text: withFixed(c.task, JSON.stringify({
    ...JSON.parse(said.text), scene: 'shader-light' })) };
};
const make = buildMaker({ ...deps, live: true, ask, loop: config(false) });
const result = await make({ step: 'website-build', order, file,
  jobNumber: 'PROOF-1', guidelines: guidelinesOf(pipeline()) });
say(`build: ok=${result.ok !== false} ${result.message ?? ''}`);
const made = result.records?.[0];
if (!made) {
  fs.writeFileSync(path.join(out, 'run.log'), `${log.join('\n')}\n`);
  throw new Error('the build filed no site');
}
const site = path.resolve(path.dirname(file), made.buildDir);
const html = fs.readFileSync(path.join(site, 'index.html'), 'utf8');
say(`home page: shader-light mounted: ${html.includes('shader-light')}; `
  + `canvas in source: ${/<canvas/i.test(html)}`);

// 3. photograph the first screen as a visitor sees it
const server = await serve(site);
const browser = await chromium.launch({ args: ['--no-sandbox'] });
for (const [name, ctx] of [['desktop-1440',
  { viewport: { width: 1440, height: 900 } }],
['phone', devices['iPhone 13']]]) {
  const page = await browser.newPage(ctx);
  await page.goto(`${server.origin}/index.html`, { waitUntil: 'networkidle' });
  await page.waitForTimeout(1500);
  const seen = await page.evaluate(() => ({
    canvases: document.querySelectorAll('canvas').length,
    pictures: [...document.images].filter((i) => i.getBoundingClientRect()
      .top < innerHeight && i.naturalWidth > 0).map((i) => i.currentSrc
      .split('/').pop()) }));
  say(`${name}: canvases ${seen.canvases}; pictures on the first screen: ${
    seen.pictures.join(', ') || 'none'}`);
  await page.screenshot({ path: path.join(out, `${name}.jpg`), type: 'jpeg',
    quality: 70, scale: 'css' });
  // the whole hero, so the picture under the words is seen
  await page.locator('.hero').screenshot({ type: 'jpeg', quality: 70,
    scale: 'css', path: path.join(out, `${name}-hero.jpg`) });
  await page.close();
}
await browser.close();
await server.close();
fs.writeFileSync(path.join(out, 'run.log'), `${log.join('\n')}\n`);
