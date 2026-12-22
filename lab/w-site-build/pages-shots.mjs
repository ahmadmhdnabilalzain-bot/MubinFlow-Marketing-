// Builds the stand-in order with the inner pages (no paid call) and
// photographs them. usage:
//   node --import tsx lab/w-site-build/pages-shots.mjs <work> <shots> [key,key,...]
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';
import { config as loopOf, stepAsk } from
  '../../tools/lib/gen-loop-testkit.mjs';
import { standInOrder } from '../../tools/lib/site-build-standin.mjs';
import { standInAsk } from '../../tools/lib/site-build-fixture.mjs';
import { buildMaker } from '../../tools/lib/website-build-maker.mjs';
import { guidelinesOf } from '../../tools/lib/plan-guidelines.mjs';
import { config } from '../../tools/lib/pre-make.mjs';
import { serve } from '../../tools/lib/site-qa-serve.mjs';
import { pagesBriefFixture, pagesCopyFixture } from
  '../../tools/fixtures/site-pages-copy.mjs';
import { measure } from './pages-measure.mjs';

const SCREENS = ['broker-insurance', 'broker-home', 'client-claims', 'company-fleet',
  'company-medical', 'marketing-content-calendar', 'marketing-concepts'];

const [work, shots, list = 'insurance-brokers'] = process.argv.slice(2);
// one build serves every page asked for
const keys = list.split(',');
fs.rmSync(work, { recursive: true, force: true });
fs.mkdirSync(work, { recursive: true });
fs.mkdirSync(shots, { recursive: true });
const { file, order, deps } = standInOrder(work);
const filed = (a) => order.records.findLast((r) => r.artifact === a && r.files)
  .files[0];
// the filed captures of both products, as the order registers them
order.screenAssets = JSON.parse(fs.readFileSync(
  'docs/briefs/site-v3-client/screens/marketing/assets.json', 'utf8'));
// the signed measurement plan's sample, filed as the order would hold it
const plan = path.resolve(work, 'measurement-plan.json');
fs.copyFileSync('lab/w-site-docs/samples/measurement-plan.json', plan);
order.records.push({ artifact: 'measurement-plan', files: [plan] });
fs.writeFileSync(filed('website-brief'), JSON.stringify(
  { body: pagesBriefFixture() }));
fs.writeFileSync(filed('website-copy'), JSON.stringify(
  { body: pagesCopyFixture() }));
// the signed concept's own screens, not the stand-in list
const concept = JSON.parse(fs.readFileSync(filed('website-concept'), 'utf8'));
concept.body.landingConcepts[0].screenIds = SCREENS;
// the signed layout names the light wordmark for this dark ground
concept.body.landingConcepts[0].logo = 'mubinflow-wordmark-paper.svg';
fs.writeFileSync(filed('website-concept'), JSON.stringify(concept));
const make = buildMaker({ ...deps, live: true, keep: true, look: null,
  origin: order.origin,
  ask: stepAsk(standInAsk([])), loop: loopOf(false) });
const r = await make({ step: 'website-build', order, file,
  jobNumber: 'INT-pages', guidelines: guidelinesOf(config()) });
const rec = r.records?.[0];
if (!rec) console.log(JSON.stringify({ message: r.message,
  faults: r.faults?.slice(0, 30) }, null, 1));
const build = path.join(work, rec?.buildDir ?? 'build');
// a refused build writes no page: a picture of "not found" proves nothing
const missing = keys.flatMap((k) => ['en', 'ar'].map((l) => `${l}/${k}`))
  .filter((p) => !fs.existsSync(path.join(build, `${p}.html`)));
if (missing.length) {
  console.error(`not built: ${missing.join(', ')}`);
  process.exit(1);
}
const site = await serve(build);
const browser = await chromium.launch({ args: ['--no-sandbox'] });
const problems = [];
const SIZES = [[1440, 900], [390, 844], [1024, 768], [1920, 1080]];

async function shoot(key, [w, h], lang) {
  const page = await browser.newPage({ viewport: { width: w, height: h },
    deviceScaleFactor: w === 1440 || w === 390 ? 2 : 1,
    reducedMotion: 'reduce' });
  await page.goto(`${site.origin}/${lang}/${key}.html`,
    { waitUntil: 'networkidle' });
  const at = `${shots}/${key}-${lang}-${w}`;
  await page.screenshot({ path: `${at}.jpg`, type: 'jpeg', quality: 72 });
  const scene = page.locator('.pp-scene').first();
  if (await scene.count()) {
    await scene.scrollIntoViewIfNeeded();
    await scene.screenshot({ path: `${at}-scene.jpg`, type: 'jpeg',
      quality: 72 });
  }
  await page.screenshot({ path: `${at}-whole.jpg`, type: 'jpeg',
    quality: 50, fullPage: true });
  problems.push(...(await measure(page))
    .map((p) => `${key} ${lang} ${w}: ${p}`));
  await page.close();
}

for (const key of keys) {
  for (const size of SIZES) {
    for (const lang of ['en', 'ar']) await shoot(key, size, lang);
  }
}
console.log(JSON.stringify(problems, null, 1));
await browser.close();
await site.close();
