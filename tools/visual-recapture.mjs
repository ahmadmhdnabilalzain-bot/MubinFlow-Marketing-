#!/usr/bin/env node
// Rival pictures are never committed (LEDGER 4mg). This lists, makes again
// and hashes them from org/visual-evidence.json.
//   node tools/visual-recapture.mjs --dry [--only id]   list the jobs
//   node tools/visual-recapture.mjs [--only id]         capture them again
//   node tools/visual-recapture.mjs --hash              write the sha256 list
//   node tools/visual-recapture.mjs --from <dir...>     salvage old runs
//   node tools/visual-recapture.mjs --missing [--par n] capture the rest
//   node tools/visual-recapture.mjs --videos [--par n]  record the clips
//   node tools/visual-recapture.mjs --probes [--par n]  probe pictures
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { probeJobs, placeProbe, runProbe } from './lib/probe-jobs.mjs';
import { pathToFileURL } from 'node:url';

const LIST = 'lab/w-visual-evidence/shots.sha256';
const PRIOR = 'lab/w-visual-evidence/prior.sha256';
const NAMES = ['desktop-first', 'desktop-full', 'phone-first', 'phone-full'];
const CODES = { d1: 'desktop-first', df: 'desktop-full',
  p1: 'phone-first', pf: 'phone-full' };

/** One job per page of every entry that was captured by us. */
export function jobs(ev, only = null) {
  const out = [];
  for (const e of ev.entries) {
    if (e.notSeen || (only && e.id !== only)) continue;
    for (const pg of e.pages) {
      const pics = pg.pictures.filter((p) => typeof p === 'string'
        && !p.startsWith('lab/owner-captures'));
      if (!pics.length) continue;
      out.push({ id: e.id, kind: pg.kind ?? pg.label, url: pg.url, pics });
    }
  }
  return out;
}

/** "<64 hex>  <path>" lines for every picture and clip we hold. */
export function shaLines(files, read = (f) => fs.readFileSync(f)) {
  return files.sort().map((f) => `${crypto.createHash('sha256')
    .update(read(f)).digest('hex')}  ${f}`);
}

const pathOf = (l) => l.slice(66);

/** Old lines whose file is absent stay; fresh lines replace the rest. */
export function mergeLines(old, fresh) {
  const have = new Set(fresh.map(pathOf));
  return [...fresh, ...old.filter((l) => l.trim() && !have.has(pathOf(l)))]
    .sort((x, y) => (pathOf(x) < pathOf(y) ? -1 : 1));
}

const readLines = (f) => (fs.existsSync(f)
  ? fs.readFileSync(f, 'utf8').split('\n').filter(Boolean) : []);

/** Paths of our own pictures and recordings that the evidence names. */
export function namedFiles(ev, exists = fs.existsSync) {
  const set = new Set();
  for (const e of ev.entries) {
    for (const pg of e.pages) {
      for (const p of pg.pictures) if (typeof p === 'string') set.add(p);
    }
    for (const a of Object.values(e.aspects ?? {})) {
      for (const p of a.pictures ?? []) if (typeof p === 'string') set.add(p);
      if (a.video && !a.video.startsWith('lab/owner-captures')) {
        set.add(a.video);
      }
    }
  }
  return [...set].filter((f) => exists(f));
}

/** The capture file name (without .png) a picture path stands for. */
export function pngName(p) {
  const m = /-([a-z0-9]+)\.webp$/.exec(p);
  if (!m) return null;
  
  if (CODES[m[1]]) return CODES[m[1]];
  const long = NAMES.find((x) => p.endsWith(`-${x}.webp`));
  return long ?? null;
}

function toWebp(png, dest) {
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  const r = spawnSync('convert', [png, '-resize', '1000x>', '-quality',
    '60', dest], { stdio: 'ignore' });
  return r.status === 0 && fs.existsSync(dest);
}

/** Turn the pictures of one capture folder into the job's paths. */
export function place(j, dir, convert = toWebp, exists = fs.existsSync) {
  let n = 0;
  for (const p of j.pics) {
    const name = pngName(p);
    if (!name || !exists(`${dir}/${name}.png`)) continue;
    if (convert(`${dir}/${name}.png`, p)) n += 1;
  }
  return n;
}

const norm = (u) => withScheme(String(u ?? '')).replace(/\/+$/, '');

/** Capture folders -> jobs, matched on the page address. */
export function salvage(js, dirs, read = (d) => JSON.parse(
  fs.readFileSync(`${d}/manifest.json`, 'utf8')), put = place) {
  let pics = 0;
  for (const d of dirs) {
    let m;
    try { m = read(d); } catch { continue; }
    const hit = js.filter((j) => [m.url, m.finalUrl].map(norm)
      .includes(norm(j.url)));
    for (const j of hit) pics += put(j, d);
  }
  return pics;
}

/** Jobs that still lack a picture on disk. */
export function missing(js, exists = fs.existsSync) {
  return js.filter((j) => j.pics.some((p) => pngName(p) && !exists(p)));
}

/** One clip job per evidence video that is not on disk. */
export function videoJobs(ev, exists = fs.existsSync) {
  const out = [];
  for (const e of ev.entries) {
    for (const a of Object.values(e.aspects ?? {})) {
      const v = a.video;
      if (!v || v.startsWith('lab/owner-captures') || exists(v)) continue;
      const kind = path.basename(v).replace(/\.[a-z0-9]+$/, '');
      const pg = e.pages.find((x) => (x.kind ?? x.label) === kind)
        ?? e.pages[0];
      if (pg) out.push({ id: e.id, url: pg.url, video: v });
    }
  }
  return out;
}

/** An address with no scheme is read as https. */
export const withScheme = (u) => (/^https?:\/\//.test(u) ? u
  : `https://${u}`);

function run(args, tmp) {
  const r = spawnSync('node', ['--import', 'tsx', 'tools/capture.mjs',
    withScheme(args[0]), ...args.slice(1), '--out', tmp],
    { encoding: 'utf8', timeout: 240000 });
  const err = `${r.stderr}${r.stdout}`.trim().split('\n').slice(-1)[0];
  return { ok: r.status === 0, why: err.slice(0, 160) };
}

function recapture(j) {
  const tmp = fs.mkdtempSync('/tmp/recapture-');
  const r = run([j.url], tmp);
  if (r.ok && place(j, tmp) === 0) return { ok: false, why: 'no pictures' };
  return r;
}

function recordClip(j) {
  const tmp = fs.mkdtempSync('/tmp/recapture-clip-');
  const r = run([j.url, '--video'], tmp);
  const webm = `${tmp}/scroll.webm`;
  if (!r.ok) return r;
  if (!fs.existsSync(webm)) return { ok: false, why: 'no video made' };
  fs.mkdirSync(path.dirname(j.video), { recursive: true });
  const f = spawnSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', webm,
    '-an', '-pix_fmt', 'yuv420p', j.video], { encoding: 'utf8' });
  return f.status === 0 ? { ok: true, why: '' }
    : { ok: false, why: `ffmpeg: ${f.stderr.slice(0, 100)}` };
}

async function reprobe(j) {
  const tmp = fs.mkdtempSync('/tmp/recapture-probe-');
  const r = await runProbe(withScheme(j.url), tmp);
  const n = placeProbe(j, tmp, toWebp);
  if (n === 0) return { ok: false, why: `no pictures: ${r.why}` };
  return { ok: true, why: `${n}/${j.pics.length} placed` };
}

/** Run work(job) for every job, `par` at a time. */
export async function pool(js, par, work) {
  let i = 0;
  const lane = async () => {
    while (i < js.length) {
      const j = js[i++];
      const r = await work(j);
      console.log(`${r.ok ? 'ok' : 'FAILED'} ${j.url} ${r.why ?? ''}`);
    }
  };
  await Promise.all(Array.from({ length: par }, lane));
}

const later = (fn) => (j) => new Promise((res) => setImmediate(
  () => res(fn(j))));

const argOf = (a, k, d) => (a.includes(k) ? a[a.indexOf(k) + 1] : d);

async function main() {
  const a = process.argv.slice(2);
  const ev = JSON.parse(fs.readFileSync('org/visual-evidence.json', 'utf8'));
  const only = argOf(a, '--only', null);
  const par = Number(argOf(a, '--par', 4));
  if (a.includes('--hash')) {
    const ours = namedFiles(ev).filter((f) => f.startsWith(
      'lab/w-visual-evidence/'));
    const fresh = shaLines(ours);
    const lines = mergeLines(readLines(LIST), fresh);
    fs.writeFileSync(LIST, `${lines.join('\n')}\n`);
    const got = new Set(fresh.map(pathOf));
    const prior = readLines(PRIOR).filter((l) => !got.has(pathOf(l)));
    fs.writeFileSync(PRIOR, `${prior.join('\n')}\n`);
    console.log(`${fresh.length} hashed, ${lines.length} in ${LIST}, `
      + `${prior.length} still prior`);
  } else if (a.includes('--from')) {
    const dirs = a.slice(a.indexOf('--from') + 1)
      .filter((x) => !x.startsWith('--'));
    console.log(`${salvage(jobs(ev, only), dirs)} pictures placed`);
  } else if (a.includes('--probes')) {
    const ps = probeJobs(ev, fs.existsSync, only);
    console.log(`${ps.length} pages to probe`);
    if (!a.includes('--dry')) await pool(ps, par, later(reprobe));
  } else if (a.includes('--videos')) {
    const vs = videoJobs(ev);
    console.log(`${vs.length} clips to record`);
    await pool(vs, par, later(recordClip));
  } else {
    const all = jobs(ev, only);
    const js = a.includes('--missing') ? missing(all) : all;
    console.log(`${js.length} pages to capture`);
    if (!a.includes('--dry')) await pool(js, par, later(recapture));
  }
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) await main();
