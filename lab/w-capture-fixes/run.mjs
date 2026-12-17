#!/usr/bin/env node
// Captures one reference the way the evidence file needs it: one page
// per kind of its site map (home, service, about, pricing, article),
// the probe, the recorded scroll; pictures to webp under this folder,
// and the entry composed from what was read.
//   node lab/w-capture-fixes/run.mjs <id> <home-url> <work-dir>
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { aspects } from './entry.mjs';

const [id, home, work] = process.argv.slice(2);
const date = new Date().toISOString().slice(0, 10);
const S = `lab/w-capture-fixes/s/${id}`;
const V = `lab/w-capture-fixes/v/${id}`;
const node = (args) => spawnSync('node', args,
  { encoding: 'utf8', maxBuffer: 1e8 });
const FIRST = [['about', /^(about|company|careers|team(\/|$)|mission)/],
  ['pricing', /^(pricing|plans)/],
  ['article', new RegExp('^(blog|news|changelog|articles|guides|stories|'
    + 'customers|resources|insights|press|case-studies|case-study)')]];
/** The kind of a page by the first part of its path. */
const kindOf = (u) => {
  const p = new URL(u).pathname.replace(/^\/+/, '');
  if (p === '') return 'home';
  return (FIRST.find(([, re]) => re.test(p)) ?? ['service'])[0];
};
const webp = (src, dst) => {
  fs.mkdirSync(path.dirname(dst), { recursive: true });
  spawnSync('convert', [src, '-resize', '1000x>', '-quality', '60', dst]);
};

const mapped = JSON.parse(node(['tools/web.mjs', 'map', home, '--json'])
  .stdout || '{"urls":[]}').urls;
const byKind = { home };
const counts = { home: 1 };
for (const u of mapped) {
  const k = kindOf(u);
  if (k === 'home') continue;
  counts[k] = (counts[k] ?? 0) + 1;
  byKind[k] ??= u;
}
console.log(`${id}: kinds ${JSON.stringify(counts)}`);

const manifests = {}, pic = {}, missing = {};
for (const [k, u] of Object.entries(byKind)) {
  const dir = path.join(work, id, k);
  fs.rmSync(dir, { recursive: true, force: true });
  const r = node(['tools/capture.mjs', u, '--out', dir, '--seconds', '200',
    ...(k === 'home' ? ['--video'] : [])]);
  if (r.status !== 0) {
    missing[k] = [(r.stderr.trim().split('\n').pop() ?? '').slice(0, 120)];
    console.log(`  ${k}: ${missing[k][0]}`);
    continue;
  }
  const m = JSON.parse(fs.readFileSync(`${dir}/manifest.json`, 'utf8'));
  manifests[k] = m;
  pic[k] = {};
  for (const [n, f] of [['d1', 'desktop-first'], ['df', 'desktop-full'],
    ['p1', 'phone-first'], ['pf', 'phone-full']]) {
    pic[k][n] = `${S}/${k}-${n}.webp`;
    webp(`${dir}/${f}.png`, pic[k][n]);
  }
  console.log(`  ${k}: ok (${u})`);
}
if (!manifests.home) { console.log('home not captured'); process.exit(3); }
pic.other = pic.service ?? pic.about ?? pic.pricing ?? pic.article;

const pdir = path.join(work, id, 'probe');
fs.rmSync(pdir, { recursive: true, force: true });
let pr = node(['--import', 'tsx', 'tools/visual-probe.mjs', home,
  '--out', pdir]);
let lite = false;
if (/^failed:/.test(pr.stdout.trim().split('\n').pop())) {
  lite = true;
  pr = node(['--import', 'tsx', 'tools/visual-probe.mjs', home,
    '--out', pdir, '--lite']);
}
console.log(pr.stdout.trim().split('\n').pop());
const facts = JSON.parse(fs.readFileSync(`${pdir}/facts.json`, 'utf8'));
if (facts.error || !facts.desktop) { console.log('probe failed'); }
pic.probe = {};
for (const [k, f] of [['menuClosed', 'menu-desktop-closed'],
  ['menuOpen', 'menu-desktop-open'], ['footerD', 'footer-desktop'],
  ['footerP', 'footer-phone'], ['hover', 'hover-cta'],
  ['phoneMenu', 'menu-phone-open']]) {
  if (!fs.existsSync(`${pdir}/${f}.png`)) continue;
  pic.probe[k] = `${S}/pb-${k}.webp`;
  webp(`${pdir}/${f}.png`, pic.probe[k]);
}
let video;
const rec = path.join(work, id, 'home', 'scroll.webm');
if (fs.existsSync(rec)) {
  fs.mkdirSync(V, { recursive: true });
  video = `${V}/home.mp4`;
  spawnSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', rec, '-an',
    '-vf', 'scale=720:-2', '-crf', '32', video]);
}
const m = { home: manifests.home, facts, kinds: manifests, lite };
const pages = Object.keys(manifests).map((k) => ({ label: k, kind: k,
  url: byKind[k], pictures: Object.values(pic[k]) }));
const entry = { id, date, url: manifests.home.finalUrl,
  pictures: pages.flatMap((p) => p.pictures), mapKinds: counts, pages,
  ...(Object.keys(missing).length ? { missingKinds: missing } : {}),
  aspects: aspects(m, pic, video) };
fs.writeFileSync(path.join(work, id, 'entry.json'),
  JSON.stringify(entry, null, 1));
console.log(`${id}: entry written, ${pages.length} pages`);
