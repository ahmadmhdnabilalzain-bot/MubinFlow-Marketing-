// Records every demo and lays its frames on one sheet.
// node run.mjs [name ...]   (after node build.mjs; needs ffmpeg)
// Output: out/<name>-<width>[-calm].jpg and .webm, facts in out/facts.json
import { createServer } from 'node:http';
import { readFile, rename, rm, writeFile } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import path from 'node:path';
import { ACTS } from './acts.mjs';

const here = import.meta.dirname;
const out = path.join(here, 'out');
const req = createRequire(path.join(here,
  '../../../../packages/site-runtime/node_modules/x.js'));
const { chromium } = req('playwright-core');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript',
  '.css': 'text/css', '.jpg': 'image/jpeg',
    '.webm': 'video/webm' };
const server = createServer(async (rq, rs) => {
  const file = path.join(here, new URL(rq.url, 'http://x').pathname);
  try {
    const body = await readFile(file);
    rs.writeHead(200, { 'content-type':
      `${TYPES[path.extname(file)]}; charset=utf-8` }).end(body);
  } catch (e) {
    if (e.code !== 'ENOENT') throw e;
    rs.writeHead(404).end();
  }
});
await new Promise((ok) => server.listen(0, ok));
const base = `http://localhost:${server.address().port}`;
const browser = await chromium.launch({
  args: ['--use-gl=angle', '--use-angle=swiftshader',
    '--enable-unsafe-swiftshader'] });
const facts = { chromium: browser.version() };
const names = process.argv.slice(2);
for (const name of names.length ? names : Object.keys(ACTS)) {
  for (const [w, h, calm] of [[1440, 900], [390, 844], [1440, 900, true]]) {
    const tag = `${name}-${w}${calm ? '-calm' : ''}`;
    const ctx = await browser.newContext({ viewport: { width: w, height: h },
      recordVideo: { dir: out, size: { width: w, height: h } },
      reducedMotion: calm ? 'reduce' : 'no-preference' });
    const page = await ctx.newPage();
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
    await page.goto(`${base}/${name}.html`);
    const seen = await ACTS[name](page, { w, h });
    await page.waitForTimeout(400);
    const video = page.video();
    await ctx.close();
    const webm = path.join(out, `${tag}.webm`);
    await rename(await video.path(), webm);
    sheet(webm, path.join(out, `${tag}.jpg`), w);
    facts[tag] = { ...seen, errors };
    console.log(tag, JSON.stringify(facts[tag]));
    await rm(webm);
  }
}
await browser.close();
server.close();
await writeFile(path.join(out, 'facts.json'), JSON.stringify(facts, null, 1));

function sheet(webm, jpg, w) {
  const probe = execFileSync('ffprobe', ['-v', 'error', '-count_frames',
    '-select_streams', 'v', '-show_entries', 'stream=nb_read_frames',
    '-of', 'csv=p=0', webm]).toString();
  const step = Math.max(1, Math.floor(Number(probe) / 30));
  const wide = w > 800 ? 384 : 156;
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', webm, '-vf',
    `select=not(mod(n\\,${step})),scale=${wide}:-1,`
    + `tile=${w > 800 ? '5x6' : '10x3'}:padding=4:color=white`,
    '-frames:v', '1', '-q:v', '5', jpg]);
}
