// Live scenario of the sector comparison (LEDGER 5af): real Chromium
// shoots a built folder and three stand-in reference pages (our own,
// never anyone's site), the step shows them blind to a scripted judge
// (no paid call) and files the verdict. The judging hold is opened by
// the test fixture only, as the tests do.
//   node --import tsx lab/sector-bar-wire/scenario.mjs
import '../../tools/lib/open-hold-for-tests.mjs';
import '../../tools/lib/sector-bar-testkit.mjs';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { config } from '../../tools/lib/gen-loop-testkit.mjs';
import { barCompareStep } from '../../tools/lib/sector-bar-step.mjs';
import { barCompareProblems } from '../../tools/lib/sector-bar-compare.mjs';
import { referenceFrames, shootSite, slugOf }
  from '../../tools/lib/sector-bar-frames.mjs';

const root = fs.mkdtempSync(path.join(os.tmpdir(), 'bar-live-'));
const page = (title, colour) => `<!doctype html><html lang="en">
<meta name="viewport" content="width=device-width">
<title>${title}</title><body style="margin:0">
${[1, 2, 3, 4].map((n) => `<section style="height:100vh;background:${
  colour}${n * 2}${n * 2};color:#fff"><h1>${title} ${n}</h1></section>`)
    .join('')}</body></html>`;
const site = (dir, title, colour) => {
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'index.html'), page(title, colour));
  return dir;
};
const names = ['Oryzo AI', 'Kriss.ai', 'Navigate'];
for (const [i, name] of names.entries()) {
  const made = await shootSite(site(path.join(root, `src-${i}`),
    `Stand-in ${i}`, `#${i + 3}a`));
  const to = path.join(root, 'frames', 'tech-ai-saas', slugOf(name));
  fs.mkdirSync(to, { recursive: true });
  for (const [device, files] of Object.entries(made)) {
    files.forEach((f, k) => fs.copyFileSync(f,
      path.join(to, `${device}-${k + 1}.png`)));
  }
}
site(path.join(root, 'order', 'build'), 'Our page', '#1c');
const file = path.join(root, 'order', 'order.json');
fs.writeFileSync(file, JSON.stringify({ orderId: 'o-live',
  client: 'demo', sector: 'software', records: [{ artifact:
    'website-build', buildDir: 'build', finished: 'live' }] }));

const judge = (weakest) => async (q) => {
  const ids = [...new Set(q.files.map((f) => f.name.split('-')[1]))];
  const ours = JSON.parse(fs.readFileSync(file, 'utf8'));
  const mine = q.files.find((f) => f.name.endsWith('desktop-1.png')
    && f.bytes.equals(ourFirst)).name.split('-')[1];
  const rest = ids.filter((l) => l !== mine);
  const order = weakest ? [mine, ...rest] : [...rest, mine];
  console.log(`shown ${q.files.length} frames, sites ${ids.join(' ')}; `
    + `ours is ${mine}, before this ${ours.barCompare?.length ?? 0} `
    + 'comparisons');
  return { model: 'scripted', costUsd: 0, text: JSON.stringify({
    weakestFirst: order, why: Object.fromEntries(order.slice(0, -1).map(
      (l) => [l, [{ aspect: 'motion',
        why: 'nothing moves as the page scrolls' }]])) }) };
};
let ourFirst;
const shoot = async (dir) => {
  const made = await shootSite(dir);
  ourFirst = fs.readFileSync(made.desktop[0]);
  return made;
};
const run = (weakest) => barCompareStep({ file, jobNumber: 'INT-live',
  deps: { ask: judge(weakest), shoot, jobsRoot: root, loop: config(false),
    frames: (row, refs) => referenceFrames(row, refs,
      path.join(root, 'frames')) } });
const show = (label, r) => console.log(label, JSON.stringify(r));
const now = () => JSON.parse(fs.readFileSync(file, 'utf8'));

show('weaker than every reference:', await run(true));
console.log('approve refused:', barCompareProblems(now(), 1, file));
fs.writeFileSync(path.join(root, 'order', 'build', 'index.html'),
  page('Our page, mended', '#2d'));
const o = now();
o.records.push({ artifact: 'website-build', buildDir: 'build',
  finished: 'mended' });
fs.writeFileSync(file, JSON.stringify(o));
show('rebuilt, compared again:', await run(false));
console.log('approve problems:', barCompareProblems(now(), 2, file));
console.log('frames per site:', now().barCompare.at(-1).frames);
fs.rmSync(root, { recursive: true, force: true });
